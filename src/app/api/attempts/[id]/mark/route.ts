import { after } from 'next/server';
import { and, eq, inArray } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, assertUuid, handler, json } from '@/lib/api';
import { ownedAttempt } from '@/lib/exams/queries';
import { aiConfigured } from '@/lib/ai/client';
import { runMarking } from '@/lib/ai/mark';
import { assertWithinLimit, recordUsage } from '@/lib/usage';

/** Starts (or retries) AI marking of a submitted attempt. */
export const POST = handler<unknown, { id: string }>({ mutate: true }, async ({ user, params }) => {
  const attempt = await ownedAttempt(user.id, assertUuid(params.id));
  if (attempt.status === 'in_progress') throw new ApiError(409, 'Submit the paper before marking.');
  if (attempt.status === 'marking') return json({ ok: true, status: 'marking' }, 202);
  if (attempt.status === 'marked') throw new ApiError(409, 'This attempt has already been marked.');
  if (!aiConfigured()) throw new ApiError(503, 'AI marking is not configured on this server yet (missing ANTHROPIC_API_KEY).', 'ai_not_configured');
  await assertWithinLimit(user, 'marking');
  // Atomic claim so double-clicks can't start two marking jobs.
  const claimed = await db.update(schema.attempts).set({ status: 'marking', error: null })
    .where(and(eq(schema.attempts.id, attempt.id), inArray(schema.attempts.status, ['submitted', 'failed']))).returning({ id: schema.attempts.id });
  if (!claimed.length) return json({ ok: true, status: 'marking' }, 202);
  const usageId = await recordUsage(user.id, 'marking');
  after(() => runMarking(attempt.id, usageId));
  return json({ ok: true, status: 'marking' }, 202);
});
