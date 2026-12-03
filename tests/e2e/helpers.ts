import { expect, type APIRequestContext, type Page } from '@playwright/test';
import postgres from 'postgres';
import { createHash } from 'node:crypto';

// The app rate-limits sign-ups per IP. The suite signs up many throwaway students from this machine, so before each
// sign-up it clears ONLY the loopback per-IP counters (keys like "register:127.0.0.1", stored as SHA-256), never
// other rows.
// Guard: refuses to run against a non-local database unless E2E_ALLOW_REMOTE_DB=1.
const DB_URL = process.env.DATABASE_URL ?? 'postgres://economiq:economiq_dev_pw@localhost:5432/economiq';
const host = new URL(DB_URL).hostname;
if (!['localhost', '127.0.0.1', '::1'].includes(host) && process.env.E2E_ALLOW_REMOTE_DB !== '1') {
  throw new Error(`E2E tests create and delete users; refusing to run against non-local database host "${host}". Set E2E_ALLOW_REMOTE_DB=1 to override.`);
}
const sql = postgres(DB_URL, { max: 1 });
const LOOPBACK = ['127.0.0.1', '::1', '::ffff:127.0.0.1', 'local'];
// Per-IP auth limits the suite hits from this machine: sign-ups and password reset requests/uses.
const LOCAL_SIGNUP_KEYS = LOOPBACK.flatMap((ip) => ['register', 'reset-ip', 'reset-use'].map((k) => createHash('sha256').update(`${k}:${ip}`).digest('hex')));
export async function resetSignupLimit() { await sql`delete from login_attempts where key in ${sql(LOCAL_SIGNUP_KEYS)}`; }

export const PASSWORD = 'economics123';
let n = 0;
export const uniqueEmail = (tag: string) => `e2e-${tag}-${Date.now()}-${n++}@example.com`;

/** Registers through the API in the page's context so the session cookie is shared with the browser. */
export async function signUp(page: Page, tag = 'u', displayName = 'Alex Tester') {
  const email = uniqueEmail(tag);
  await resetSignupLimit();
  const base = `http://localhost:${process.env.E2E_PORT ?? 3100}`;
  const res = await page.request.post('/api/auth/register', { headers: { Origin: base }, data: { email, password: PASSWORD, displayName, agreeTerms: true } });
  expect(res.status(), await res.text()).toBe(201);
  return { email, origin: base };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- loose JSON in tests
export async function json<T = any>(r: Awaited<ReturnType<APIRequestContext['get']>>): Promise<T> {
  return r.json() as Promise<T>;
}

export async function noHorizontalOverflow(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(extra, 'page should not scroll horizontally').toBeLessThanOrEqual(0);
}

/** Creates a paper, answers it, submits and marks it through the API. Returns ids. */
export async function markedAttempt(page: Page, origin: string) {
  const h = { Origin: origin };
  const { ids } = await json(await page.request.post('/api/exams', { headers: h, data: { kind: 'paper1' } }));
  const paperId = ids[0] as string;
  await expect.poll(async () => (await json(await page.request.get(`/api/exams/${paperId}`))).paper.status, { timeout: 30_000 }).toBe('ready');
  const { questions } = await json(await page.request.get(`/api/exams/${paperId}`));
  const { id } = await json(await page.request.post('/api/attempts', { headers: h, data: { paperId } }));
  for (const q of questions) {
    if (q.number === '8') continue;
    await page.request.put(`/api/attempts/${id}/answers`, { headers: h, data: q.content.options ? { questionId: q.id, selectedOption: 'A' } : { questionId: q.id, text: 'A subsidy lowers costs so supply shifts right; however it depends on elasticity.' } });
  }
  await page.request.post(`/api/attempts/${id}/submit`, { headers: h });
  await page.request.post(`/api/attempts/${id}/mark`, { headers: h });
  await expect.poll(async () => (await json(await page.request.get(`/api/attempts/${id}/results`))).attempt.status, { timeout: 60_000 }).toBe('marked');
  return { paperId, attemptId: id as string };
}
