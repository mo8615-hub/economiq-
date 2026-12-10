import 'server-only';
import { and, eq, inArray, lt, sql } from 'drizzle-orm';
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
import { aiProvider } from './models';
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

/** backup: a backup AI model wrote or checked this section (the main model's daily allowance was used up). */
type SectionOutcome = { section: GeneratedSection; review: Review | null; attempts: number; fixes: string[]; usage: Usage; backup?: boolean };

async function generateSection(opts: {
  paperTitle: string;
  plan: SectionPlan;
  allowedTopics: string[];
  focus: string[];
  difficulty: Difficulty;
  calculatorFriendly: boolean;
  onStage: (stage: string) => Promise<void>;
  /** Defaults to MAX_ATTEMPTS. Step-by-step mode uses 1 and retries in later steps. */
  maxAttempts?: number;
  /** Problems found in an earlier attempt, so a retry can fix them. */
  feedback?: string;
}): Promise<SectionOutcome> {
  const maxAttempts = opts.maxAttempts ?? MAX_ATTEMPTS;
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

  let feedback: string | undefined = opts.feedback;
  let lastProblem = '';
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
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
    const rev = await structured({ feature: 'review',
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
    return { section: checked.section, review: rev.data, attempts: attempt, fixes: checked.fixes, usage, backup: !!(gen.backup || rev.backup) };
  }
  throw new SectionRejected(`${opts.plan.title} could not be validated after ${maxAttempts} attempt${maxAttempts === 1 ? '' : 's'}. Last problem: ${lastProblem.slice(0, 400)}`, feedback ?? '');
}

/** A section that failed its checks, with the feedback a retry should act on. */
class SectionRejected extends AiOutputError {
  constructor(message: string, readonly feedback: string) {
    super(message);
  }
}

type Plan = SectionPlan[];

function sectionArgs(cfg: PaperConfig, plan: Plan, allowed: string[], i: number) {
  const focusCodes = cfg.kind === 'custom' ? [] : cfg.topics.filter((c) => allowed.includes(c));
  const focusLabels = focusCodes.map((c) => `${c} ${ALL_TOPICS.find((t) => t.code === c)?.title ?? ''}`);
  // Paper 3 sections are synoptic; steer section A to micro and section B to macro contexts for variety.
  const p3Focus = cfg.kind === 'paper3' ? [i === 0 ? 'Theme 1 and Theme 3 (microeconomic context, with synoptic links)' : 'Theme 2 and Theme 4 (macroeconomic context, with synoptic links)'] : [];
  return {
    paperTitle: paperTitle(cfg),
    plan: plan[i],
    allowedTopics: allowed,
    focus: [...focusLabels, ...p3Focus],
    difficulty: cfg.difficulty,
    calculatorFriendly: cfg.calculatorFriendly,
  };
}

/** Checks the whole paper, saves questions and mark schemes, and marks it ready. */
async function finalizePaper(paperId: string, cfg: PaperConfig, plan: Plan, outcomes: SectionOutcome[], totalUsage: Usage, usageId?: string) {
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
      backupAI: outcomes.some((o) => o.backup),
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
}

async function failPaper(paperId: string, e: unknown, usageId?: string) {
  const msg =
    e instanceof AiUnavailableError || e instanceof AiOutputError
      ? e.message
      : 'Generation failed because of a problem talking to the AI service. Please try again.';
  if (!(e instanceof AiOutputError || e instanceof AiUnavailableError)) console.error('[generate]', e);
  await db.update(schema.papers).set({ status: 'failed', error: msg, progress: { stage: 'Failed', pct: 100 } }).where(eq(schema.papers.id, paperId));
  if (usageId) await refundUsage(usageId);
}

/**
 * Runs the pipeline for one paper row. Safe to call from `after()`.
 * With the free Groq plan (a small tokens-per-minute allowance) papers are written one section per step;
 * see runPaperSteps. Otherwise all sections are written in parallel in one go.
 */
export async function runPaperGeneration(paperId: string, usageId?: string) {
  if (stepwiseMode()) return runPaperSteps(paperId, usageId);
  const [paper] = await db.select().from(schema.papers).where(eq(schema.papers.id, paperId));
  if (!paper || paper.status !== 'generating') return;
  const cfg = PaperConfigSchema.parse(paper.config);
  const plan = planFor(cfg);
  const allowed = allowedTopicsFor(cfg);
  const totalUsage: Usage = { inputTokens: 0, outputTokens: 0 };

  try {
    if (!allowed.length) throw new AiOutputError('No valid topics were selected.');
    const done = new Array(plan.length).fill(0);
    const bump = async (i: number, stage: string, frac: number) => {
      done[i] = frac;
      await setProgress(paperId, stage, 5 + (done.reduce((a, b) => a + b, 0) / plan.length) * 85);
    };
    await setProgress(paperId, 'Building blueprint from the 9EC0 structure', 3);

    // Sections are independent, so generate them in parallel.
    const outcomes = await Promise.all(
      plan.map((sec, i) => {
        let stages = 0;
        return generateSection({
          ...sectionArgs(cfg, plan, allowed, i),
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
    await finalizePaper(paperId, cfg, plan, outcomes, totalUsage, usageId);
  } catch (e) {
    await failPaper(paperId, e, usageId);
  }
}

/* ───────── Step-by-step mode (free Groq plan) ─────────
 * Each step writes ONE section, then saves it on the paper row. A step holds a lease so only one runs at a time.
 * The first step starts right after the paper is requested; later steps start when the student's page next
 * checks progress (it polls every few seconds), so no single server call runs longer than the host allows.
 * A failed section is retried in a later step (up to MAX_SECTION_TRIES) before the paper is marked failed.
 */
const stepwiseMode = () => !fixtureMode() && aiProvider() === 'groq';
const LEASE_MS = 285_000;
const STEP_BUDGET_MS = 100_000;
const MAX_SECTION_TRIES = 3;
/** Pause before retrying a failed part, so the per-minute allowance can refill. */
const RETRY_DELAY_MS = 30_000;

type Job = { usageId?: string; outcomes: (SectionOutcome | null)[]; tries: number[]; feedback: string[]; leaseUntil: number; lastActive: number };
const jobOf = (content: unknown) => (content as { job?: Job } | null)?.job;

/** Takes the lease if no other step holds it. Returns the job state, or null if busy or finished. */
async function claimStep(paperId: string): Promise<Job | null> {
  const now = Date.now();
  const rows = await db.execute<{ content: { job: Job } }>(sql`
    update papers set content = jsonb_set(content, '{job,leaseUntil}', to_jsonb(${now + LEASE_MS}::bigint))
    where id = ${paperId} and status = 'generating' and content ? 'job'
      and coalesce((content->'job'->>'leaseUntil')::bigint, 0) < ${now}
    returning content`);
  return rows[0]?.content.job ?? null;
}

async function saveJob(paperId: string, job: Job) {
  await db.update(schema.papers).set({ content: { job } }).where(and(eq(schema.papers.id, paperId), eq(schema.papers.status, 'generating')));
}

export async function runPaperSteps(paperId: string, usageId?: string) {
  const [paper] = await db.select().from(schema.papers).where(eq(schema.papers.id, paperId));
  if (!paper || paper.status !== 'generating') return;
  const cfg = PaperConfigSchema.parse(paper.config);
  const plan = planFor(cfg);
  const allowed = allowedTopicsFor(cfg);
  if (!jobOf(paper.content)) {
    const job: Job = { usageId, outcomes: plan.map(() => null), tries: plan.map(() => 0), feedback: plan.map(() => ''), leaseUntil: 0, lastActive: Date.now() };
    await db.update(schema.papers).set({ content: { job } }).where(and(eq(schema.papers.id, paperId), sql`${schema.papers.content} is null`));
  }

  const started = Date.now();
  while (Date.now() - started < STEP_BUDGET_MS) {
    const job = await claimStep(paperId);
    if (!job) return;
    const i = job.outcomes.findIndex((o) => o === null);
    const n = plan.length;
    try {
      if (!allowed.length) throw new AiOutputError('No valid topics were selected.');
      if (i === -1) {
        await setProgress(paperId, 'Final checks: totals, choices and labels', 95);
        const outcomes = job.outcomes as SectionOutcome[];
        const total = outcomes.reduce((a, o) => ({ inputTokens: a.inputTokens + o.usage.inputTokens, outputTokens: a.outputTokens + o.usage.outputTokens }), { inputTokens: 0, outputTokens: 0 });
        await finalizePaper(paperId, cfg, plan, outcomes, total, job.usageId);
        return;
      }
      job.tries[i]++;
      job.lastActive = Date.now();
      await saveJob(paperId, job);
      const base = 5 + (i / n) * 88;
      const label = n > 1 ? `${plan[i].title} (part ${i + 1} of ${n})` : plan[i].title;
      await setProgress(paperId, `Writing ${label}`, base, job.tries[i] > 1 ? `Try ${job.tries[i]} of ${MAX_SECTION_TRIES}` : 'Using the free AI plan, so papers are written one part at a time.');
      let stages = 0;
      const o = await generateSection({
        ...sectionArgs(cfg, plan, allowed, i),
        maxAttempts: 1,
        feedback: job.feedback[i] || undefined,
        onStage: (stage) => setProgress(paperId, stage.replace(plan[i].title, label), base + Math.min(0.9, ++stages * 0.45) * (88 / n)),
      });
      job.outcomes[i] = o;
      job.leaseUntil = 0;
      job.lastActive = Date.now();
      await saveJob(paperId, job);
      await setProgress(paperId, `${label} ready`, 5 + ((i + 1) / n) * 88);
    } catch (e) {
      const retryable = i !== -1 && job.tries[i] < MAX_SECTION_TRIES && !(e instanceof AiUnavailableError) && !(e instanceof AiOutputError && e.fatal);
      if (!retryable) return failPaper(paperId, e, job.usageId);
      if (!(e instanceof AiOutputError)) console.error('[generate]', e);
      if (e instanceof SectionRejected) job.feedback[i] = e.feedback;
      job.leaseUntil = Date.now() + RETRY_DELAY_MS; // also blocks new steps until then
      job.lastActive = Date.now();
      await saveJob(paperId, job);
      await setProgress(paperId, `Retrying ${plan[i].title} shortly`, 5 + (i / n) * 88, e instanceof AiOutputError ? e.message : undefined);
      return; // the next progress check starts the retry, after the per-minute allowance has refilled a little
    }
  }
}

/** Starts the next step of any of this student's step-by-step papers that is waiting. Call from progress checks. */
export async function resumePaperSteps(userId: string) {
  if (!stepwiseMode()) return;
  const rows = await db.select({ id: schema.papers.id, content: schema.papers.content }).from(schema.papers)
    .where(and(eq(schema.papers.userId, userId), eq(schema.papers.status, 'generating')))
    .orderBy(schema.papers.createdAt);
  const next = rows.find((r) => (jobOf(r.content)?.leaseUntil ?? 0) < Date.now());
  if (next) await runPaperSteps(next.id);
}

/** Papers stuck in "generating" (e.g. the server restarted mid-job) are marked failed. */
export async function failStaleJobs(userId: string) {
  const old = await db.select({ id: schema.papers.id, content: schema.papers.content }).from(schema.papers)
    .where(and(eq(schema.papers.userId, userId), eq(schema.papers.status, 'generating'), lt(schema.papers.createdAt, new Date(Date.now() - STALE_AFTER_MS))));
  // Step-by-step papers can take longer; they are only stale once nothing has happened for a while.
  const stale = old.filter((r) => (jobOf(r.content)?.lastActive ?? 0) < Date.now() - STEP_STALE_MS).map((r) => r.id);
  if (!stale.length) return;
  await db
    .update(schema.papers)
    .set({ status: 'failed', error: 'Generation was interrupted. Please try again.', progress: { stage: 'Failed', pct: 100 } })
    .where(and(inArray(schema.papers.id, stale), eq(schema.papers.status, 'generating')));
}
const STEP_STALE_MS = 10 * 60 * 1000;
