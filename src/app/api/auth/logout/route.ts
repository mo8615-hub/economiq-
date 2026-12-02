import { handler, json } from '@/lib/api';
import { destroySession } from '@/lib/auth/session';

export const POST = handler({ auth: false, mutate: true }, async () => {
  await destroySession();
  return json({ ok: true });
});
