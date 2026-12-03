import { test, expect } from '@playwright/test';
import { PASSWORD, uniqueEmail, noHorizontalOverflow, resetSignupLimit } from './helpers';

test('signed-out visitors are sent to login', async ({ page }) => {
  await page.goto('/home');
  await expect(page).toHaveURL(/\/login/);
});

test('register, sign out and sign back in through the UI', async ({ page }) => {
  const email = uniqueEmail('auth');
  await resetSignupLimit();
  await page.goto('/register');
  await noHorizontalOverflow(page);
  await page.getByLabel('Display name').fill('Jordan');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page).toHaveURL(/\/home/, { timeout: 20_000 });
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Jordan');

  await page.request.post('/api/auth/logout', { headers: { Origin: new URL(page.url()).origin } });
  await page.goto('/home');
  await expect(page).toHaveURL(/\/login/);

  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill('wrong-password-1');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/home/, { timeout: 20_000 });
});
