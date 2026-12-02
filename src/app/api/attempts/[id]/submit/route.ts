import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, assertUuid, handler, json } from '@/lib/api';
import { ownedAttempt } from '@/lib/exams/queries';
import { logActivity } from '@/lib/activity';

/** Locks the attempt. Marking is started separately so students can review handwriting transcriptions first. */
export const POST = handler<unknown, { id: string }>({ mutate: true }, async ({ user, params }) => {
  const attempt = await ownedAttempt(user.id, assertUuid(params.id));
  if (attempt.status !== 'in_progress') throw new ApiError(409, 'This attempt has already been submitted.');
  await db.update(schema.attempts).set({ status: 'submitted', submittedAt: new Date() }).where(eq(schema.attempts.id, attempt.id));
  await logActivity(user.id, 'attempt_submitted', attempt.id);
  return json({ ok: true });
});
