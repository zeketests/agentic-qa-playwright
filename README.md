# agentic-qa-playwright

AI-assisted QA automation for the [Sauce Demo Shopify store](https://sauce-demo.myshopify.com/).
Jira work items describe the store's features and acceptance criteria. Playwright tests are generated
from those items, and results are written back to Jira.

## Stack

- [Playwright](https://playwright.dev/) + TypeScript for end-to-end tests
- [playwright-bdd](https://vitalets.github.io/playwright-bdd/) for Gherkin scenarios run by Playwright
- Jira Cloud REST API v3 (via `axios`) for reading and updating work items
- Playwright `request` + [Zod](https://zod.dev) for API testing with response contracts
- [Allure Report 3](https://allurereport.org/) for test reporting
- GitHub Actions for CI, GitHub Pages for published reports

## Project structure

```
.
├── pages/                             # Page Object Model (@pages)
│   ├── BasePage.ts                    #   shared layout (header, side menu, footer) + goto(path?)
│   ├── HomePage.ts, CatalogPage.ts, ProductPage.ts
│   └── components/                    #   reusable UI: Header, SideMenu, Footer, ProductGrid
├── api/                               # API clients (@api): ProductsClient, CartClient, SearchClient
│   └── schemas/                       #   Zod response contracts
├── fixtures/                          # ui.ts (page objects) + api.ts (clients), merged in index.ts (@fixtures); bdd.ts (Given/When/Then)
├── features/                          # Gherkin scenarios by area: Playwright project "bdd"
├── steps/                             # Step definitions and Allure hooks for the scenarios
├── test-data/                         # Static test data: links, products, prices (@test-data/*)
├── utils/                             # Non-page helpers, e.g. link collection (@utils/*)
├── tests/
│   ├── ui/                            # Browser specs by area: Playwright project "ui" (account/registration.spec.ts)
│   └── api/                           # HTTP specs, no browser: Playwright project "api"
├── playwright.config.ts               # Projects api (tests/api), ui (tests/ui) and bdd (features/), reporters, baseURL
├── allurerc.mjs                       # Allure report config (name, history, grouping)
├── src/jira.ts                        # Jira REST API v3 client
├── scripts/
│   ├── jira.ts                        # Jira CLI: npm run jira -- <list|todo|show|move|append|done-note|create>
│   └── trace-links.mjs                # CI: trace viewer links for failed tests in the run summary
├── .github/
│   ├── workflows/                     # ci.yml, nightly.yml, manual.yml → shared test-suite.yml
│   └── dependabot.yml                 # Weekly dependency update PRs
├── .claude/skills/                    # Claude Code skills: automate-jira-item, create-jira-items, add-page-object, add-api-client, debug-test-failure
├── CLAUDE.md                          # Project context and standards for Claude Code
└── .env                               # Local credentials (not committed)
```

## Setup

Requires Node.js 22.18+ (`.nvmrc` pins the version used in CI: `nvm use`).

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
npm test             # run all tests headless (api + ui + bdd)
npm run test:bdd     # generate and run the Gherkin scenarios
npx playwright test --project=api   # API tests only: fast, no browser
npx playwright test --project=ui    # UI tests only
npx playwright test --grep @KAN-4                      # one Jira item
BASE_URL=https://other-env.example.com npm test        # another environment
npx playwright test --headed
npm run report       # open the last Playwright HTML report
npm run allure       # generate the Allure report from allure-results/ and open it
```

## Writing tests

Specs import `test` and `expect` from `@fixtures` (an alias for `fixtures`), not from `@playwright/test`, and receive page objects as fixtures:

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
- Helpers that are not user actions go in `utils/`.
- Import with the path aliases `@pages`, `@fixtures`, `@test-data/*`, `@utils/*` (defined in `tsconfig.json`).
- One `test.step()` per step from the Jira item; every acceptance criterion maps to an `expect()`.
- Tag tests with the Jira key (`{ tag: '@KAN-4' }`) and run one item with `npx playwright test --grep @KAN-4`.
- Tag the few fast, critical checks of each area with `@smoke` at test level: `test('...', { tag: '@smoke' }, async (...) => {})`. Run them with `npx playwright test --grep @smoke`.
- Set Allure labels in a `beforeEach` with `allure-js-commons`: `epic` (Sauce Demo storefront), `feature` (area, e.g. Navigation, Cart), `story` (`<KEY> · <summary>`) and `severity` (from the Jira priority). The Allure report groups tests by epic → feature → story.
- Test data goes in `test-data/`, never inline credentials.

## Gherkin scenarios

Scenarios live in `features/<area>/*.feature` and their step definitions in `steps/<area>/*.steps.ts`. `bddgen` compiles
them to Playwright tests in `.features-gen/` (not committed), which run in the `bdd` project with the same page objects,
traces and reports as plain specs:

```gherkin
Scenario: searching for "jacket"
  Given I am on the search page
  When I search for "jacket"
  Then I see the results summary for "jacket"
```

`npm test` and `npm run test:bdd` generate first. Before calling `npx playwright test` directly, run `npm run bdd:gen`
after any change in `features/` or `steps/`. Plain specs remain the default; when to use Gherkin is in `CLAUDE.md`.

## API tests

API tests call the store's public Shopify AJAX API (`/products.json`, `/products/<handle>.js`, `/cart/*.js`,
`/search/suggest.json`) without a browser. They live in `tests/api/` and run in the `api` Playwright project:

```ts
projects: [
  { name: 'api', testDir: './tests/api', workers: 2, use: { extraHTTPHeaders: { Accept: 'application/json' } } },
  { name: 'ui',  testDir: './tests/ui',  use: { ...devices['Desktop Chrome'] } },
],
```

The client layer mirrors the Page Object Model: specs call clients from fixtures, and clients return an `ApiResult`
whose `body()` is validated against a Zod schema, so a contract change fails with a precise error:

```ts
test('adds a product to the cart', async ({ productsApi, cartApi }) => {
  const variant = (await (await productsApi.byHandle('noir-jacket')).body()).variants[0];
  const add = await cartApi.add(variant.id, 2);
  await expect(add.response).toBeOK();
  const cart = await (await cartApi.getCart()).body();
  expect(cart.total_price).toBe(variant.price * 2); // pence
});
```

Each test has its own `request` context, so its own cookies and its own cart. In Allure, API tests are grouped under
the **Sauce Demo API** epic.

> **API tests run locally only, not in CI.** The store sits behind Cloudflare bot protection, which blocks non-browser
> HTTP traffic from cloud runners (HTTP 429 with `Retry-After: 60`, persisting through retries) while browsers keep
> working. All workflows therefore run the `ui` and `bdd` projects only. Run API tests with `npx playwright test --project=api`
> before pushing. The `api` project is capped at 2 workers, `BaseClient` spaces requests and retries 429 honoring
> `Retry-After`, recording each retry as a `rate-limited` annotation. To run API tests in CI, point them at an API that
> allows automated traffic (a Shopify development store you control, or a practice API).

## Jira client (`src/jira.ts`)

| Function | Description |
|---|---|
| `getTodoTasks(projectKey)` | Issues in the project's "To Do" status category (matched by status category, independent of the status name); returns summary, description, labels, status |
| `getTaskDescription(issueKey)` | Issue description converted from ADF to plain text |
| `moveTask(issueKey, transitionName)` | Applies the transition matching the name (or target status name) |
| `updateDescription(issueKey, appendText)` | Appends paragraphs to the description without overwriting existing content; URLs become clickable links |

All calls use basic auth (`email:token`), and log each request. Read calls (`getTodoTasks`, `getTaskDescription`, `listIssues`) throw on error, so the CLI exits non-zero instead of printing an empty result; write calls (`moveTask`, `updateDescription`, `createIssue`) return `false`.

## QA workflow (Claude Code)

The workflow is packaged as Claude Code skills in `.claude/skills/`:

| Command | What it does |
|---|---|
| `/automate-jira-item KAN-5` | Pick up the item, write page objects + spec, verify, open a pull request, wait for its CI check, add the Jira note with GitHub links, move to In Review (Done once merged) |
| `/create-jira-items cart` | Explore an area of the store and create Jira stories with testable acceptance criteria |
| `/add-page-object CartPage` | Add a page object or component with verified locators and register its fixture |
| `/add-api-client OrdersClient` | Add an API client and Zod schema verified against the live endpoint, and register its fixture |
| `/debug-test-failure <run>` | Find and fix the root cause of a failing or flaky test, locally or in CI |

Tests never place real orders: they stop at the checkout page. Standards and guardrails are in `CLAUDE.md`.

### Example: picking up a Jira item in T3 Code

The prompt below starts a new item with a review checkpoint: the agent prepares the branch and proposes the test
design, then waits for approval before writing any code.

```text
/automate-jira-item KAN-X

Before writing any code: read the item, move it to In Progress, and create
feature/kan-X-<short-description> from an up-to-date main. Then propose the
test scenarios (happy path, negative, edge) mapped to each acceptance
criterion, and stop for my approval before automating.
```

Without the skill, the same flow can be requested in plain language:

```text
Pick up Jira item KAN-X. Read it and move it to In Progress. Pull main and
create feature/kan-X-<short-description> from it, following the existing
branch naming. Propose test scenarios mapped to each acceptance criterion
(happy path, negative, edge) and wait for my approval before writing tests.
```

Once the scenarios are approved, the agent implements the page objects and spec, verifies them, opens the pull
request and moves the item to In Review. The prompt does not need to protect `main`: commits and pushes to it are
blocked by the deny rules in `.claude/settings.json`, the `guard-git.sh` hook and GitHub branch protection.

## CI

Three GitHub Actions workflows share one reusable job definition (`test-suite.yml`). They run the **UI** and **BDD**
projects only. API tests run locally (see [API tests](#api-tests)).

| Workflow | File | Trigger | Runs | Reports |
|---|---|---|---|---|
| **CI** (PR check) | `ci.yml` | Every pull request into `main`/`master` | Full UI suite | Downloadable artifact |
| **CI** | `ci.yml` | Every push to `main`/`master` | Full UI suite | Published to GitHub Pages |
| **Nightly regression** | `nightly.yml` | Daily at 05:00 UTC (02:00 UTC-3), or *Run workflow* | Full UI suite on `main` | Published to GitHub Pages |
| **Manual run** | `manual.yml` | *Run workflow*, any branch | Filtered subset (`grep`) | Downloadable artifact |

Failures are annotated in each run via the `github` reporter, and the run summary lists the inputs, report links and
failed tests' traces. GitHub emails you when a scheduled (nightly) run fails.

Hardening: workflows get least-privilege permissions per job, actions are pinned to full commit SHAs, checkout
doesn't persist the token, every job has a timeout, and Node is pinned by `.nvmrc`. Dependabot
(`.github/dependabot.yml`) opens weekly grouped update PRs for actions and npm packages, each tested by the PR check.
GitHub disables scheduled workflows after 60 days without repository activity. If that happens, re-enable
*Nightly regression* in the Actions tab. Tests don't need Jira credentials, so no
repository secrets are required.

### Published reports

The latest CI or nightly run is published to GitHub Pages, even when tests fail:

| Report | URL |
|---|---|
| Allure (main report: trends, history, flaky detection, steps, attachments) | https://zeketests.github.io/agentic-qa-playwright/ |
| Playwright HTML report (traces) | https://zeketests.github.io/agentic-qa-playwright/playwright/ |

Allure keeps up to 30 runs of history: published runs download the previous `history/history.jsonl` from the site
before generating the new report. Each deployment replaces the previous site. Every run, including manual ones, also
uploads its reports as a `test-reports-<run>` artifact (kept 30 days).

### Manual runs (any branch, any subset)

Start **Actions → Manual run → Run workflow**, or use the CLI:

```bash
gh workflow run manual.yml --ref feature/my-branch -f grep=@smoke
gh workflow run manual.yml --ref main -f grep="@KAN-4" -f repeat_each=5
gh workflow run manual.yml --ref main -f grep="" -f grep_invert=@slow
```

| Input | Default | Meaning |
|---|---|---|
| `grep` | `@smoke` | Run only tests whose tags or title match this regex (`@smoke`, `@KAN-4`, `@smoke\|@cart`). Empty = all tests |
| `grep_invert` | (empty) | Skip tests matching this regex |
| `repeat_each` | `1` | Run each test 1, 3, 5 or 10 times to check for flakiness |

A filter that matches no tests fails the run, so a typo can't pass unnoticed. Manual runs are not published to GitHub
Pages, which always shows the full suite from `main`.

### Debugging failures with traces

Tests record a trace and a video and keep them only when a test fails (`retain-on-failure`). Each failed attempt,
retries included, gets its own `trace.zip` with every action, DOM snapshots, network calls, console output and the
failure screenshot. To open one:

- **From the run summary** (CI and nightly): the "Traces of failed tests" section has an *open in trace viewer* link
  per failed attempt, which loads the trace from GitHub Pages into https://trace.playwright.dev.
- **From a manual run:** download the artifact; the summary lists each trace's path inside it.
- **From the Playwright report:** open the failed test and click its trace.
- **From Allure:** the failed test has `trace.zip` and the video attached.
- **Locally:** `npx playwright show-trace test-results/<test>/trace.zip`.
