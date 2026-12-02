import { handler, json } from '@/lib/api';
import { aiConfigured, fixtureMode } from '@/lib/ai/client';
import { usageSummary } from '@/lib/usage';

/** Tells the UI whether AI features are usable, without revealing any secret. */
export const GET = handler({}, async ({ user }) => {
  return json({ configured: aiConfigured(), testMode: fixtureMode(), usage: await usageSummary(user) });
});
