import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { ApiError, assertUuid, handler, json } from '@/lib/api';
import { ownedAttempt, paperQuestions } from '@/lib/exams/queries';

const Body = z.object({
  questionId: z.string().uuid(),
  text: z.string().max(30000).optional(),
  selectedOption: z.enum(['A', 'B', 'C', 'D']).nullable().optional(),
  source: z.enum(['typed', 'handwriting', 'pdf']).optional(),
});

/** Autosave a single answer (idempotent upsert). */
export const PUT = handler<z.infer<typeof Body>, { id: string }>({ mutate: true, schema: Body }, async ({ user, params, body }) => {
  const attempt = await ownedAttempt(user.id, assertUuid(params.id));
  if (attempt.status !== 'in_progress') throw new ApiError(409, 'This attempt has already been submitted.', 'locked');
  const qs = await paperQuestions(attempt.paperId);
  if (!qs.some((q) => q.id === body.questionId)) throw new ApiError(400, 'Question does not belong to this paper.');
  const set: Partial<typeof schema.answers.$inferInsert> = { updatedAt: new Date() };
  if (body.text !== undefined) set.text = body.text;
  if (body.selectedOption !== undefined) set.selectedOption = body.selectedOption;
  if (body.source) set.source = body.source;
  await db
    .insert(schema.answers)
    .values({ attemptId: attempt.id, questionId: body.questionId, text: body.text ?? '', selectedOption: body.selectedOption ?? null, source: body.source ?? 'typed' })
    .onConflictDoUpdate({ target: [schema.answers.attemptId, schema.answers.questionId], set });
  return json({ ok: true, savedAt: new Date().toISOString() });
});
