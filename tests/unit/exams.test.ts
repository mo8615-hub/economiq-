import { describe, expect, it } from 'vitest';
import { paperPlan, attainableMarks, customPlan, levelBands } from '@/lib/exams/structure';
import { checkSection, checkPaperTotals, SYNTHETIC_NOTE } from '@/lib/exams/validate';
import { fixtureSection } from '@/lib/ai/fixtures';

const slotsOf = (k: 'paper1' | 'paper2' | 'paper3') => paperPlan(k).flatMap((s) => s.slots);

describe('9EC0 paper structure', () => {
  it.each(['paper1', 'paper2', 'paper3'] as const)('%s totals 100 attainable marks', (k) => {
    expect(attainableMarks(slotsOf(k))).toBe(100);
    expect(checkPaperTotals(slotsOf(k), 100, attainableMarks(slotsOf(k)))).toEqual([]);
  });
  it('papers 1 and 2 have 8 numbered question groups with one essay choice', () => {
    const s = slotsOf('paper1');
    expect(new Set(s.map((x) => x.questionGroup)).size).toBe(8);
    expect(s.filter((x) => x.choiceGroup).map((x) => x.number)).toEqual(['7', '8']);
  });
  it('paper 3 has two 50-mark sections', () => {
    expect(paperPlan('paper3').map((s) => attainableMarks(s.slots))).toEqual([50, 50]);
  });
  it('custom plan never exceeds requested marks', () => {
    for (const total of [5, 17, 40, 100]) {
      const p = customPlan({ types: ['explain', 'evaluate'], totalMarks: total, questionCount: 6 });
      expect(attainableMarks(p[0].slots)).toBeLessThanOrEqual(total);
      expect(p[0].slots.every((s) => s.marks > 0)).toBe(true);
    }
  });
  it('level bands only for levelled tariffs and cover the full mark', () => {
    expect(levelBands(5)).toBeNull();
    for (const m of [8, 10, 12, 15, 25]) {
      const lb = levelBands(m)!;
      const top = Math.max(...lb.kaa.map((l) => l.range[1])) + Math.max(0, ...lb.evaluation.map((l) => l.range[1]));
      expect(top).toBe(m);
    }
  });
});

describe('section validator', () => {
  const plan = paperPlan('paper1');
  const allowed = ['1.2.2', '3.1.1'];
  it('accepts the fixture for every section and labels synthetic data', () => {
    for (const sec of plan) {
      const r = checkSection(fixtureSection(sec.slots, allowed), sec.slots, allowed);
      expect(r.errors).toEqual([]);
      for (const e of r.section.extracts) if (e.table) expect(e.table.note).toContain(SYNTHETIC_NOTE);
    }
  });
  it('rejects wrong numbering, bad AO sums, broken MCQ and missing calc', () => {
    const sec = plan[0];
    const bad = fixtureSection(sec.slots, allowed);
    bad.questions[0].options = bad.questions[0].options.slice(0, 3);
    bad.questions[1].markScheme.aoMarks.ao1 += 1;
    bad.questions[3].markScheme.calculation = null;
    bad.questions.pop();
    const r = checkSection(bad, sec.slots, allowed);
    expect(r.errors.join(' ')).toMatch(/exactly four options/);
    expect(r.errors.join(' ')).toMatch(/AO marks sum/);
    expect(r.errors.join(' ')).toMatch(/calculation but has no worked answer/);
    expect(r.errors.join(' ')).toMatch(/Questions must be exactly/);
  });
  it('relabels harmless number slips but still rejects wrong numbers', () => {
    const cplan = customPlan({ types: ['explain', 'examine'], totalMarks: 20, questionCount: 3 });
    const sec = cplan[0];
    const allowedC = ['1.2.3'];
    const ok = fixtureSection(sec.slots, allowedC);
    ok.questions[0].number = 'Q1';
    ok.questions[1].number = '2(b)';
    ok.questions[2].number = '3a';
    const r = checkSection(ok, sec.slots, allowedC);
    expect(r.errors.join(' ')).not.toMatch(/Questions must be exactly/);
    expect(r.section.questions.map((q) => q.number)).toEqual(sec.slots.map((s) => s.number));
    expect(r.fixes.join(' ')).toMatch(/Relabelled question "2\(b\)"/);
    for (const wrong of ['3', '10', '0']) {
      const bad = fixtureSection(sec.slots, allowedC);
      bad.questions[0].number = wrong;
      expect(checkSection(bad, sec.slots, allowedC).errors.join(' '), wrong).toMatch(/Questions must be exactly/);
    }
  });
  it('rejects invented data attributed to a real body', () => {
    const sec = plan[1];
    const bad = fixtureSection(sec.slots, allowed);
    bad.extracts[0].table!.note = 'Source: ONS';
    expect(checkSection(bad, sec.slots, allowed).errors.join(' ')).toMatch(/real organisation/);
  });
  it('strips disallowed topic codes and bogus extract refs', () => {
    const sec = plan[1];
    const s = fixtureSection(sec.slots, allowed);
    s.questions[0].topicCodes.push('9.9.9');
    s.questions[0].extractRefs.push('Z');
    const r = checkSection(s, sec.slots, allowed);
    expect(r.errors).toEqual([]);
    expect(r.section.questions[0].topicCodes).not.toContain('9.9.9');
    expect(r.section.questions[0].extractRefs).not.toContain('Z');
  });
  it('flags a section that uses only disallowed topics', () => {
    const sec = plan[2];
    const s = fixtureSection(sec.slots, ['2.1.1']);
    expect(checkSection(s, sec.slots, allowed).errors.join(' ')).toMatch(/allowed specification topic/);
  });
});

