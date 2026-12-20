# demo-qa-ai

AI-assisted QA automation for the [Sauce Demo Shopify store](https://sauce-demo.myshopify.com/).
Jira work items describe the store's features and acceptance criteria. Playwright tests are generated
from those items, and results are written back to Jira.

## Stack

- [Playwright](https://playwright.dev/) + TypeScript for end-to-end tests
- Jira Cloud REST API v3 (via `axios`) for reading and updating work items
- [Allure Report 3](https://allurereport.org/) for test reporting
- GitHub Actions for CI, GitHub Pages for published reports

## Project structure

```
.
├── .github/workflows/playwright.yml   # CI: runs tests on push to main/master, publishes reports
├── allurerc.mjs                       # Allure report config (name, history, grouping)
├── scripts/trace-links.mjs            # CI: trace viewer links for failed tests in the run summary
├── src/jira.ts                        # Jira REST API v3 client
├── tests/
│   ├── pages/                         # Page Object Model (@pages)
│   │   ├── BasePage.ts                #   shared layout (header, side menu, footer) + goto(path?)
│   │   ├── HomePage.ts, CatalogPage.ts, ProductPage.ts
│   │   └── components/                #   Header, SideMenu, Footer, ProductGrid
│   ├── fixtures/index.ts              # test.extend(): page objects injected as fixtures (@fixtures)
│   ├── data/                          # Static test data: links, products, prices (@data/*)
│   ├── utils/                         # Non-page helpers, e.g. link collection (@utils/*)
│   └── specs/                         # Specs, one per Jira item (kan_4.spec.ts)
├── playwright.config.ts               # Playwright config (baseURL, Chromium project, HTML reporter)
├── CLAUDE.md                          # Project context and standards for Claude Code
├── .claude/skills/                    # Claude Code skills: automate-jira-item, create-jira-items, add-page-object, debug-test-failure
├── scripts/jira.ts                    # Jira CLI: npm run jira -- <list|todo|show|move|append|done-note|create>
└── .env                               # Local credentials (not committed)
```

## Setup

Requires Node.js 18+.

```bash
npm install
npx playwright install chromium
```

Create a `.env` file in the project root:

```dotenv
JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=you@example.com
JIRA_API_TOKEN=your-api-token        # https://id.atlassian.com/manage-profile/security/api-tokens
JIRA_PROJECT_KEY=KAN
```

`.env` is git-ignored. Never commit credentials.

## Running tests

```bash
npm test             # run all tests headless
npx playwright test --grep @KAN-4                      # one Jira item
BASE_URL=https://other-env.example.com npm test        # another environment
npx playwright test --headed
npm run report       # open the last Playwright HTML report
npm run allure       # generate the Allure report from allure-results/ and open it
```

## Writing tests

Specs import `test` and `expect` from `@fixtures` (an alias for `tests/fixtures`), not from `@playwright/test`, and receive page objects as fixtures:

```ts
import { expect, test } from '@fixtures';

test('logo returns home', async ({ catalogPage, page }) => {
  await catalogPage.goto();
  await catalogPage.header.goHome();
  await expect(page).toHaveURL(/\/$/);
});
```

Conventions:

- Locators live in page objects/components only, using role-based selectors (`getByRole`, `getByLabel`, `getByText`). No XPath. Fall back to a stable id only when an element has no role, label or text (e.g. the mini-cart drawer `#drawer`), with a comment saying why.
- Specs hold assertions; page objects expose locators and user actions, not assertions. Specs never build locators themselves.
- UI that appears on several pages is a component (`Header`, `ProductGrid`, ...), composed into pages rather than duplicated.
- Page objects are stateless: pass parameters to actions (`productPage.open('grey-jacket')`) instead of storing them.
- Helpers that are not user actions go in `tests/utils/`.
- Import with the path aliases `@pages`, `@fixtures`, `@data/*`, `@utils/*` (defined in `tsconfig.json`).
- One `test.step()` per step from the Jira item; every acceptance criterion maps to an `expect()`.
- Tag tests with the Jira key (`{ tag: '@KAN-4' }`) and run one item with `npx playwright test --grep @KAN-4`.
- Tag the few fast, critical checks of each area with `@smoke` at test level: `test('...', { tag: '@smoke' }, async (...) => {})`. Run them with `npx playwright test --grep @smoke`.
- Set Allure labels in a `beforeEach` with `allure-js-commons`: `epic` (Sauce Demo storefront), `feature` (area, e.g. Navigation, Cart), `story` (`<KEY> · <summary>`) and `severity` (from the Jira priority). The Allure report groups tests by epic → feature → story.
- Test data goes in `tests/data/`, never inline credentials.

## Jira client (`src/jira.ts`)

| Function | Description |
|---|---|
| `getTodoTasks(projectKey)` | Issues in the project's "To Do" status category (any language, e.g. "Por hacer"); returns summary, description, labels, status |
| `getTaskDescription(issueKey)` | Issue description converted from ADF to plain text |
| `moveTask(issueKey, transitionName)` | Applies the transition matching the name (or target status name) |
| `updateDescription(issueKey, appendText)` | Appends paragraphs to the description without overwriting existing content; URLs become clickable links |

All calls use basic auth (`email:token`), log each request and handle errors without throwing.

## QA workflow (Claude Code)

The workflow is packaged as Claude Code skills in `.claude/skills/`:

| Command | What it does |
|---|---|
| `/automate-jira-item KAN-5` | Pick up the item, write page objects + spec, verify, push a branch, add the Jira note with GitHub links, move to Done |
| `/create-jira-items cart` | Explore an area of the store and create Jira stories with testable acceptance criteria |
| `/add-page-object CartPage` | Add a page object or component with verified locators and register its fixture |
| `/debug-test-failure <run>` | Find and fix the root cause of a failing or flaky test, locally or in CI |

Tests never place real orders: they stop at the checkout page. Standards and guardrails are in `CLAUDE.md`.

## CI

`.github/workflows/playwright.yml` runs the Playwright suite on every push to `main` or `master`
(it can also be started manually from the Actions tab). Failures are annotated in the run via the `github` reporter.

Reports of the latest run on `main` are published to GitHub Pages, even when tests fail:

| Report | URL |
|---|---|
| Allure (main report: trends, history, flaky detection, steps, attachments) | https://zeketests.github.io/demo-qa-ai/ |
| Playwright HTML report (traces) | https://zeketests.github.io/demo-qa-ai/playwright/ |

The links also appear in each run's summary and as notice annotations.

### Manual runs (any branch, any subset)

The **Manual Tests** workflow (`.github/workflows/manual-tests.yml`) runs a chosen subset of tests on any branch.
Start it from **Actions → Manual Tests → Run workflow** or from the CLI:

```bash
gh workflow run manual-tests.yml --ref feature/my-branch -f grep=@smoke
gh workflow run manual-tests.yml --ref main -f grep="@KAN-4" -f repeat_each=5
gh workflow run manual-tests.yml --ref main -f grep="" -f grep_invert=@slow
```

| Input | Default | Meaning |
|---|---|---|
| `grep` | `@smoke` | Run only tests whose tags or title match this regex (`@smoke`, `@KAN-4`, `@smoke\|@cart`). Empty = all tests |
| `grep_invert` | (empty) | Skip tests matching this regex |
| `repeat_each` | `1` | Run each test 1, 3, 5 or 10 times to check for flakiness |

A filter that matches no tests fails the run, so a typo can't pass unnoticed. Manual runs don't publish to GitHub Pages:
that site always shows the full suite from `main`. Their Allure and Playwright reports are a downloadable artifact,
linked in the run summary together with the failed tests' traces.

### Debugging failures with traces

Tests record a trace and a video and keep them only when a test fails (`retain-on-failure`). Each failed attempt,
retries included, gets its own `trace.zip` with every action, DOM snapshots, network calls, console output and the
failure screenshot. To open one:

- **From the run summary:** the "Traces of failed tests" section has an *open in trace viewer* link per failed attempt,
  which loads the trace from GitHub Pages into https://trace.playwright.dev.
- **From the Playwright report:** open the failed test and click its trace.
- **From Allure:** the failed test has `trace.zip` and the video attached; download the trace and drop it on
  https://trace.playwright.dev.
- **Locally:** `npx playwright show-trace test-results/<test>/trace.zip`. Allure keeps up to 30 runs of history:
CI downloads the previous `history/history.jsonl` from the published site before generating the new report.
Each deployment replaces the previous site; older reports stay downloadable as the `test-reports` artifact (kept 30 days). Tests don't need Jira credentials, so no repository secrets are required.
