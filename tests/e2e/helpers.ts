import { expect, type APIRequestContext, type Page } from '@playwright/test';
import postgres from 'postgres';

// The app rate-limits sign-ups per IP. The suite signs up many throwaway students from one IP, so it clears
// the counter in the TEST database before each sign-up instead of weakening the limit in app code.
const sql = postgres(process.env.DATABASE_URL ?? 'postgres://economiq:economiq_dev_pw@localhost:5432/economiq', { max: 1 });
async function resetSignupLimit() { await sql`delete from login_attempts where true`; }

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
