import 'server-only';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError } from '@/lib/api';

export async function ownedPaper(userId: string, paperId: string) {
  const [paper] = await db.select().from(schema.papers).where(and(eq(schema.papers.id, paperId), eq(schema.papers.userId, userId)));
  if (!paper) throw new ApiError(404, 'Paper not found.');
  return paper;
}

export async function paperQuestions(paperId: string) {
  return db.select().from(schema.questions).where(eq(schema.questions.paperId, paperId)).orderBy(asc(schema.questions.sortOrder));
}

export async function markSchemesFor(questionIds: string[]) {
  if (!questionIds.length) return [];
  return db.select().from(schema.markSchemes).where(inArray(schema.markSchemes.questionId, questionIds));
}

export async function ownedAttempt(userId: string, attemptId: string) {
  const [attempt] = await db.select().from(schema.attempts).where(and(eq(schema.attempts.id, attemptId), eq(schema.attempts.userId, userId)));
  if (!attempt) throw new ApiError(404, 'Attempt not found.');
  return attempt;
}

/** Questions the student actually has to answer, honouring choice selections. */
export function requiredQuestions<Q extends { id: string; choiceGroup: string | null }>(qs: Q[], choices: Record<string, string>) {
  return qs.filter((q) => !q.choiceGroup || choices[q.choiceGroup] === q.id);
}
