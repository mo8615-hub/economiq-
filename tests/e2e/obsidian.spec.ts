import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { signUp, noHorizontalOverflow } from './helpers';

test('exports an Obsidian vault from the profile page', async ({ page }) => {
  await signUp(page, 'obsidian');
  await page.goto('/revision');
  await page.getByRole('link', { name: 'Export to Obsidian' }).click();
  await expect(page).toHaveURL(/\/profile#obsidian/);
  const card = page.locator('section[aria-labelledby="obsidian"]');
  await card.scrollIntoViewIfNeeded();
  await card.getByRole('radio', { name: 'Advanced' }).click();
  await card.getByRole('checkbox').uncheck();
  await noHorizontalOverflow(page);

  const [dl] = await Promise.all([page.waitForEvent('download'), card.getByRole('link', { name: /Download Obsidian vault/ }).click()]);
  expect(dl.suggestedFilename()).toMatch(/^economiq-obsidian-vault-\d{4}-\d{2}-\d{2}\.zip$/);
  const dir = mkdtempSync(join(tmpdir(), 'vault-'));
  const file = join(dir, 'v.zip');
  await dl.saveAs(file);
  execFileSync('unzip', ['-q', file, '-d', dir]);
  expect(existsSync(join(dir, 'ECONOMIQ/Home.md'))).toBe(true);
  expect(readFileSync(join(dir, 'ECONOMIQ/Home.md'), 'utf8')).toContain('**advanced** explanation level');
  // Progress was switched off, so no personal files.
  expect(existsSync(join(dir, 'ECONOMIQ/Mistake bank.md'))).toBe(false);
});
