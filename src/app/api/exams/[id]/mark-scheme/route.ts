import { ApiError, assertUuid, handler, json } from '@/lib/api';
import { markSchemesFor, ownedPaper, paperQuestions } from '@/lib/exams/queries';

export const GET = handler<unknown, { id: string }>({}, async ({ user, params }) => {
  const id = assertUuid(params.id);
  const paper = await ownedPaper(user.id, id);
  if (paper.status !== 'ready') throw new ApiError(409, 'This paper is not ready yet.');
  const qs = await paperQuestions(id);
  const ms = await markSchemesFor(qs.map((q) => q.id));
  return json({ schemes: qs.map((q) => ({ questionId: q.id, number: q.number, marks: q.marks, commandWord: q.commandWord, stem: q.content.stem, scheme: ms.find((m) => m.questionId === q.id)?.content ?? null })) });
});
