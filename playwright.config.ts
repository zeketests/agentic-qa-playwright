import { defineConfig, devices } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';

// Tests only need the storefront URL. Jira credentials in .env are used by src/jira.ts, not by tests,
// so .env is deliberately not loaded here.
const BASE_URL = process.env.BASE_URL ?? 'https://sauce-demo.myshopify.com/';

export default defineConfig({
  testDir: './tests', // each project narrows this to tests/api or tests/ui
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
          Projects: 'api (HTTP only), ui (Chromium), bdd (Gherkin, Chromium)',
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
    {
      // HTTP-only tests against the Shopify AJAX API: no browser. Capped at 2 workers because the
      // store rate-limits bursts of requests (HTTP 429).
      name: 'api',
      testDir: './tests/api',
      workers: 2,
      // Room for BaseClient to honor the store's Retry-After (60 s) on HTTP 429.
      timeout: 180_000,
      use: { extraHTTPHeaders: { Accept: 'application/json' } },
    },
    {
      name: 'ui',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // Gherkin scenarios: `npm run bdd:gen` compiles features/ into .features-gen/ (not committed).
      ...defineBddProject({
        name: 'bdd',
        features: 'features/**/*.feature',
        steps: ['steps/**/*.ts', 'fixtures/bdd.ts'], // bdd.ts exports the `test` that generated specs import
      }),
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
