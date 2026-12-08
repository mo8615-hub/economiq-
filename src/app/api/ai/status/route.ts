import { handler, json } from '@/lib/api';
import { aiConfigured, fixtureMode, freePlan } from '@/lib/ai/client';
import { usageSummary } from '@/lib/usage';

/** Tells the UI whether AI features are usable, without revealing any secret. */
export const GET = handler({}, async ({ user }) => {
  return json({ configured: aiConfigured(), testMode: fixtureMode(), freePlan: freePlan(), usage: await usageSummary(user) });
});
