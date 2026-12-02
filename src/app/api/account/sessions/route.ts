import { z } from 'zod';
import { cookies } from 'next/headers';
import { handler, json } from '@/lib/api';
import { SESSION_COOKIE, destroyAllSessions, destroySession } from '@/lib/auth/session';

const Body = z.object({ all: z.boolean() });

/** Signs out this device, or every device when `all` is true. */
export const POST = handler({ mutate: true, schema: Body }, async ({ user, body }) => {
  if (body.all) {
    await destroyAllSessions(user.id);
    (await cookies()).delete(SESSION_COOKIE);
  } else {
    await destroySession();
  }
  return json({ ok: true });
});
