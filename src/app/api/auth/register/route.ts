import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { headers } from 'next/headers';
import { db, schema } from '@/lib/db';
import { ApiError, handler, json } from '@/lib/api';
import { createSession } from '@/lib/auth/session';
import { hashPassword, passwordProblems } from '@/lib/auth/password';
import { recordAttempt, tooManyAttempts } from '@/lib/auth/rate-limit';

const Body = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(254),
  password: z.string(),
  displayName: z.string().trim().min(1, 'Choose a display name.').max(40, 'Keep your display name under 40 characters.'),
  examYear: z.string().regex(/^20\d\d$/).optional(),
  agreeTerms: z.literal(true, { message: 'Please accept the terms and privacy notice.' }),
});

export const POST = handler({ auth: false, mutate: true, schema: Body }, async ({ body }) => {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (await tooManyAttempts(`register:${ip}`, 10, 60)) throw new ApiError(429, 'Too many sign-up attempts. Please wait a while and try again.', 'rate_limited');
  await recordAttempt(`register:${ip}`);
  const problem = passwordProblems(body.password);
  if (problem) throw new ApiError(400, problem, 'weak_password');
  const existing = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, body.email)).limit(1);
  if (existing.length) throw new ApiError(409, 'An account with that email already exists. Try signing in.', 'email_taken');
  const [user] = await db
    .insert(schema.users)
    .values({ email: body.email, passwordHash: await hashPassword(body.password), displayName: body.displayName, preferences: { examYear: body.examYear } })
    .returning({ id: schema.users.id });
  await createSession(user.id);
  return json({ ok: true }, 201);
});
