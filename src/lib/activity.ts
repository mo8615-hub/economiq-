import 'server-only';
import { db, schema } from '@/lib/db';
export async function logActivity(userId: string, kind: string, ref?: string, meta: Record<string, unknown> = {}) {
  await db.insert(schema.activity).values({ userId, kind, ref, meta });
}
