import { and, desc, eq, inArray, isNull, isNotNull } from 'drizzle-orm';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { handler, json } from '@/lib/api';

/** GET ?state=open|resolved → the student's mistakes with question context. */
export const GET = handler({}, async ({ user, req }) => {
  const state = new URL(req.url).searchParams.get('state') === 'resolved' ? 'resolved' : 'open';
  const rows = await db
    .select({
      id: schema.mistakes.id, category: schema.mistakes.category, topicCode: schema.mistakes.topicCode, description: schema.mistakes.description,
      marksLost: schema.mistakes.marksLost, createdAt: schema.mistakes.createdAt, resolvedAt: schema.mistakes.resolvedAt, attemptId: schema.mistakes.attemptId,
      questionNumber: schema.questions.number, questionStem: schema.questions.content, paperTitle: schema.papers.title,
    })
    .from(schema.mistakes)
    .leftJoin(schema.questions, eq(schema.questions.id, schema.mistakes.questionId))
    .leftJoin(schema.papers, eq(schema.papers.id, schema.questions.paperId))
    .where(and(eq(schema.mistakes.userId, user.id), state === 'open' ? isNull(schema.mistakes.resolvedAt) : isNotNull(schema.mistakes.resolvedAt)))
    .orderBy(desc(schema.mistakes.createdAt))
    .limit(500);
  return json({ mistakes: rows.map((r) => ({ ...r, questionStem: (r.questionStem as { stem?: string } | null)?.stem ?? null })) });
});

const Body = z.object({ ids: z.array(z.string().uuid()).min(1).max(200), resolved: z.boolean() });
/** Mark mistakes as fixed (or reopen them). */
export const PATCH = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  const res = await db.update(schema.mistakes).set({ resolvedAt: body.resolved ? new Date() : null })
    .where(and(eq(schema.mistakes.userId, user.id), inArray(schema.mistakes.id, body.ids))).returning({ id: schema.mistakes.id });
  return json({ updated: res.length });
});

