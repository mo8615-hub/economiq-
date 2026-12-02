import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { createSession } from '@/lib/auth/session';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { clearAttempts, recordAttempt, tooManyAttempts } from '@/lib/auth/rate-limit';

const Body = z.object({ email: z.string().trim().toLowerCase().max(254), password: z.string().max(200) });
// Used to keep timing similar whether or not the account exists.
let dummy: Promise<string> | null = null;
const dummyHash = () => (dummy ??= hashPassword('not-a-real-password-0'));

export const POST = handler({ auth: false, mutate: true, schema: Body }, async ({ body }) => {
  const key = `login:${body.email}`;
  if (await tooManyAttempts(key)) throw new ApiError(429, 'Too many attempts. Please wait 15 minutes and try again.', 'rate_limited');
  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, body.email)).limit(1);
  const ok = await verifyPassword(user?.passwordHash ?? (await dummyHash()), body.password);
  if (!user || !ok) {
    await recordAttempt(key);
    throw new ApiError(401, 'Incorrect email or password.', 'bad_credentials');
  }
  await clearAttempts(key);
  await createSession(user.id);
  await db.update(schema.users).set({ lastActiveAt: new Date() }).where(eq(schema.users.id, user.id));
  return json({ ok: true });
});
