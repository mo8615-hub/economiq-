import { after } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { aiConfigured } from '@/lib/ai/client';
import { PaperConfigSchema, allowedTopicsFor, failStaleJobs, paperTitle, runPaperGeneration, type PaperConfig } from '@/lib/ai/generate';
import { assertWithinLimit, recordUsage } from '@/lib/usage';
import { LIMITS } from '@/config/features';
import { logActivity } from '@/lib/activity';

export const GET = handler({}, async ({ user }) => {
  await failStaleJobs(user.id);
  const rows = await db
    .select({
      id: schema.papers.id, kind: schema.papers.kind, title: schema.papers.title, status: schema.papers.status, progress: schema.papers.progress,
      totalMarks: schema.papers.totalMarks, durationMinutes: schema.papers.durationMinutes, error: schema.papers.error, createdAt: schema.papers.createdAt,
      seriesId: schema.papers.seriesId, config: schema.papers.config,
    })
    .from(schema.papers)
    .where(eq(schema.papers.userId, user.id))
    .orderBy(desc(schema.papers.createdAt))
    .limit(100);
  const attempts = await db
    .select({ id: schema.attempts.id, paperId: schema.attempts.paperId, status: schema.attempts.status, score: schema.attempts.score, maxScore: schema.attempts.maxScore, startedAt: schema.attempts.startedAt })
    .from(schema.attempts)
    .where(eq(schema.attempts.userId, user.id))
    .orderBy(desc(schema.attempts.startedAt));
  return json({
    papers: rows.map((p) => ({ ...p, difficulty: (p.config as PaperConfig).difficulty, config: undefined, attempts: attempts.filter((a) => a.paperId === p.id) })),
  });
});

const Body = z.union([PaperConfigSchema, z.object({ kind: z.literal('mock'), difficulty: PaperConfigSchema.shape.difficulty, calculatorFriendly: z.boolean().default(true) })]);

export const POST = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  if (!aiConfigured()) throw new ApiError(503, 'AI exam generation is not configured on this server yet (missing ANTHROPIC_API_KEY).', 'ai_not_configured');
  const configs: PaperConfig[] =
    body.kind === 'mock'
      ? (['paper1', 'paper2', 'paper3'] as const).map((k) => PaperConfigSchema.parse({ kind: k, difficulty: body.difficulty, calculatorFriendly: body.calculatorFriendly, timed: true }))
      : [body];
  for (const c of configs) if (!allowedTopicsFor(c).length) throw new ApiError(400, 'Choose at least one topic.', 'no_topics');

  await assertWithinLimit(user, 'paper', configs.length);
  const n = await db.$count(schema.papers, eq(schema.papers.userId, user.id));
  if (n + configs.length > LIMITS[user.plan].savedPapers) throw new ApiError(429, `You can keep up to ${LIMITS[user.plan].savedPapers} papers. Delete some old ones to make space.`, 'too_many_papers');

  const seriesId = configs.length > 1 ? crypto.randomUUID() : null;
  const created: { id: string; usageId: string }[] = [];
  for (const c of configs) {
    const [row] = await db
      .insert(schema.papers)
      .values({ userId: user.id, kind: c.kind, title: paperTitle(c), config: c, seriesId, status: 'generating', progress: { stage: 'Queued', pct: 1 } })
      .returning({ id: schema.papers.id });
    created.push({ id: row.id, usageId: await recordUsage(user.id, 'paper') });
  }
  await logActivity(user.id, 'paper_generated', created[0]?.id, { kind: body.kind, count: configs.length });

  // Long-running work continues after the response is sent; the client polls progress.
  after(async () => {
    for (const c of created) await runPaperGeneration(c.id, c.usageId);
  });
  return json({ ids: created.map((c) => c.id), seriesId }, 202);
});
