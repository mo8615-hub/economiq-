import { and, desc, eq, isNull } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { handler } from '@/lib/api';
import { ALL_TOPICS, getTopicContent } from '@/content';
import { buildVault } from '@/lib/obsidian/vault';
import { zip } from '@/lib/zip';

type Summary = { ao?: Record<string, number>; aoMax?: Record<string, number> };
const LEVELS = ['simple', 'standard', 'advanced'] as const;

/** GET ?progress=0|1&level=simple|standard|advanced → ZIP of an Obsidian vault. Nothing is stored. */
export const GET = handler({}, async ({ user, req }) => {
  const sp = new URL(req.url).searchParams;
  const includeProgress = sp.get('progress') !== '0';
  const pref = user.preferences?.revisionLevel ?? user.preferences?.explanationLevel ?? 'standard';
  const level = (LEVELS as readonly string[]).includes(sp.get('level') ?? '') ? (sp.get('level') as (typeof LEVELS)[number]) : pref;

  const [progress, mistakes, papers] = includeProgress
    ? await Promise.all([
        db.select({ code: schema.topicProgress.topicCode, status: schema.topicProgress.status }).from(schema.topicProgress).where(eq(schema.topicProgress.userId, user.id)),
        db.select({ category: schema.mistakes.category, topicCode: schema.mistakes.topicCode, description: schema.mistakes.description, marksLost: schema.mistakes.marksLost, createdAt: schema.mistakes.createdAt, paperTitle: schema.papers.title, questionNumber: schema.questions.number })
          .from(schema.mistakes).leftJoin(schema.questions, eq(schema.questions.id, schema.mistakes.questionId)).leftJoin(schema.papers, eq(schema.papers.id, schema.questions.paperId))
          .where(and(eq(schema.mistakes.userId, user.id), isNull(schema.mistakes.resolvedAt))).orderBy(desc(schema.mistakes.createdAt)).limit(1000),
        db.select({ title: schema.papers.title, score: schema.attempts.score, max: schema.attempts.maxScore, markedAt: schema.attempts.markedAt, summary: schema.attempts.summary })
          .from(schema.attempts).innerJoin(schema.papers, eq(schema.papers.id, schema.attempts.paperId))
          .where(and(eq(schema.attempts.userId, user.id), eq(schema.attempts.status, 'marked'))).orderBy(desc(schema.attempts.markedAt)),
      ])
    : [[], [], []];

  const now = new Date();
  const files = buildVault({
    topics: ALL_TOPICS,
    content: getTopicContent,
    status: new Map(progress.map((p) => [p.code, p.status])),
    mistakes,
    papers: papers.map((p) => ({ title: p.title, score: p.score ?? 0, max: p.max ?? 0, markedAt: p.markedAt ?? now, ao: (p.summary as Summary | null)?.ao, aoMax: (p.summary as Summary | null)?.aoMax })),
    level,
    includeProgress,
    isDemo: user.isDemo,
    exportedAt: now,
  });
  const body = zip(files.map((f) => ({ path: `ECONOMIQ/${f.path}`, content: f.content })), now);
  return new Response(body as BodyInit, {
    headers: {
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="economiq-obsidian-vault-${now.toISOString().slice(0, 10)}.zip"`,
      'cache-control': 'no-store',
    },
  });
});
