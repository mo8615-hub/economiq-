import { test, expect } from '@playwright/test';
import { signUp, noHorizontalOverflow } from './helpers';

test('tutor streams a reply, keeps history and can delete it', async ({ page }) => {
  await signUp(page, 'tutor');
  await page.goto('/tutor?topic=1.2.3');
  await expect(page.getByText('1.2.3').first()).toBeVisible();
  const box = page.getByRole('textbox', { name: 'Ask the tutor' });
  await box.fill('What is price elasticity of demand?');
  await box.press('Enter');
  await expect(page.getByText(/sample tutor reply/)).toBeVisible({ timeout: 20_000 });
  await noHorizontalOverflow(page);
  const list = await (await page.request.get('/api/tutor')).json();
  expect(list.conversations).toHaveLength(1);
  const origin = new URL(page.url()).origin;
  const del = await page.request.delete(`/api/tutor?c=${list.conversations[0].id}`, { headers: { Origin: origin } });
  expect(del.status()).toBe(200);
  expect((await (await page.request.get('/api/tutor')).json()).conversations).toHaveLength(0);
});
