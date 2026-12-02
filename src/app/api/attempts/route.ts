import { z } from 'zod';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { ownedPaper } from '@/lib/exams/queries';
import { logActivity } from '@/lib/activity';

const Body = z.object({ paperId: z.string().uuid(), timed: z.boolean().default(true) });

export const POST = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  const paper = await ownedPaper(user.id, body.paperId);
  if (paper.status !== 'ready') throw new ApiError(409, 'This paper is not ready yet.');
  const [row] = await db
    .insert(schema.attempts)
    .values({ paperId: paper.id, userId: user.id, timed: body.timed, timeLimitMinutes: body.timed ? paper.durationMinutes : null, maxScore: paper.totalMarks })
    .returning({ id: schema.attempts.id });
  await logActivity(user.id, 'attempt_started', paper.id);
  return json({ id: row.id }, 201);
});
