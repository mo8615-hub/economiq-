import { and, desc, eq, gte, isNull, lte, count } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { handler, json } from '@/lib/api';
import { ALL_TOPICS, ALL_FLASHCARDS } from '@/content';
import { CATEGORY_LABEL, dayKey, lastNDays, recommend, streak } from '@/lib/analytics';



type Summary = { ao?: Record<string, number>; aoMax?: Record<string, number>; byTopic?: Record<string, { awarded: number; max: number }> };

export const GET = handler({}, async ({ user }) => {
  const uid = user.id;
  const now = new Date();
  const [progress, attempts, mistakes, [due], [reviewed], acts] = await Promise.all([
    db.select().from(schema.topicProgress).where(eq(schema.topicProgress.userId, uid)),
    db.select({ id: schema.attempts.id, paperId: schema.attempts.paperId, score: schema.attempts.score, maxScore: schema.attempts.maxScore, markedAt: schema.attempts.markedAt, summary: schema.attempts.summary, title: schema.papers.title, kind: schema.papers.kind })
      .from(schema.attempts).innerJoin(schema.papers, eq(schema.papers.id, schema.attempts.paperId))
      .where(and(eq(schema.attempts.userId, uid), eq(schema.attempts.status, 'marked'))).orderBy(desc(schema.attempts.markedAt)),
    db.select({ category: schema.mistakes.category, topicCode: schema.mistakes.topicCode, marksLost: schema.mistakes.marksLost }).from(schema.mistakes).where(and(eq(schema.mistakes.userId, uid), isNull(schema.mistakes.resolvedAt))),
    db.select({ n: count() }).from(schema.flashcardReviews).where(and(eq(schema.flashcardReviews.userId, uid), lte(schema.flashcardReviews.dueAt, now))),
    db.select({ n: count() }).from(schema.flashcardReviews).where(eq(schema.flashcardReviews.userId, uid)),
    db.select({ createdAt: schema.activity.createdAt, kind: schema.activity.kind }).from(schema.activity).where(and(eq(schema.activity.userId, uid), gte(schema.activity.createdAt, new Date(Date.now() - 400 * 864e5)))),
  ]);

  // Coverage
  const status = new Map(progress.map((p) => [p.topicCode, p.status]));
  const coverage = [1, 2, 3, 4].map((theme) => {
    const codes = ALL_TOPICS.filter((t) => t.themeId === theme).map((t) => t.code);
    const c = (s: string) => codes.filter((x) => status.get(x) === s).length;
    return { theme, total: codes.length, learning: c('learning'), revised: c('revised'), confident: c('confident') };
  });

  // Exams
  const aoT: Record<string, number> = { ao1: 0, ao2: 0, ao3: 0, ao4: 0 };
  const aoM: Record<string, number> = { ao1: 0, ao2: 0, ao3: 0, ao4: 0 };
  const topicScores: Record<string, { awarded: number; max: number }> = {};
  for (const a of attempts) {
    const s = (a.summary ?? {}) as Summary;
    for (const k of Object.keys(aoT)) { aoT[k] += s.ao?.[k] ?? 0; aoM[k] += s.aoMax?.[k] ?? 0; }
    for (const [code, v] of Object.entries(s.byTopic ?? {})) topicScores[code] = { awarded: (topicScores[code]?.awarded ?? 0) + v.awarded, max: (topicScores[code]?.max ?? 0) + v.max };
  }
  const history = attempts.slice().reverse().map((a) => ({ id: a.id, paperId: a.paperId, title: a.title, kind: a.kind, score: a.score ?? 0, max: a.maxScore ?? 0, pct: a.maxScore ? Math.round(((a.score ?? 0) / a.maxScore) * 100) : 0, at: a.markedAt }));

  // Activity
  const perDay = new Map<string, number>();
  for (const x of acts) perDay.set(dayKey(x.createdAt), (perDay.get(dayKey(x.createdAt)) ?? 0) + 1);

  // Mistakes
  const mistakeByCat: Record<string, { count: number; marks: number }> = {};
  for (const m of mistakes) mistakeByCat[m.category] = { count: (mistakeByCat[m.category]?.count ?? 0) + 1, marks: (mistakeByCat[m.category]?.marks ?? 0) + m.marksLost };

  const topicMastery = ALL_TOPICS.map((t) => ({ code: t.code, title: t.title, slug: t.slug, theme: t.themeId, status: status.get(t.code) ?? 'not_started', exam: topicScores[t.code] ?? null }));

  return json({
    isDemo: user.isDemo,
    coverage,
    totals: {
      topics: ALL_TOPICS.length,
      started: progress.length,
      done: progress.filter((p) => p.status === 'revised' || p.status === 'confident').length,
      flashcards: { total: ALL_FLASHCARDS.length, reviewed: reviewed.n, due: due.n },
      papersMarked: attempts.length,
      averagePct: history.length ? Math.round(history.reduce((a, h) => a + h.pct, 0) / history.length) : null,
      openMistakes: mistakes.length,
    },
    ao: { awarded: aoT, max: aoM },
    history,
    topicMastery,
    mistakeByCat,
    streak: streak(new Set(perDay.keys()), now),
    activity: lastNDays(84, perDay, now),
    recommendations: recommend({ topicScores, topicStatus: status, openMistakes: mistakes, dueCards: due.n, markedAttempts: attempts.length, allTopics: ALL_TOPICS, categoryLabel: CATEGORY_LABEL }),
  });
});
