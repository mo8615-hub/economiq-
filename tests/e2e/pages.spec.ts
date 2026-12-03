import { test, expect } from '@playwright/test';
import { signUp, noHorizontalOverflow } from './helpers';

const PUBLIC = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/privacy', '/terms'];
const APP = ['/home', '/revision', '/revision/1-2-3', '/revision/flashcards', '/revision/diagrams', '/revision/diagrams/supply-demand', '/exams', '/exams/new', '/progress', '/progress/mistakes', '/tutor', '/profile'];

test('public and signed-in pages render without errors or sideways scrolling', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`));
  page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) errors.push(`CSP ${page.url()}: ${m.text()}`); });
  for (const path of PUBLIC) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await page.waitForLoadState('networkidle');
    await noHorizontalOverflow(page);
  }
  await signUp(page, 'pages');
  for (const path of APP) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 }).first(), path).toBeVisible();
    await noHorizontalOverflow(page);
  }
  expect(errors).toEqual([]);
});

test('every generated paper carries the not-official disclaimer', async ({ page }) => {
  await signUp(page, 'discl');
  await page.goto('/exams/new');
  await page.getByRole('button', { name: /Generate paper/ }).click();
  await expect(page).toHaveURL(/\/exams\/[0-9a-f-]{36}$/, { timeout: 20_000 });
  await expect(page.getByText(/ORIGINAL AI-GENERATED PRACTICE PAPER/).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/NOT AN OFFICIAL PEARSON EXAMINATION/).first()).toBeVisible();
});
