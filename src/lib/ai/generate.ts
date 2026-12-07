import 'server-only';
import { and, eq, lt } from 'drizzle-orm';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { ALL_TOPICS } from '@/content';
import { BRAND, DISCLAIMERS } from '@/config/brand';
import {
  PAPER_INFO, DIFFICULTY_INFO, attainableMarks, customPlan, levelBands, paperPlan,
  type Difficulty, type QuestionType, type SectionPlan,
} from '@/lib/exams/structure';
import { checkPaperTotals, checkSection, SYNTHETIC_NOTE } from '@/lib/exams/validate';
import { structured, fixtureMode, AiOutputError, AiUnavailableError, type Usage } from './client';
import { GeneratedSectionSchema, ReviewSchema, type GeneratedSection, type Review } from './schemas';
import { EXAMINER_SYSTEM, REVIEW_SYSTEM, sectionPrompt } from './prompts';
import { fixtureSection } from './fixtures';
import { addTokens, refundUsage } from '@/lib/usage';

export const QUESTION_TYPES = [
  'multiple-choice', 'definition', 'calculation', 'explain', 'examine', 'assess', 'discuss', 'evaluate', 'data-response', 'extended-essay',
] as const satisfies readonly QuestionType[];

export const PaperConfigSchema = z.object({
  kind: z.enum(['paper1', 'paper2', 'paper3', 'custom']),
  difficulty: z.enum(['foundation', 'standard', 'challenging', 'advanced']).default('standard'),
  /** Paper kinds: optional focus topics. Custom: the topics to assess (required). */
  topics: z.array(z.string().max(10)).max(87).default([]),
  calculatorFriendly: z.boolean().default(true),
  timed: z.boolean().default(true),
  custom: z
    .object({
      types: z.array(z.enum(QUESTION_TYPES)).max(10).default([]),
      totalMarks: z.number().int().min(5).max(100).default(40),
      questionCount: z.number().int().min(1).max(20).default(6),
      minutes: z.number().int().min(5).max(180).nullable().default(null),
    })
    .optional(),
});
export type PaperConfig = z.infer<typeof PaperConfigSchema>;

const MAX_ATTEMPTS = 3;
export const STALE_AFTER_MS = 20 * 60 * 1000;

export function planFor(cfg: PaperConfig): SectionPlan[] {
  if (cfg.kind === 'custom') return customPlan({ types: cfg.custom?.types ?? [], totalMarks: cfg.custom?.totalMarks ?? 40, questionCount: cfg.custom?.questionCount ?? 6 });
  return paperPlan(cfg.kind);
}

export function allowedTopicsFor(cfg: PaperConfig): string[] {
  const valid = new Set(ALL_TOPICS.map((t) => t.code));
  if (cfg.kind === 'custom') return cfg.topics.filter((c) => valid.has(c));
  const themes = PAPER_INFO[cfg.kind].themes;
  return ALL_TOPICS.filter((t) => themes.includes(t.themeId)).map((t) => t.code);
}

export function paperTitle(cfg: PaperConfig) {
  if (cfg.kind === 'custom') {
    const topics = cfg.topics.slice(0, 3).map((c) => ALL_TOPICS.find((t) => t.code === c)?.title ?? c);
    return `Topic practice: ${topics.join(', ')}${cfg.topics.length > 3 ? ` +${cfg.topics.length - 3} more` : ''}`;
  }
  return PAPER_INFO[cfg.kind].title;
}

export function paperMinutes(cfg: PaperConfig, plan: SectionPlan[]) {
  if (cfg.kind !== 'custom') return PAPER_INFO[cfg.kind].minutes;
  if (cfg.custom?.minutes) return cfg.custom.minutes;
  // Edexcel papers allow 1.2 minutes per mark.
  return Math.max(5, Math.round(attainableMarks(plan.flatMap((s) => s.slots)) * 1.2));
}

function frontCover(cfg: PaperConfig, plan: SectionPlan[], totalMarks: number, minutes: number) {
  const info = cfg.kind === 'custom' ? null : PAPER_INFO[cfg.kind];
  return {
    brand: BRAND.name,
    qualification: 'Pearson Edexcel A level Economics A (9EC0) — practice',
    paperCode: info ? `Practice for ${info.code}` : 'Custom practice',
    title: paperTitle(cfg),
    difficulty: DIFFICULTY_INFO[cfg.difficulty as Difficulty].label,
    time: `${Math.floor(minutes / 60) ? `${Math.floor(minutes / 60)} hour${minutes >= 120 ? 's' : ''}` : ''}${minutes % 60 ? ` ${minutes % 60} minutes` : ''}`.trim(),
    totalMarks,
    instructions: [
      'Use black ink or ball-point pen if writing by hand.',
      ...plan.map((s) => `${s.title}: ${s.instructions}`),
      'Answer the questions in the spaces provided.',
    ],
    information: [
      `The total mark for this paper is ${totalMarks}.`,
      'The marks for each question are shown in brackets.',
      'Calculators may be used.',
      'You should use diagrams where appropriate.',
    ],
    disclaimer: DISCLAIMERS.generatedPaper,
    syntheticData: SYNTHETIC_NOTE,
  };
}

