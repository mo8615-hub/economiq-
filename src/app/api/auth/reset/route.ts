import { z } from 'zod';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { hashPassword, passwordProblems } from '@/lib/auth/password';
import { clearAttempts, clientIp, recordAttempt, tooManyAttempts } from '@/lib/auth/rate-limit';
import { createSession, destroyAllSessions } from '@/lib/auth/session';
import { hashResetToken } from '@/lib/auth/reset';

const Body = z.object({ token: z.string().min(20).max(200), password: z.string().max(200) });

/** Uses a reset link: sets the new password, signs out every device, signs in this one. */
export const POST = handler({ auth: false, mutate: true, schema: Body }, async ({ body }) => {
  const ip = await clientIp();
  if (await tooManyAttempts(`reset-use:${ip}`, 10, 15)) throw new ApiError(429, 'Too many attempts. Please wait 15 minutes and try again.', 'rate_limited');
  const problem = passwordProblems(body.password);
  if (problem) throw new ApiError(400, problem, 'weak_password');

  const passwordHash = await hashPassword(body.password);
  const now = new Date();
  // Claim the link atomically, so the same link can't be used twice even by simultaneous requests.
  const [claimed] = await db.update(schema.passwordResets).set({ usedAt: now })
    .where(and(eq(schema.passwordResets.tokenHash, hashResetToken(body.token)), isNull(schema.passwordResets.usedAt), gt(schema.passwordResets.expiresAt, now)))
    .returning({ userId: schema.passwordResets.userId });
  if (!claimed) {
    await recordAttempt(`reset-use:${ip}`);
    throw new ApiError(400, 'This reset link is invalid, has already been used or has expired. Request a new one.', 'bad_token');
  }

  const [user] = await db.update(schema.users).set({ passwordHash, lastActiveAt: now }).where(eq(schema.users.id, claimed.userId)).returning({ id: schema.users.id, email: schema.users.email });
  await destroyAllSessions(user.id);
  await clearAttempts(`login:${user.email}`); // a locked-out student can sign in straight away
  await createSession(user.id);
  return json({ ok: true });
});