describe('custom plan tariffs', async () => {
  const { TARIFFS } = await import('@/lib/exams/structure');
  it('only uses real tariffs for each type', () => {
    const all = ['multiple-choice', 'definition', 'calculation', 'explain', 'examine', 'assess', 'discuss', 'evaluate', 'data-response', 'extended-essay'] as const;
    for (let total = 5; total <= 100; total += 7)
      for (let n = 1; n <= 12; n += 3)
        for (let k = 0; k < all.length; k++) {
          const types = [all[k], all[(k + 3) % all.length], all[(k + 7) % all.length]];
          const slots = customPlan({ types: [...types], totalMarks: total, questionCount: n })[0].slots;
          expect(attainableMarks(slots)).toBeLessThanOrEqual(total);
          for (const s of slots) expect(TARIFFS[s.type]).toContain(s.marks);
          expect(slots.map((s) => s.number)).toEqual(slots.map((_, i) => String(i + 1)));
        }
  });
});

describe('marking safety rules', async () => {
  const { normaliseMark, resolveChoices } = await import('@/lib/exams/marking-rules');
  const base = { levelReached: null, assessment: '', strengths: [], lostMarks: [], improvements: [], improvedAnswer: '', examinerInsight: '', calculationCheck: null, diagramCheck: null, confidence: 'high' as const, needsReview: false, reviewReason: null };
  const aoMax = { ao1: 2, ao2: 2, ao3: 3, ao4: 3 };
  it('caps marks above the maximum and flags it', () => {
    const r = normaliseMark({ ...base, awarded: 14, aoAwarded: { ao1: 2, ao2: 2, ao3: 5, ao4: 5 } }, { max: 10, aoMax, answer: 'x' });
    expect(r.awarded).toBe(10);
    expect(r.ao.ao1 + r.ao.ao2 + r.ao.ao3 + r.ao.ao4).toBe(10);
    expect(r.flagged).toBe(true);
  });
  it('blank answers always score zero', () => {
    const r = normaliseMark({ ...base, awarded: 4, aoAwarded: { ao1: 2, ao2: 2, ao3: 0, ao4: 0 } }, { max: 10, aoMax, answer: '   ' });
    expect(r.awarded).toBe(0);
    expect(Object.values(r.ao).every((v) => v === 0)).toBe(true);
  });
  it('reconciles AO split to the total without exceeding AO caps', () => {
    const r = normaliseMark({ ...base, awarded: 7, aoAwarded: { ao1: 1, ao2: 1, ao3: 1, ao4: 0 }, lostMarks: [{ issue: 'x', category: 'weak_evaluation', topicCode: null, marksLost: 3 }] }, { max: 10, aoMax, answer: 'x' });
    expect(r.ao.ao1 + r.ao.ao2 + r.ao.ao3 + r.ao.ao4).toBe(7);
    for (const k of ['ao1', 'ao2', 'ao3', 'ao4'] as const) expect(r.ao[k]).toBeLessThanOrEqual(aoMax[k]);
  });
  it('flags low confidence and needsReview', () => {
    const r = normaliseMark({ ...base, awarded: 5, aoAwarded: { ao1: 2, ao2: 2, ao3: 1, ao4: 0 }, confidence: 'low', needsReview: true, reviewReason: 'Partly illegible', lostMarks: [{ issue: 'x', category: 'weak_evaluation', topicCode: null, marksLost: 5 }] }, { max: 10, aoMax, answer: 'x' });
    expect(r.flagged).toBe(true);
    expect(r.flagReason).toMatch(/illegible/);
  });
  it('resolves unchosen essay groups to the answered question', () => {
    const qs = [{ id: 'a', choiceGroup: 'C' }, { id: 'b', choiceGroup: 'C' }, { id: 'c', choiceGroup: null }];
    expect(resolveChoices(qs, {}, new Set(['b']))).toEqual({ C: 'b' });
    expect(resolveChoices(qs, {}, new Set())).toEqual({ C: 'a' });
    expect(resolveChoices(qs, { C: 'a' }, new Set(['b']))).toEqual({ C: 'a' });
  });
});

