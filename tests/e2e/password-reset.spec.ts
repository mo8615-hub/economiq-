import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import postgres from 'postgres';
import { PASSWORD, signUp, noHorizontalOverflow, resetSignupLimit } from './helpers';

// Matches TEST_OUTBOX in src/lib/email/send.ts (dev server in E2E_TEST mode writes emails here).
const OUTBOX = join(tmpdir(), 'economiq-e2e-outbox.jsonl');
const latestLinkFor = (email: string) => {
  if (!existsSync(OUTBOX)) return null;
  const mail = readFileSync(OUTBOX, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((m) => m.to === email).pop();
  return mail ? (mail.text.match(/https?:\/\/\S+reset-password#token=[\w-]+/)?.[0] ?? null) : null;
};

test('forgot password → email link → new password → signed in', async ({ page, browser, baseURL }) => {
  const { email } = await signUp(page, 'reset', 'Riley');
  await page.context().clearCookies();
  await resetSignupLimit();

  await page.goto('/login');
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await expect(page).toHaveURL(/\/forgot-password$/);
  await noHorizontalOverflow(page);
  await page.getByLabel('Email').fill(email);
  await page.getByRole('button', { name: 'Send reset link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeVisible();

  await expect.poll(() => latestLinkFor(email), { timeout: 10_000 }).not.toBeNull();
  const link = latestLinkFor(email)!;
  await page.goto(link.replace(/^https?:\/\/[^/]+/, baseURL!));
  await expect(page.getByRole('heading', { name: 'Choose a new password' })).toBeVisible();
  await expect.poll(() => page.url()).not.toContain('token='); // removed from the address bar once read
  await noHorizontalOverflow(page);

  await page.getByLabel('New password', { exact: true }).fill('fresh-password-42');
  await page.getByLabel('Confirm new password').fill('different-42x');
  await page.getByRole('button', { name: 'Set new password' }).click();
  await expect(page.getByText('don’t match')).toBeVisible();
  await page.getByLabel('Confirm new password').fill('fresh-password-42');
  await page.getByRole('button', { name: 'Set new password' }).click();
  await expect(page).toHaveURL(/\/home/, { timeout: 20_000 });

  // The same link can't be used again, and the old password no longer works.
  const other = await browser.newContext({ baseURL });
  const p2 = await other.newPage();
  await p2.goto(link.replace(/^https?:\/\/[^/]+/, baseURL!));
  await p2.getByLabel('New password', { exact: true }).fill('another-password-7');
  await p2.getByLabel('Confirm new password').fill('another-password-7');
  await p2.getByRole('button', { name: 'Set new password' }).click();
  await expect(p2.getByText(/invalid, has already been used or has expired/)).toBeVisible();
  await expect(p2.getByRole('link', { name: 'Request a new link' })).toBeVisible();
  const origin = new URL(baseURL!).origin;
  expect((await p2.request.post('/api/auth/login', { headers: { Origin: origin }, data: { email, password: PASSWORD } })).status()).toBe(401);
  expect((await p2.request.post('/api/auth/login', { headers: { Origin: origin }, data: { email, password: 'fresh-password-42' } })).status()).toBe(200);
  await other.close();
});

test('a reset page opened without a token explains what to do', async ({ page }) => {
  await page.goto('/reset-password');
  await expect(page.getByText("This link isn't complete")).toBeVisible();
  await expect(page.getByRole('link', { name: 'Request a new link' })).toHaveAttribute('href', '/forgot-password');
});

test('demo accounts are never sent a reset link', async ({ page }) => {
  const { email, origin } = await signUp(page, 'demo-reset');
  const sql = postgres(process.env.DATABASE_URL ?? 'postgres://economiq:economiq_dev_pw@localhost:5432/economiq', { max: 1 });
  await sql`update users set is_demo = true where email = ${email}`;
  await sql.end();
  await resetSignupLimit();
  const res = await page.request.post('/api/auth/forgot', { headers: { Origin: origin }, data: { email } });
  expect(res.status()).toBe(200); // same answer as everyone else
  await page.waitForTimeout(1500);
  expect(latestLinkFor(email)).toBeNull();
});
