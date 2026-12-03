import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against a dev server in fixture mode (AI_FIXTURES=1, E2E_TEST=1), so no Claude API
 * key is used and every AI response is a clearly labelled TEST MODE sample. Requires DATABASE_URL.
 */
const PORT = Number(process.env.E2E_PORT ?? 3100);
const executablePath = process.env.PW_CHROMIUM ?? (require('fs').existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  globalTeardown: './tests/e2e/teardown.ts',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'off', launchOptions: executablePath ? { executablePath } : {} },
  projects: [
    { name: 'iphone', use: { ...devices['iPhone 15 Pro'], browserName: 'chromium' } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 120_000,
    env: { AI_FIXTURES: '1', E2E_TEST: '1' },
  },
});