async function setProgress(paperId: string, stage: string, pct: number, detail?: string) {
  await db.update(schema.papers).set({ progress: { stage, pct: Math.round(pct), detail } }).where(eq(schema.papers.id, paperId));
}

type SectionOutcome = { section: GeneratedSection; review: Review | null; attempts: number; fixes: string[]; usage: Usage };

async function generateSection(opts: {
  paperTitle: string;
  plan: SectionPlan;
  allowedTopics: string[];
  focus: string[];
  difficulty: Difficulty;
  calculatorFriendly: boolean;
  onStage: (stage: string) => Promise<void>;
}): Promise<SectionOutcome> {
  const usage: Usage = { inputTokens: 0, outputTokens: 0 };
  const add = (u: Usage) => {
    usage.inputTokens += u.inputTokens;
    usage.outputTokens += u.outputTokens;
  };

  if (fixtureMode()) {
    const checked = checkSection(fixtureSection(opts.plan.slots, opts.allowedTopics), opts.plan.slots, opts.allowedTopics);
    if (checked.errors.length) throw new AiOutputError(`Fixture failed validation: ${checked.errors.join(' ')}`);
    return { section: checked.section, review: null, attempts: 1, fixes: checked.fixes, usage };
  }

  let feedback: string | undefined;
  let lastProblem = '';
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    await opts.onStage(attempt === 1 ? `Writing ${opts.plan.title}` : `Rewriting ${opts.plan.title} (attempt ${attempt})`);
    const gen = await structured({ feature: 'exams',
      schema: GeneratedSectionSchema,
      system: EXAMINER_SYSTEM,
      content: sectionPrompt({
        paperTitle: opts.paperTitle,
        sectionTitle: opts.plan.title,
        sectionInstructions: opts.plan.instructions,
        slots: opts.plan.slots,
        allowedTopics: opts.allowedTopics,
        focusTopics: opts.focus,
        difficulty: opts.difficulty,
        calculatorFriendly: opts.calculatorFriendly,
        avoid: [],
        feedback,
      }),
      effort: 'high',
      maxTokens: 20000,
    });
    add(gen.usage);

    const checked = checkSection(gen.data, opts.plan.slots, opts.allowedTopics);
    if (checked.errors.length) {
      lastProblem = checked.errors.join(' ');
      feedback = checked.errors.map((e) => `- ${e}`).join('\n');
      continue;
    }

    await opts.onStage(`Checking ${opts.plan.title}: maths, data and mark scheme`);
    const rev = await structured({ feature: 'exams',
      schema: ReviewSchema,
      system: REVIEW_SYSTEM,
      content: `Blueprint:\n${JSON.stringify(opts.plan.slots.map((s) => ({ number: s.number, marks: s.marks, type: s.type, commandWord: s.commandWord })))}\n\nAllowed topic codes: ${opts.allowedTopics.join(', ')}\n\nDraft section JSON:\n${JSON.stringify(checked.section)}`,
      effort: 'medium',
      maxTokens: 8000,
    });
    add(rev.usage);
    const critical = rev.data.issues.filter((i) => i.severity === 'critical');
    if (critical.length) {
      lastProblem = critical.map((i) => `${i.number}: ${i.problem}`).join(' ');
      feedback = critical.map((i) => `- [${i.check}] ${i.number}: ${i.problem} FIX: ${i.fix}`).join('\n');
      continue;
    }
    return { section: checked.section, review: rev.data, attempts: attempt, fixes: checked.fixes, usage };
  }
  throw new AiOutputError(`${opts.plan.title} could not be validated after ${MAX_ATTEMPTS} attempts. Last problem: ${lastProblem.slice(0, 400)}`);
}

