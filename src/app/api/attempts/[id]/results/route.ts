import { and, eq, inArray, lt } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { assertUuid, handler, json } from '@/lib/api';
import { markSchemesFor, ownedAttempt, ownedPaper, paperQuestions } from '@/lib/exams/queries';

const STALE_MS = 15 * 60 * 1000;

export const GET = handler<unknown, { id: string }>({}, async ({ user, params }) => {
  const id = assertUuid(params.id);
  let attempt = await ownedAttempt(user.id, id);
  if (attempt.status === 'marking' && attempt.submittedAt) {
    // A marking job that never finished (e.g. server restart) becomes retryable.
    await db.update(schema.attempts).set({ status: 'failed', error: 'Marking was interrupted. Please try again.' })
      .where(and(eq(schema.attempts.id, id), eq(schema.attempts.status, 'marking'), lt(schema.attempts.submittedAt, new Date(Date.now() - STALE_MS))));
    attempt = await ownedAttempt(user.id, id);
  }
  const paper = await ownedPaper(user.id, attempt.paperId);
  const qs = await paperQuestions(paper.id);
  const answers = await db.select().from(schema.answers).where(eq(schema.answers.attemptId, id));
  const marked = attempt.status === 'marked';
  const marks = marked ? await db.select().from(schema.marks).where(eq(schema.marks.attemptId, id)) : [];
  const fb = marked && marks.length ? await db.select().from(schema.feedback).where(inArray(schema.feedback.markId, marks.map((m) => m.id))) : [];
  const fbById = new Map(fb.map((f) => [f.markId, f.content]));
  // Mark schemes are revealed only once the attempt has been marked.
  const schemes = marked ? await markSchemesFor(qs.map((q) => q.id)) : [];
  return json({
    attempt,
    paper: { id: paper.id, title: paper.title, kind: paper.kind, content: paper.content, totalMarks: paper.totalMarks },
    questions: qs,
    answers,
    marks: marks.map((m) => ({ ...m, feedback: fbById.get(m.id) ?? null })),
    schemes: schemes.map((s) => ({ questionId: s.questionId, content: s.content })),
  });
});
