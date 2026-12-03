import { test, expect } from '@playwright/test';
import { signUp, json, noHorizontalOverflow } from './helpers';

test('generate → sit → submit → mark → feedback → mistake bank', async ({ page }) => {
  const { origin } = await signUp(page, 'flow');
  await page.goto('/exams/new');
  await page.getByRole('button', { name: /Generate paper/ }).click();
  await expect(page).toHaveURL(/\/exams\/[0-9a-f-]{36}$/, { timeout: 20_000 });
  await page.getByRole('button', { name: /Start untimed|Start timed/ }).first().click({ timeout: 40_000 });
  await expect(page).toHaveURL(/\/exams\/attempt\/[0-9a-f-]{36}$/, { timeout: 20_000 });
  const attemptId = page.url().split('/').pop()!;

  // Answer the first question (multiple choice) through the UI.
  await page.getByRole('radio').first().click();
  // Answer a written question.
  await page.getByRole('button', { name: 'Next question' }).click();
  const box = page.locator('textarea').first();
  await box.fill('Price elasticity of demand measures the responsiveness of quantity demanded to a change in price.');
  await expect.poll(async () => (await json(await page.request.get(`/api/attempts/${attemptId}`))).answers.length, { timeout: 15_000 }).toBeGreaterThanOrEqual(2);

  // Autosaved answers survive a reload.
  await page.reload();
  await page.getByRole('button', { name: 'Next question' }).click();
  await expect(page.locator('textarea').first()).toHaveValue(/responsiveness/);
  await noHorizontalOverflow(page);

  await page.getByRole('button', { name: 'Submit paper' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Submit' }).click();
  await expect(page).toHaveURL(/\/results$/, { timeout: 20_000 });
  await page.getByRole('button', { name: /Mark my paper/ }).click();
  await expect(page.getByText('Question by question')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText(/test mode/i).first()).toBeVisible();
  await noHorizontalOverflow(page);

  // Answers are locked after submission.
  const { questions } = await json(await page.request.get(`/api/attempts/${attemptId}`));
  const locked = await page.request.put(`/api/attempts/${attemptId}/answers`, { headers: { Origin: origin }, data: { questionId: questions[1].id, text: 'late edit' } });
  expect(locked.status()).toBe(409);

  await page.goto('/progress/mistakes');
  await expect(page.getByRole('button', { name: 'Mark fixed' }).first()).toBeVisible();
  await page.goto('/home');
  await expect(page.getByText('Papers marked')).toBeVisible();
});
