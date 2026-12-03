import 'server-only';
import { appendFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export type Email = { to: string; subject: string; text: string; html: string };

/** Test-only outbox (E2E_TEST=1 and no real provider): lets end-to-end tests read the reset link. */
export const TEST_OUTBOX = join(tmpdir(), 'economiq-e2e-outbox.jsonl');
const testOutbox = () => process.env.E2E_TEST === '1' && process.env.NODE_ENV !== 'production' && !process.env.RESEND_API_KEY;

/** Email is "configured" only when a real provider is set up (or the test outbox is active). */
export const emailConfigured = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM) || testOutbox();

export async function sendEmail(e: Email) {
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [e.to], subject: e.subject, text: e.text, html: e.html }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) throw new Error(`Email provider returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return;
  }
  if (testOutbox()) {
    await appendFile(TEST_OUTBOX, JSON.stringify({ ...e, at: new Date().toISOString() }) + '\n');
    return;
  }
  throw new Error('Email is not configured (set RESEND_API_KEY and EMAIL_FROM).');
}
