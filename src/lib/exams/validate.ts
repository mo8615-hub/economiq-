import type { Slot } from './structure';
import type { GeneratedSection } from '@/lib/ai/schemas';

/**
 * Deterministic checks run on every AI-generated section before it is reviewed or shown.
 * `errors` make the section unusable (it is regenerated); `fixes` are safe normalisations applied in place.
 */
export type SectionCheck = { errors: string[]; fixes: string[]; section: GeneratedSection };

export const SYNTHETIC_NOTE = 'Synthetic data created for this practice paper. Not official statistics.';

/** Attributions that would present invented figures as real official data. */
const REAL_SOURCE = /\b(source|sources|data from|according to)\s*[:\-–]?\s*(the\s+)?(ONS|Office for National Statistics|Bank of England|OBR|Office for Budget Responsibility|HM Treasury|IMF|International Monetary Fund|World Bank|OECD|Eurostat|ECB|Federal Reserve|WTO|UN|United Nations|Statista|Ofgem|Ofcom|CMA)\b/i;

export function checkSection(input: GeneratedSection, slots: Slot[], allowedTopics: string[]): SectionCheck {
  const section: GeneratedSection = structuredClone(input);
  const errors: string[] = [];
  const fixes: string[] = [];
  const allowed = new Set(allowedTopics);
  const usesExtracts = slots.some((s) => s.usesExtracts);

  // Question set must match the blueprint exactly (same numbers, same order).
  const want = slots.map((s) => s.number);
  // Harmless label slips are corrected: "Q4", "4 " or "4(b)" where the blueprint has plain "4".
  if (section.questions.length === want.length) {
    section.questions.forEach((q, i) => {
      const n = q.number.trim().replace(/^Q\.?\s*/i, '').replace(/\s+/g, '');
      const loose = n === want[i] || (/^\d+$/.test(want[i]) && new RegExp(`^${want[i]}(?!\\d)`).test(n));
      if (loose && q.number !== want[i]) {
        fixes.push(`Relabelled question "${q.number}" as ${want[i]}.`);
        q.number = want[i];
      }
    });
  }
  const got = section.questions.map((q) => q.number.trim());
  if (got.length !== want.length || got.some((n, i) => n !== want[i])) {
    errors.push(`Questions must be exactly ${want.join(', ')} in order; got ${got.join(', ') || 'none'}.`);
  }

  // Extracts
  if (usesExtracts) {
    if (section.extracts.length < 2) errors.push('A data-response section needs at least two extracts.');
    if (!section.extracts.some((e) => e.table && e.table.rows.length > 0)) errors.push('At least one extract must contain a data table.');
    if (!section.contextTitle.trim()) errors.push('The data-response context needs a title.');
  } else if (section.extracts.length) {
    section.extracts = [];
    section.contextTitle = '';
    fixes.push('Removed extracts from a section that should not have any.');
  }
  const extractIds = new Set(section.extracts.map((e) => e.id.trim()));
  if (extractIds.size !== section.extracts.length) errors.push('Extract ids must be unique.');
  for (const e of section.extracts) {
    if (!e.body.trim()) errors.push(`Extract ${e.id} is empty.`);
    const text = `${e.title}\n${e.body}\n${e.table?.caption ?? ''}\n${e.table?.note ?? ''}`;
    if (REAL_SOURCE.test(text)) errors.push(`Extract ${e.id} attributes invented data to a real organisation.`);
    if (e.table) {
      const cols = e.table.columns.length;
      if (cols < 2) errors.push(`Extract ${e.id} table needs at least two columns.`);
      e.table.rows.forEach((r, i) => {
        if (r.length !== cols) errors.push(`Extract ${e.id} table row ${i + 1} has ${r.length} cells but there are ${cols} columns.`);
      });
      // Force the synthetic-data label regardless of what the model wrote.
      if (!e.table.note.includes(SYNTHETIC_NOTE)) e.table.note = [e.table.note.trim(), SYNTHETIC_NOTE].filter(Boolean).join(' ');
    }
  }

  // Questions
  section.questions.forEach((q, i) => {
    const slot = slots.find((s) => s.number === q.number.trim()) ?? slots[i];
    if (!slot) return;
    const label = `Q${slot.number}`;
    if (q.stem.trim().length < 12) errors.push(`${label} has no proper question wording.`);

    const ms = q.markScheme;
    const ao = ms.aoMarks.ao1 + ms.aoMarks.ao2 + ms.aoMarks.ao3 + ms.aoMarks.ao4;
    if (ao !== slot.marks) errors.push(`${label} AO marks sum to ${ao}, not ${slot.marks}.`);
    if (Object.values(ms.aoMarks).some((v) => v < 0)) errors.push(`${label} has negative AO marks.`);
    if (!ms.answerSummary.trim()) errors.push(`${label} mark scheme has no answer summary.`);
    if (slot.marks >= 8 && ms.analysis.length === 0) errors.push(`${label} mark scheme needs analysis points.`);
    if (slot.marks >= 8 && ms.evaluation.length === 0) errors.push(`${label} mark scheme needs evaluation points.`);
    if (slot.marks > 1 && slot.marks <= 5 && ms.pointMarking.length === 0) errors.push(`${label} needs point-based marking guidance.`);

    if (slot.type === 'multiple-choice') {
      const keys = q.options.map((o) => o.key.trim().toUpperCase());
      if (q.options.length !== 4 || keys.join('') !== 'ABCD') errors.push(`${label} must have exactly four options A–D.`);
      if (new Set(q.options.map((o) => o.text.trim().toLowerCase())).size !== q.options.length) errors.push(`${label} has duplicate options.`);
      const c = q.correctOption?.trim().toUpperCase() ?? null;
      if (!c || !keys.includes(c)) errors.push(`${label} needs one correct option from A–D.`);
      else q.correctOption = c;
      q.options = q.options.map((o) => ({ key: o.key.trim().toUpperCase(), text: o.text.trim() }));
    } else {
      if (q.options.length || q.correctOption) fixes.push(`${label}: removed options from a non-multiple-choice question.`);
      q.options = [];
      q.correctOption = null;
    }

    if (slot.type === 'calculation') {
      if (!ms.calculation || !ms.calculation.finalAnswer.trim() || !ms.calculation.workings.trim()) errors.push(`${label} is a calculation but has no worked answer.`);
    }

    const topics = q.topicCodes.map((c) => c.trim()).filter((c) => allowed.has(c));
    if (topics.length !== q.topicCodes.length) fixes.push(`${label}: removed topic codes outside the allowed list.`);
    if (!topics.length) errors.push(`${label} does not assess an allowed specification topic.`);
    q.topicCodes = [...new Set(topics)];

    const refs = q.extractRefs.map((r) => r.trim()).filter((r) => extractIds.has(r));
    if (refs.length !== q.extractRefs.length) fixes.push(`${label}: removed references to extracts that do not exist.`);
    q.extractRefs = [...new Set(refs)];
    if (slot.usesExtracts && slot.marks < 25 && !q.extractRefs.length) errors.push(`${label} should refer to the extracts.`);
    if (!slot.usesExtracts) q.extractRefs = [];
  });

  return { errors, fixes, section };
}

/** Final paper-level check. */
export function checkPaperTotals(slots: { marks: number; choiceGroup?: string | null }[], expected: number, attainable: number) {
  const errors: string[] = [];
  if (attainable !== expected) errors.push(`Paper totals ${attainable} attainable marks, expected ${expected}.`);
  const groups = new Map<string, number[]>();
  for (const s of slots) if (s.choiceGroup) groups.set(s.choiceGroup, [...(groups.get(s.choiceGroup) ?? []), s.marks]);
  for (const [g, m] of groups) if (new Set(m).size > 1) errors.push(`Choice group ${g} has unequal tariffs.`);
  return errors;
}
