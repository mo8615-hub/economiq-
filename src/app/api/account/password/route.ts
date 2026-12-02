import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { createSession, destroyAllSessions } from '@/lib/auth/session';
import { hashPassword, passwordProblems, verifyPassword } from '@/lib/auth/password';
import { clearAttempts, recordAttempt, tooManyAttempts } from '@/lib/auth/rate-limit';

const Body = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.').max(200),
  newPassword: z.string().max(200, 'Password is too long.'),
});

export const POST = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  if (user.isDemo) throw new ApiError(403, 'The password of a demo account cannot be changed.', 'demo_account');
  const key = `password-change:${user.id}`;
  if (await tooManyAttempts(key, 5, 15)) throw new ApiError(429, 'Too many attempts. Please wait 15 minutes and try again.', 'rate_limited');
  const [row] = await db.select({ passwordHash: schema.users.passwordHash }).from(schema.users).where(eq(schema.users.id, user.id)).limit(1);
  if (!row || !(await verifyPassword(row.passwordHash, body.currentPassword))) {
    await recordAttempt(key);
    throw new ApiError(400, 'Your current password is incorrect.', 'bad_password');
  }
  const problem = passwordProblems(body.newPassword);
  if (problem) throw new ApiError(400, problem, 'weak_password');
  if (body.newPassword === body.currentPassword) throw new ApiError(400, 'Choose a password different from your current one.', 'same_password');
  await clearAttempts(key);
  await db.update(schema.users).set({ passwordHash: await hashPassword(body.newPassword) }).where(eq(schema.users.id, user.id));
  // Sign out every other device, then give this device a fresh session.
  await destroyAllSessions(user.id);
  await createSession(user.id);
  return json({ ok: true });
});