describe('analytics', async () => {
  const { streak, dayKey, recommend, lastNDays } = await import('@/lib/analytics');
  const now = new Date('2026-03-10T12:00:00Z');
  const d = (offset: number) => { const x = new Date(now); x.setUTCDate(x.getUTCDate() - offset); return dayKey(x); };
  it('counts consecutive days including today', () => expect(streak(new Set([d(0), d(1), d(2), d(4)]), now)).toBe(3));
  it('keeps a streak alive before today’s session', () => expect(streak(new Set([d(1), d(2)]), now)).toBe(2));
  it('is zero after a missed day', () => expect(streak(new Set([d(2), d(3)]), now)).toBe(0));
  it('fills the activity window with zeros', () => {
    const w = lastNDays(7, new Map([[d(0), 3]]), now);
    expect(w).toHaveLength(7);
    expect(w[6]).toEqual({ day: d(0), count: 3 });
    expect(w.slice(0, 6).every((x) => x.count === 0)).toBe(true);
  });
  const topics = [{ code: '1.1.1', slug: '1-1-1', title: 'A' }, { code: '1.1.2', slug: '1-1-2', title: 'B' }];
  it('recommends a first paper and the next topic for a new student, with no invented data', () => {
    const r = recommend({ topicScores: {}, topicStatus: new Map(), openMistakes: [], dueCards: 0, markedAttempts: 0, allTopics: topics, categoryLabel: {} });
    expect(r.map((x) => x.kind)).toEqual(['first-paper', 'not-started']);
  });
  it('prioritises weak exam topics only with enough evidence', () => {
    const r = recommend({ topicScores: { '1.1.1': { awarded: 2, max: 10 }, '1.1.2': { awarded: 0, max: 4 } }, topicStatus: new Map([['1.1.1', 'learning'], ['1.1.2', 'revised']]), openMistakes: [{ category: 'weak_evaluation', topicCode: null, marksLost: 5 }], dueCards: 3, markedAttempts: 2, allTopics: topics, categoryLabel: { weak_evaluation: 'Weak evaluation' } });
    expect(r[0]).toMatchObject({ kind: 'exam-weak', topicCode: '1.1.1' });
    expect(r.some((x) => x.topicCode === '1.1.2' && x.kind === 'exam-weak')).toBe(false);
    expect(r.map((x) => x.kind)).toContain('mistake');
    expect(r.map((x) => x.kind)).toContain('flashcards');
  });
});

describe('streak and activity across the UK clock change', () => {
  // 00:30 BST on Mon 30 Mar 2026 = 23:30 UTC on Sun 29 Mar (clocks went forward at 01:00 GMT on 29 Mar).
  const now = new Date('2026-03-29T23:30:00Z');
  it('counts every London calendar day', async () => {
    const { streak, lastNDays, dayKey } = await import('@/lib/analytics');
    expect(dayKey(now)).toBe('2026-03-30');
    const days = new Set(['2026-03-30', '2026-03-29', '2026-03-28', '2026-03-27']);
    expect(streak(days, now)).toBe(4);
    expect(lastNDays(4, new Map(), now).map((d) => d.day)).toEqual(['2026-03-27', '2026-03-28', '2026-03-29', '2026-03-30']);
  });
  it('also works across the autumn change', async () => {
    const { lastNDays } = await import('@/lib/analytics');
    // 00:30 GMT Mon 26 Oct 2026, the day after clocks went back.
    expect(lastNDays(3, new Map(), new Date('2026-10-26T00:30:00Z')).map((d) => d.day)).toEqual(['2026-10-24', '2026-10-25', '2026-10-26']);
  });
});
