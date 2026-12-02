import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { ApiError, assertUuid, handler, json } from '@/lib/api';
import { ownedAttempt, ownedPaper, paperQuestions } from '@/lib/exams/queries';

type P = { id: string };

export const GET = handler<unknown, P>({}, async ({ user, params }) => {
  const attempt = await ownedAttempt(user.id, assertUuid(params.id));
  const paper = await ownedPaper(user.id, attempt.paperId);
  const qs = await paperQuestions(paper.id);
  const ans = await db.select().from(schema.answers).where(eq(schema.answers.attemptId, attempt.id));
  return json({
    attempt,
    paper: { id: paper.id, title: paper.title, content: paper.content, totalMarks: paper.totalMarks, durationMinutes: paper.durationMinutes, kind: paper.kind },
    questions: qs,
    answers: ans,
    serverNow: new Date().toISOString(),
  });
});

/** Choose which optional question to answer in a choice group. */
const Choice = z.object({ choiceGroup: z.string().max(40), questionId: z.string().uuid() });
export const PATCH = handler<z.infer<typeof Choice>, P>({ mutate: true, schema: Choice }, async ({ user, params, body }) => {
  const attempt = await ownedAttempt(user.id, assertUuid(params.id));
  if (attempt.status !== 'in_progress') throw new ApiError(409, 'This attempt has already been submitted.');
  const qs = await paperQuestions(attempt.paperId);
  const q = qs.find((x) => x.id === body.questionId);
  if (!q || q.choiceGroup !== body.choiceGroup) throw new ApiError(400, 'That question is not part of this choice.');
  await db.update(schema.attempts).set({ choices: { ...attempt.choices, [body.choiceGroup]: body.questionId } }).where(eq(schema.attempts.id, attempt.id));
  return json({ ok: true });
});
