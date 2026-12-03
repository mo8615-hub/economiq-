import { test, expect } from '@playwright/test';
import { signUp } from './helpers';

test('flashcards: rating is locked until the card is flipped; rating advances; switching theme loads that theme', async ({ page }) => {
  await signUp(page, 'cards');
  await page.goto('/revision/flashcards');
  const progress = page.getByRole('progressbar', { name: 'Session progress' });
  await expect(progress).toBeVisible();
  const rate = page.getByRole('group', { name: 'How well did you know it?' });
  await expect(rate.getByRole('button', { name: /Good/ })).toBeDisabled();

  const firstCode = (await page.locator('.font-mono').filter({ hasText: /^\d\.\d\.\d+$/ }).first().textContent())!;
  await page.keyboard.press('Space');
  await expect(page.locator('#card-hint')).toContainText('Showing the answer');
  await rate.getByRole('button', { name: /Good/ }).click();
  await expect(progress).not.toHaveAttribute('aria-valuenow', '0');
  await expect(page.locator('#card-hint')).toContainText('Activate to reveal');
  expect(firstCode).toMatch(/^1\./); // "All topics" starts in specification order

  // Digit shortcuts work even while the card button has focus (clicking the card focuses it).
  const before = await progress.getAttribute('aria-valuenow');
  const cardBtn = page.locator('button[aria-describedby="card-hint"]');
  await expect(cardBtn).toHaveCount(1); // previous card has finished animating out
  await cardBtn.click();
  await expect(page.locator('#card-hint')).toContainText('Showing the answer');
  await page.keyboard.press('3');
  await expect(progress).not.toHaveAttribute('aria-valuenow', before!);

  await page.getByRole('button', { name: 'Theme 3' }).click();
  await expect(page.getByRole('button', { name: 'Theme 3' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.font-mono').filter({ hasText: /^\d\.\d\.\d+$/ }).first()).toHaveText(/^3\./);
  await expect(progress).toHaveAttribute('aria-valuenow', '0'); // a new session, not the old position
});

test('the explanation level chosen on a topic is remembered on this device', async ({ page }) => {
  await signUp(page, 'level');
  await page.goto('/revision/1-2-3');
  const depth = page.getByRole('radiogroup', { name: 'Explanation depth' });
  await expect(depth.getByRole('radio', { name: 'A level' })).toHaveAttribute('aria-checked', 'true');
  await depth.getByRole('radio', { name: /Advanced/ }).click();
  await expect(depth.getByRole('radio', { name: /Advanced/ })).toHaveAttribute('aria-checked', 'true');
  await page.goto('/revision/2-1-1');
  await expect(page.getByRole('radiogroup', { name: 'Explanation depth' }).getByRole('radio', { name: /Advanced/ })).toHaveAttribute('aria-checked', 'true');
});