/** Runs the full multi-stage pipeline for one paper row. Safe to call from `after()`. */
export async function runPaperGeneration(paperId: string, usageId?: string) {
  const [paper] = await db.select().from(schema.papers).where(eq(schema.papers.id, paperId));
  if (!paper || paper.status !== 'generating') return;
  const cfg = PaperConfigSchema.parse(paper.config);
  const plan = planFor(cfg);
  const allowed = allowedTopicsFor(cfg);
  const totalUsage: Usage = { inputTokens: 0, outputTokens: 0 };

  try {
    if (!allowed.length) throw new AiOutputError('No valid topics were selected.');
    const focusCodes = cfg.kind === 'custom' ? [] : cfg.topics.filter((c) => allowed.includes(c));
    const focusLabels = focusCodes.map((c) => `${c} ${ALL_TOPICS.find((t) => t.code === c)?.title ?? ''}`);
    const done = new Array(plan.length).fill(0);
    const bump = async (i: number, stage: string, frac: number) => {
      done[i] = frac;
      await setProgress(paperId, stage, 5 + (done.reduce((a, b) => a + b, 0) / plan.length) * 85);
    };
    await setProgress(paperId, 'Building blueprint from the 9EC0 structure', 3);

    // Sections are independent, so generate them in parallel.
    const outcomes = await Promise.all(
      plan.map((sec, i) => {
        // Paper 3 sections are synoptic; steer section A to micro and section B to macro contexts for variety.
        const p3Focus = cfg.kind === 'paper3' ? [i === 0 ? 'Theme 1 and Theme 3 (microeconomic context, with synoptic links)' : 'Theme 2 and Theme 4 (macroeconomic context, with synoptic links)'] : [];
        let stages = 0;
        return generateSection({
          paperTitle: paperTitle(cfg),
          plan: sec,
          allowedTopics: allowed,
          focus: [...focusLabels, ...p3Focus],
          difficulty: cfg.difficulty,
          calculatorFriendly: cfg.calculatorFriendly,
          onStage: (stage) => bump(i, stage, Math.min(0.9, (++stages) * 0.3)),
        }).then(async (o) => {
          await bump(i, `${sec.title} ready`, 1);
          return o;
        });
      }),
    );
    for (const o of outcomes) {
      totalUsage.inputTokens += o.usage.inputTokens;
      totalUsage.outputTokens += o.usage.outputTokens;
    }

    await setProgress(paperId, 'Final checks: totals, choices and labels', 93);
    const allSlots = plan.flatMap((s) => s.slots);
    const totalMarks = attainableMarks(allSlots);
    const expected = cfg.kind === 'custom' ? plan.reduce((a, s) => a + s.marks, 0) : 100;
    const paperErrors = checkPaperTotals(allSlots, cfg.kind === 'custom' ? totalMarks : expected, totalMarks);
    if (paperErrors.length) throw new AiOutputError(paperErrors.join(' '));

    const minutes = paperMinutes(cfg, plan);
    const content = {
      cover: frontCover(cfg, plan, totalMarks, minutes),
      sections: plan.map((s, i) => ({ id: s.id, title: s.title, instructions: s.instructions, marks: s.marks, contextTitle: outcomes[i].section.contextTitle, extracts: outcomes[i].section.extracts })),
      generatedWith: fixtureMode() ? 'fixture' : 'ai',
    };
    const validation = {
      passed: true,
      checks: ['blueprint', 'ao-sums', 'mcq-keys', 'calculations-present', 'extract-refs', 'topic-scope', 'synthetic-data-label', 'totals', ...(fixtureMode() ? [] : ['ai-review'])],
      sections: plan.map((s, i) => ({ id: s.id, attempts: outcomes[i].attempts, fixes: outcomes[i].fixes, review: outcomes[i].review ? { summary: outcomes[i].review!.summary, minorIssues: outcomes[i].review!.issues.filter((x) => x.severity === 'minor').length } : null })),
    };

    await db.transaction(async (tx) => {
      let order = 0;
      for (const [i, sec] of plan.entries()) {
        for (const slot of sec.slots) {
          const q = outcomes[i].section.questions.find((x) => x.number.trim() === slot.number)!;
          const [row] = await tx
            .insert(schema.questions)
            .values({
              paperId,
              number: slot.number,
              questionGroup: slot.questionGroup,
              section: slot.section,
              sortOrder: order++,
              type: slot.type,
              commandWord: slot.commandWord,
              marks: slot.marks,
              choiceGroup: slot.choiceGroup ?? null,
              topicCodes: q.topicCodes,
              content: { stem: q.stem, options: q.options.length ? q.options : undefined, extractRefs: q.extractRefs, requiresDiagram: q.requiresDiagram },
            })
            .returning({ id: schema.questions.id });
          await tx.insert(schema.markSchemes).values({
            questionId: row.id,
            content: { ...q.markScheme, correctOption: q.correctOption, levels: levelBands(slot.marks), marks: slot.marks, commandWord: slot.commandWord, type: slot.type },
          });
        }
      }
      await tx
        .update(schema.papers)
        .set({ status: 'ready', content, validation, totalMarks, durationMinutes: minutes, progress: { stage: 'Ready', pct: 100 }, error: null })
        .where(eq(schema.papers.id, paperId));
    });
    if (usageId) await addTokens(usageId, totalUsage);
  } catch (e) {
    const msg =
      e instanceof AiUnavailableError || e instanceof AiOutputError
        ? e.message
        : 'Generation failed because of a problem talking to the AI service. Please try again.';
    if (!(e instanceof AiOutputError || e instanceof AiUnavailableError)) console.error('[generate]', e);
    await db.update(schema.papers).set({ status: 'failed', error: msg, progress: { stage: 'Failed', pct: 100 } }).where(eq(schema.papers.id, paperId));
    if (usageId) await refundUsage(usageId);
  }
}

/** Papers stuck in "generating" (e.g. the server restarted mid-job) are marked failed. */
export async function failStaleJobs(userId: string) {
  await db
    .update(schema.papers)
    .set({ status: 'failed', error: 'Generation was interrupted. Please try again.', progress: { stage: 'Failed', pct: 100 } })
    .where(and(eq(schema.papers.userId, userId), eq(schema.papers.status, 'generating'), lt(schema.papers.createdAt, new Date(Date.now() - STALE_AFTER_MS))));
}
