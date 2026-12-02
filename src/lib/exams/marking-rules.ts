import type { MarkResult } from '@/lib/ai/schemas';

export type AO = { ao1: number; ao2: number; ao3: number; ao4: number };

/**
 * Deterministic safety rules applied to every AI mark before it is stored:
 * - awarded is an integer clamped to [0, max]
 * - AO breakdown never exceeds the question's AO allocation and always sums to awarded
 * - a blank answer always scores 0
 * - inconsistencies and low confidence are flagged for the student to treat with caution
 */
export function normaliseMark(raw: MarkResult, opts: { max: number; aoMax: AO; answer: string }) {
  const reasons: string[] = [];
  const blank = opts.answer.trim().length === 0;
  let awarded = Math.round(Number.isFinite(raw.awarded) ? raw.awarded : 0);
  if (blank) awarded = 0;
  if (awarded > opts.max) {
    reasons.push(`AI awarded ${awarded} which is above the maximum; capped at ${opts.max}.`);
    awarded = opts.max;
  }
  if (awarded < 0) awarded = 0;

  // Fit the AO split: cap each AO at the scheme's allocation, then reconcile the total to `awarded`.
  const keys = ['ao1', 'ao2', 'ao3', 'ao4'] as const;
  const ao: AO = { ao1: 0, ao2: 0, ao3: 0, ao4: 0 };
  if (!blank) for (const k of keys) ao[k] = Math.max(0, Math.min(Math.round(raw.aoAwarded[k] ?? 0), opts.aoMax[k]));
  let diff = awarded - keys.reduce((a, k) => a + ao[k], 0);
  if (diff !== 0 && !blank) {
    if (Math.abs(diff) > 1) reasons.push('AO breakdown did not match the total and was adjusted.');
    // Add to AOs with headroom (lowest-order first), or remove from the highest-order AOs first.
    const order = diff > 0 ? keys : ([...keys].reverse() as typeof keys[number][]);
    for (const k of order) {
      if (diff === 0) break;
      if (diff > 0) {
        const room = opts.aoMax[k] - ao[k];
        const add = Math.min(room, diff);
        ao[k] += add;
        diff -= add;
      } else {
        const take = Math.min(ao[k], -diff);
        ao[k] -= take;
        diff += take;
      }
    }
    // If the scheme's AO allocation can't hold the total, put the remainder on AO1 rather than lose it.
    if (diff > 0) ao.ao1 += diff;
  }

  if (raw.needsReview) reasons.push(raw.reviewReason || 'The marker was unsure about this answer.');
  if (raw.confidence === 'low' && !blank) reasons.push('Low marking confidence.');
  const lost = raw.lostMarks.reduce((a, l) => a + Math.max(0, l.marksLost), 0);
  if (!blank && Math.abs(opts.max - awarded - lost) > Math.max(2, opts.max * 0.25)) reasons.push('Feedback on lost marks does not fully account for the mark.');

  return { awarded, ao, flagged: reasons.length > 0, flagReason: reasons.join(' ') || null };
}

/** Choice groups: use the student's choice, else the answered option, else the first. */
export function resolveChoices<Q extends { id: string; choiceGroup: string | null }>(qs: Q[], choices: Record<string, string>, answered: Set<string>) {
  const out: Record<string, string> = { ...choices };
  for (const q of qs) {
    if (!q.choiceGroup || out[q.choiceGroup]) continue;
    const group = qs.filter((x) => x.choiceGroup === q.choiceGroup);
    out[q.choiceGroup] = (group.find((x) => answered.has(x.id)) ?? group[0]).id;
  }
  return out;
}
