import { handler, json } from '@/lib/api';

export const GET = handler({ auth: false }, async ({ user }) => json({ user: user ?? null }));
