import { test, expect, request as pwRequest } from '@playwright/test';
import { signUp, markedAttempt, json } from './helpers';

test.describe.configure({ mode: 'serial' });

test('another student cannot read or change my papers, attempts or tutor chats', async ({ page, browser, baseURL }) => {
  const { origin } = await signUp(page, 'owner');
  const { paperId, attemptId } = await markedAttempt(page, origin);

  const other = await browser.newContext({ baseURL });
  const p2 = await other.newPage();
  await signUp(p2, 'intruder');
  const h = { Origin: origin };
  for (const url of [`/api/exams/${paperId}`, `/api/exams/${paperId}/mark-scheme`, `/api/attempts/${attemptId}`, `/api/attempts/${attemptId}/results`]) {
    expect((await p2.request.get(url)).status(), url).toBe(404);
  }
  expect((await p2.request.delete(`/api/exams/${paperId}`, { headers: h })).status()).toBe(404);
  expect((await p2.request.post('/api/attempts', { headers: h, data: { paperId } })).status()).toBe(404);
  expect((await p2.request.post(`/api/attempts/${attemptId}/mark`, { headers: h })).status()).toBe(404);
  expect((await p2.request.get('/api/exams/not-a-uuid')).status()).toBe(404);
  expect((await p2.request.get('/api/tutor?c=' + '-'.repeat(36))).status()).toBe(404);
  await other.close();
});

test('mark schemes stay hidden from an attempt until it is marked', async ({ page }) => {
  const { origin } = await signUp(page, 'scheme');
  const { ids } = await json(await page.request.post('/api/exams', { headers: { Origin: origin }, data: { kind: 'paper2' } }));
  await expect.poll(async () => (await json(await page.request.get(`/api/exams/${ids[0]}`))).paper.status, { timeout: 30_000 }).toBe('ready');
  const paper = await json(await page.request.get(`/api/exams/${ids[0]}`));
  expect(JSON.stringify(paper)).not.toMatch(/"markScheme"|"correctOption"|"indicativeContent"/);
  const { id } = await json(await page.request.post('/api/attempts', { headers: { Origin: origin }, data: { paperId: ids[0] } }));
  expect((await json(await page.request.get(`/api/attempts/${id}/results`))).schemes).toHaveLength(0);
});

test('state-changing requests need a same-site Origin; APIs need a session', async ({ page, baseURL }) => {
  await signUp(page, 'csrf');
  const forged = await page.request.post('/api/exams', { headers: { Origin: 'https://evil.example' }, data: { kind: 'paper1' } });
  expect(forged.status()).toBe(403);
  const anon = await pwRequest.newContext({ baseURL });
  for (const url of ['/api/exams', '/api/progress/overview', '/api/mistakes', '/api/tutor', '/api/account', '/api/export/obsidian']) expect((await anon.get(url)).status(), url).toBe(401);
  await anon.dispose();
});

test('no secret keys are shipped to the browser', async ({ page }) => {
  const scripts: string[] = [];
  page.on('response', async (r) => { if (r.url().endsWith('.js') || r.request().resourceType() === 'script') scripts.push(await r.text().catch(() => '')); });
  await signUp(page, 'keys');
  for (const p of ['/', '/home', '/exams/new', '/tutor']) { await page.goto(p); await page.waitForLoadState('networkidle'); }
  const all = scripts.join('\n');
  expect(all.length).toBeGreaterThan(1000);
  expect(all).not.toMatch(/sk-ant-[A-Za-z0-9_-]{10,}/);
  expect(all).not.toContain('economiq_dev_pw');
  expect(all).not.toMatch(/process\.env\.ANTHROPIC_API_KEY/);
  expect(all).not.toMatch(/gsk_[A-Za-z0-9]{10,}/);
  expect(all).not.toMatch(/process\.env\.GROQ_API_KEY/);
});

test('session cookie is httpOnly and SameSite', async ({ page }) => {
  await signUp(page, 'cookie');
  const c = (await page.context().cookies()).find((x) => /session/i.test(x.name));
  expect(c, 'session cookie').toBeTruthy();
  expect(c!.httpOnly).toBe(true);
  expect(['Lax', 'Strict']).toContain(c!.sameSite);
});

test('security headers are sent', async ({ page }) => {
  const res = await page.goto('/');
  const h = res!.headers();
  expect(h['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(h['x-frame-options']).toBe('DENY');
  expect(h['x-content-type-options']).toBe('nosniff');
  expect(h['x-powered-by']).toBeUndefined();
});
