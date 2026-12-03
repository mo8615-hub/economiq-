/**
 * Pure analytics helpers (no DB) so they can be unit-tested. All figures shown on the dashboard are
 * derived from the student's own stored activity — nothing is invented or padded.
 */
export const CATEGORY_LABEL: Record<string, string> = {
  missing_knowledge: 'Missing knowledge', incorrect_definition: 'Incorrect definitions', weak_application: 'Weak application', underdeveloped_analysis: 'Underdeveloped analysis',
  weak_evaluation: 'Weak evaluation', calculation_error: 'Calculation errors', diagram_error: 'Diagram errors', exam_technique: 'Exam technique', command_word: 'Misreading command words',
};

export const TZ = 'Europe/London';
export const dayKey = (d: Date, tz = TZ) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

/** The London calendar date `back` days before `now` (calendar days, so clock changes can't skip or repeat a day). */
function londonDayBack(now: Date, back: number) {
  const [y, m, d] = dayKey(now).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d - back, 12)).toISOString().slice(0, 10);
}

/** Consecutive study days ending today (or yesterday, so a streak isn't lost before today's session). */
export function streak(days: Set<string>, now = new Date()) {
  let back = days.has(londonDayBack(now, 0)) ? 0 : 1;
  let n = 0;
  while (days.has(londonDayBack(now, back))) {
    n++;
    back++;
  }
  return n;
}

export function lastNDays(n: number, counts: Map<string, number>, now = new Date()) {
  const out: { day: string; count: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const k = londonDayBack(now, i);
    out.push({ day: k, count: counts.get(k) ?? 0 });
  }
  return out;
}

export type Recommendation = { kind: 'exam-weak' | 'mistake' | 'flashcards' | 'not-started' | 'revise-again' | 'first-paper'; title: string; reason: string; href: string; topicCode?: string };

export function recommend(input: {
  topicScores: Record<string, { awarded: number; max: number }>;
  topicStatus: Map<string, string>;
  openMistakes: { category: string; topicCode: string | null; marksLost: number }[];
  dueCards: number;
  markedAttempts: number;
  allTopics: { code: string; slug: string; title: string }[];
  categoryLabel: Record<string, string>;
}): Recommendation[] {
  const recs: Recommendation[] = [];
  const topic = (c: string) => input.allTopics.find((t) => t.code === c);

  // 1. Topics where exam performance is weakest (needs enough evidence: at least 8 marks attempted).
  const weak = Object.entries(input.topicScores)
    .filter(([, v]) => v.max >= 8 && v.awarded / v.max < 0.55)
    .sort((a, b) => a[1].awarded / a[1].max - b[1].awarded / b[1].max)
    .slice(0, 2);
  for (const [code, v] of weak) {
    const t = topic(code);
    if (t) recs.push({ kind: 'exam-weak', topicCode: code, title: `Strengthen ${t.title}`, reason: `You've scored ${v.awarded}/${v.max} (${Math.round((v.awarded / v.max) * 100)}%) on exam questions about this topic.`, href: `/exams/new?topics=${code}` });
  }

  // 2. The mistake category costing most marks.
  const byCat = new Map<string, number>();
  for (const m of input.openMistakes) byCat.set(m.category, (byCat.get(m.category) ?? 0) + m.marksLost);
  const topCat = [...byCat.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topCat && topCat[1] >= 3) recs.push({ kind: 'mistake', title: `Fix: ${input.categoryLabel[topCat[0]] ?? topCat[0]}`, reason: `This has cost you ${topCat[1]} marks across your marked papers.`, href: `/progress/mistakes?category=${topCat[0]}` });

  // 3. Spaced repetition.
  if (input.dueCards > 0) recs.push({ kind: 'flashcards', title: `Review ${input.dueCards} due flashcard${input.dueCards > 1 ? 's' : ''}`, reason: 'Reviewing cards when they fall due is the most efficient way to keep definitions in long-term memory.', href: '/revision/flashcards' });

  // 4. First paper prompt.
  if (input.markedAttempts === 0) recs.push({ kind: 'first-paper', title: 'Sit your first practice paper', reason: 'A marked paper gives you real evidence of what to revise next.', href: '/exams/new' });

  // 5. Next unstarted topic in specification order.
  const next = input.allTopics.find((t) => !input.topicStatus.has(t.code));
  if (next) recs.push({ kind: 'not-started', topicCode: next.code, title: `Start ${next.code} ${next.title}`, reason: 'Next topic in the specification that you haven’t opened yet.', href: `/revision/${next.slug}` });

  // 6. A topic still marked "learning".
  const learning = input.allTopics.find((t) => input.topicStatus.get(t.code) === 'learning');
  if (learning) recs.push({ kind: 'revise-again', topicCode: learning.code, title: `Finish ${learning.title}`, reason: 'You started this topic but haven’t marked it revised yet.', href: `/revision/${learning.slug}` });

  return recs.slice(0, 5);
}
