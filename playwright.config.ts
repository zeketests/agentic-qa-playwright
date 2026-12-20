import { defineConfig, devices } from '@playwright/test';

// Tests only need the storefront URL. Jira credentials in .env are used by src/jira.ts, not by tests,
// so .env is deliberately not loaded here.
const BASE_URL = process.env.BASE_URL ?? 'https://sauce-demo.myshopify.com/';

export default defineConfig({
  testDir: './tests/specs',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ...(process.env.CI
      ? ([['github'], ['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results.json' }]] as const)
      : ([['list'], ['html', { open: 'on-failure' }]] as const)),
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        suiteTitle: true,
        environmentInfo: {
          'Base URL': BASE_URL,
          Browser: 'Chromium',
          'Node.js': process.version,
          OS: `${process.platform} ${process.arch}`,
          Run: process.env.GITHUB_RUN_ID
            ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
            : 'local',
        },
      },
    ],
  ],
  use: {
    baseURL: BASE_URL,
    // Record every test, keep artifacts only for failures: each failed attempt gets its own trace.zip
    // (open it in the Playwright report or at https://trace.playwright.dev) and a video.
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
