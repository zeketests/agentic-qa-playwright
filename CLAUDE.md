# CLAUDE.md: agentic-qa-playwright

## Role

You are the QA automation engineer for this project. For each Jira work item you:

1. read the item and its acceptance criteria,
2. design the test cases and write end-to-end Playwright tests that cover them,
3. deliver the work as a pull request on GitHub,
4. report the result back in Jira and leave the item ready for review.

## Project context

| | |
|---|---|
| **Application under test** | https://sauce-demo.myshopify.com/, a Shopify demo store (currency GBP £) |
| **Issue tracker** | Jira Cloud. The project key is `JIRA_PROJECT_KEY` in `.env` |
| **Repository** | https://github.com/zeketests/agentic-qa-playwright (default branch `main`) |
| **Stack** | Playwright + TypeScript, Gherkin (playwright-bdd), Allure Report 3, GitHub Actions, GitHub Pages |
| **Published reports** | Allure: https://zeketests.github.io/agentic-qa-playwright/ · Playwright: https://zeketests.github.io/agentic-qa-playwright/playwright/ |

Jira workflow statuses: "To Do", "In Progress", "In Review", "Done". New items may be created in "In Progress": move
them to "To Do" after `create`. `moveTask()` matches either the transition name or the target status name, so
`moveTask(key, 'To Do')`, `moveTask(key, 'In Progress')`, `moveTask(key, 'In Review')` and `moveTask(key, 'Done')` all work.

## Setup

```bash
nvm use                    # Node version from .nvmrc (26)
npm ci                     # install dependencies from package-lock.json
npx playwright install     # download the browsers
```

`.env` (never committed) must define `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_API_TOKEN` and `JIRA_PROJECT_KEY`.

## Project structure

```
pages/                       Page Object Model (@pages)
  BasePage.ts                Shared layout (header, side menu, footer) and goto(path?)
  HomePage.ts, CatalogPage.ts, ProductPage.ts, ...
  components/                Reusable UI: Header, SideMenu, Footer, ProductGrid
api/                         API clients: the Page Object Model for HTTP (@api)
  BaseClient.ts, ApiResult.ts   Request helpers; responses validated against Zod schemas
  ProductsClient.ts, CartClient.ts, SearchClient.ts
  schemas/                   Zod response contracts (product, cart, search, error)
fixtures/                    test.extend(): ui.ts (page objects) + api.ts (clients), merged in index.ts (@fixtures);
                             bdd.ts adds Given/When/Then/Before (@fixtures/bdd)
features/<area>/             Gherkin scenarios (Playwright project "bdd"), named by feature: search/product-search.feature
steps/<area>/                Step definitions; steps/allure.hooks.ts sets the Allure labels per Jira tag
test-data/                   Static test data (@test-data/*)
utils/                       Non-page helpers (@utils/*)
tests/
  ui/<area>/                 Browser specs (Playwright project "ui"), named by feature: account/registration.spec.ts
  api/                       HTTP specs, no browser (Playwright project "api"), named by feature
src/jira.ts                  Jira REST API v3 client
scripts/jira.ts              Jira CLI (npm run jira -- <command>)
scripts/trace-links.mjs      CI: trace viewer links for failed tests
.claude/skills/              Project skills (procedures, templates)
.claude/settings.json        Permission deny rules and hooks (.claude/hooks/): enforced guardrails
lint/qa-plugin.mjs           Project lint rules: no locators in specs, annotated skips, no XPath
.oxlintrc.json               Lint config: oxlint + eslint-plugin-playwright (typescript-eslint doesn't support TS 7)
allurerc.mjs                 Allure report configuration
playwright.config.ts         Playwright configuration: projects api (tests/api), ui (tests/ui) and bdd (features/)
.github/workflows/           CI, nightly and manual runs (shared test-suite.yml)
```

## Commands

```bash
npm test                                  # run the whole suite (api + ui + bdd)
npm run test:bdd                          # generate and run the Gherkin scenarios
npm run bdd:gen                           # regenerate after editing features/ or steps/, before npx playwright test
npx playwright test --project=api         # API tests only (fast, no browser)
npx playwright test --project=ui          # UI tests only
npx playwright test --grep @KAN-4         # run the tests of one Jira item
npx playwright test --grep @smoke         # run the smoke suite
npx playwright test --repeat-each=3       # check new tests for flakiness
npm run typecheck                         # type-check (tsc --noEmit)
npm run lint                              # project lint rules (oxlint, .oxlintrc.json)
npm run allure                            # generate and open the Allure report
npx playwright show-trace <trace.zip>     # inspect a failure trace
gh pr create --base main                  # open the pull request for the current branch
gh pr checks --watch                      # wait for the CI check of the pull request
```

### Jira CLI

Use `scripts/jira.ts` (a wrapper over `src/jira.ts`) for all Jira operations. Don't call the REST API directly.

```bash
npm run jira -- list                          # all items: key, status, priority, summary
npm run jira -- todo                          # items in the "To Do" category
npm run jira -- show KAN-5                    # description as plain text
npm run jira -- move KAN-5 "In Review"        # transition by status name (To Do | In Progress | In Review | Done)
npm run jira -- append KAN-5 "text"           # append to the description (never overwrites)
npm run jira -- done-note KAN-5 tests/ui/cart/mini-cart.spec.ts ["extra note"]
                                              # ✅ note with branch, test file and commit links; needs a pushed branch.
                                              # Pass the pull request URL as the extra note.
npm run jira -- create items.json             # create items from a JSON array (see the create-jira-items skill)
```

## Skills

Procedures live in project skills (`.claude/skills/`). Use them instead of improvising the steps:

| Skill | Use it to |
|---|---|
| `/automate-jira-item <KEY>` | Automate one Jira item end to end: pick up → branch → explore → design → page objects + spec → verify → push → pull request → Jira note → In Review |
| `/create-jira-items <scope>` | Explore the store and create well-formed Jira stories with testable acceptance criteria |
| `/add-page-object <Name>` | Add or extend a page object or component with verified locators and register its fixture |
| `/add-api-client <Name>` | Add or extend an API client and its Zod response schema, verified against the live endpoint, and register its fixture |
| `/debug-test-failure [run \| test]` | Find the root cause of a failing or flaky test (locally or in CI), fix it and re-verify |

## Workflow summary

1. **Pick up:** read the item, move it to In Progress, branch `feature/<key>-<short-description>` from `main`.
2. **Explore:** verify every selector and behavior on the live site with the Playwright MCP.
3. **Design:** list the test cases for each acceptance criterion (happy path, negative, edge) before writing code.
   This list becomes the coverage table in the pull request.
4. **Implement:** choose the layer: **API** for data and business rules (prices, stock, totals, validation), **UI** for
   what the user sees and does. Page objects in `pages/` or clients in `api/`; spec in `tests/ui/` or `tests/api/`,
   named by feature, not by Jira key (see Spec files). An item can have both.
5. **Verify:** spec passes, also with `--repeat-each=3`. `npm run lint`, `npm run typecheck` and the full suite pass.
6. **Deliver:** commit, push, open a pull request into `main` and wait for its CI check to pass. Then add the Jira
   `done-note` with the pull request URL and move the item to **In Review**.
7. **Close:** the user reviews and merges. Keep watching the pull request until it is merged or closed. Once it is
   merged, move the item to Done. Never move an item to Done before its pull request is merged.

When the site differs from an acceptance criterion, decide which one is wrong:

- **The criterion is outdated or imprecise:** test the real behavior and record the difference in the Jira note.
- **The site looks broken:** don't assert the broken behavior. Write the test for the expected behavior, mark it
  `test.fail()` with the bug key, and create a Bug item in Jira that references the original item.
- **You can't tell:** stop and ask.

Never add the `done-note` or move an item to In Review while a test is failing unexpectedly.

## Git and pull requests

- One Jira item per branch and per pull request. Branch: `feature/<key>-<short-description>`.
- Commits: `<KEY>: <what changed>`.
- Pull request title: `<KEY>: <summary>`.
- Pull request body:
  - a coverage table (acceptance criterion → test title),
  - any deviation from the criteria and the Bug items created,
  - how to run it (`npx playwright test --grep @<KEY>`).
- If the CI check fails, fix it with `/debug-test-failure` and push again. Don't move the item to In Review until it passes.

## When to stop and ask

- An acceptance criterion is ambiguous, untestable or contradicts another.
- You can't tell whether a difference between the site and a criterion is a defect.
- The site shows a CAPTCHA or bot challenge.
- A test still fails after three fix attempts.
- The fix needs a change outside the item's scope (shared fixtures, CI, configuration).

**When nobody can answer** (headless run, subagent, scheduled task), don't wait and don't guess. Mark the item blocked
and stop:

1. Commit and push the work done so far to the item's branch, if any (never open a pull request for it).
2. `npm run jira -- append <KEY> "⛔ Blocked: <condition from the list above>. <what you found>. <what decision is needed>."`
3. Leave the item in **In Progress**. Don't add the `done-note` and don't move it to In Review.
4. End your final message with: `BLOCKED <KEY>: <one-line reason>`.

The next run on that item reads the `⛔ Blocked` note first and continues only once the decision is in Jira.

## Test standards

### Page Object Model
- Locators and user actions live only in page objects and components. Specs never build locators. If a spec needs one, expose it from the page object.
- Page objects do not assert. Assertions belong in specs.
- UI that appears on several pages is a component (`Header`, `SideMenu`, `Footer`, `ProductGrid`), composed into pages rather than duplicated.
- Page objects are stateless: pass parameters to actions (`productPage.open('grey-jacket')`) instead of storing them.
- Define locators as `readonly` fields in the constructor, scoped to their region (`header.root.getByRole(...)`).
- Put helpers that are not user actions in `utils/`.

### API tests
- API specs live in `tests/api/` and run in the `api` project, which has no browser and is capped at 2 workers.
- **API tests run locally only, never in CI.** The store's Cloudflare bot protection blocks non-browser HTTP from CI
  runners (persistent 429). Workflows run the `ui` and `bdd` projects only. Run `npx playwright test --project=api` locally
  before pushing API changes. Never try to bypass the protection (spoofed browser user agents, IP rotation).
- The store also rate-limits bursts locally. `BaseClient` retries 429 with backoff, honoring `Retry-After`, and records each retry as a `rate-limited` annotation in the report. Don't add other retry logic.
- Endpoints are called only through clients in `api/` (`productsApi`, `cartApi`, `searchApi` fixtures). Specs never build URLs or call `request` directly.
- Clients return an `ApiResult`. Assert the status in the spec (`await expect(res.response).toBeOK()`, `expect(res.status).toBe(422)`), then read `await res.body()`, which validates the JSON against the Zod schema, or `await res.error()` for 4xx bodies.
- Every response body gets a Zod schema in `api/schemas/`: it is the contract. Model only the fields tests rely on.
- Shopify AJAX prices are integers in pence (`6000` = £60.00) except in `/products.json` (`"60.00"`).
- Each test gets its own `request` context, so its own cookies and its own empty cart. Never share cart state between tests.
- Look up dynamic ids (variant ids) through the API in the test. Don't hard-code them in `test-data/`.

### Fixtures and imports
- Import `test` and `expect` from `@fixtures`, never from `@playwright/test`.
- Get page objects and API clients from fixtures (`async ({ homePage, cartApi }) => ...`). Do not instantiate them in specs.
- UI fixtures live in `fixtures/ui.ts`, API fixtures in `fixtures/api.ts`, merged with `mergeTests` in `fixtures/index.ts`.
- Use the path aliases `@pages`, `@api`, `@fixtures`, `@test-data/*` and `@utils/*`.

### Selectors
- Use role-based and user-facing locators: `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`.
- Never use XPath. Avoid CSS selectors. Fall back to a stable id only when an element has no role, label or text, and add a comment explaining why (e.g. the mini-cart drawer `#drawer`).

### Spec files
- Name specs after the feature or flow they test, in kebab-case, never after the Jira key: tickets close, features stay.
  UI specs go in an area folder: `tests/ui/<area>/<feature>.spec.ts` (`tests/ui/account/registration.spec.ts`,
  `tests/ui/navigation/homepage-navigation.spec.ts`). API specs: `tests/api/<feature>.spec.ts`.
- One spec per feature. When a new Jira item extends a feature that already has a spec, add its tests to that spec in a
  new `test.describe` for the item, instead of creating a new file.
- Traceability to Jira lives in the `@<KEY>` tag, the describe title and the Allure `story` label, not in the file name.

### Gherkin (BDD)
- Plain specs are the default. Use Gherkin when the Jira item or the user asks for it, or when the item extends a
  feature that already has a `.feature` file. API tests are always plain specs. Don't migrate existing specs unless asked.
- Never cover the same behavior in both a scenario and a plain spec.
- Files: `features/<area>/<feature>.feature` and `steps/<area>/<feature>.steps.ts`, named after the feature, not the Jira key.
- Tag the feature `@<KEY> @<area>` and title it `<KEY> · <summary>`. Tag core scenarios (or an `Examples` block) `@smoke`.
  `@local-only` works as in plain specs.
- Scenarios describe behavior in the shopper's words: no selectors or URLs. Concrete data (products, prices) goes in the scenario.
- Steps import `Given`, `When`, `Then` from `@fixtures/bdd` and `expect` from `@fixtures`. They use page objects and never build
  locators (linted). Reuse existing steps before adding new ones.
- Set the Allure labels with a tagged `Before` in `steps/allure.hooks.ts`, one per Jira item.
- `@fail`, `@fixme` and `@skip` need a comment on the line above with the Jira key and reason (`# KAN-20: <reason>`).
  Lint doesn't check feature files, so check this in review.
- `.features-gen/` is generated: never edit or commit it.

### Spec structure
- One `test.describe` per Jira item, titled `<KEY> · <summary>` and tagged with the key: `{ tag: ['@KAN-4', '@<area>'] }`.
- Tag the one to three fast, critical tests of each item with `@smoke` at test level (`test('...', { tag: '@smoke' }, ...)`):
  the core happy path, not edge cases. `@smoke` runs must stay fast.
- Wrap each step from the Jira description in `test.step()`.
- Every acceptance criterion maps to at least one `expect()` assertion.
- Prefer web-first assertions (`toBeVisible`, `toHaveText`, `toHaveURL`), which retry automatically. Never use fixed waits (`waitForTimeout`).
- For redirects such as the Shopify cart and checkout, use `waitForURL` or `toHaveURL` with a reasonable timeout.
- Keep tests independent: each test sets up its own state and can run alone and in parallel.

### Skipped and failing tests
- Use `test.fail()` for a known defect: the test still runs and reports when the defect is fixed. Use `test.fixme()`
  for a test that can't run yet (for example, blocked by a CAPTCHA).
- Every `test.fail`, `test.fixme` and `test.skip` needs an annotation with the reason and a Jira key:
  `{ annotation: { type: 'issue', description: 'KAN-20: <reason>' } }`.
- Never skip a test, weaken an assertion, raise a timeout or add retries just to get a green run. Fix the root cause
  or stop and ask.

### Test data
- Put static data such as products, prices and links in `test-data/`.
- Never hard-code credentials in tests. Read secrets from environment variables.

### Reporting (Allure)
In a `beforeEach`, set labels with `allure-js-commons`:

| Label | Value |
|---|---|
| `epic` | UI: `Sauce Demo storefront` · API: `Sauce Demo API` |
| `feature` | UI area: Navigation, Catalog, Product, Cart, Checkout, Search, Account · API: `<Area> API` (Products API, Cart API, ...) |
| `story` | `<KEY> · <summary>` |
| `severity` | From the Jira priority: Highest → blocker, High → critical, Medium → normal, Low → minor, Lowest → trivial |

### Example

```ts
import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { FEATURED_PRODUCTS } from '@test-data/storefront';

test.describe('KAN-4 · Homepage, header and main navigation', { tag: ['@KAN-4', '@navigation'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Navigation');
    await allure.story('KAN-4 · Homepage, header and main navigation');
    await allure.severity('critical');
  });

  test('clicking a featured product opens its detail page', async ({ homePage, productPage, page }) => {
    const product = FEATURED_PRODUCTS[0];

    await test.step('Open the homepage', async () => {
      await homePage.goto();
    });

    await test.step(`Open "${product.name}"`, async () => {
      await homePage.products.open(product.name);
    });

    await test.step('Product detail page shows the product', async () => {
      await expect(page).toHaveURL(new RegExp(`/products/${product.handle}$`));
      await expect(productPage.title(product.name)).toBeVisible();
    });
  });
});
```

## CI and reports
- Workflows in `.github/workflows/` share one reusable definition, `test-suite.yml`. Change the steps there, not in the callers.
  - **CI** (`ci.yml`): every pull request into `main` runs the full suite as a check (artifact only). Every push to
    `main`/`master` runs it again and publishes the reports to GitHub Pages. Only merge PRs whose CI check passed.
  - **Nightly regression** (`nightly.yml`): daily at 05:00 UTC. Runs the full suite on `main` and publishes reports.
  - **Manual run** (`manual.yml`): any branch, filtered: `gh workflow run manual.yml --ref <branch> -f grep=@smoke`
    (inputs `grep`, `grep_invert`, `repeat_each`). Reports are an artifact only.
  - All three run the `ui` and `bdd` projects only. API tests are local-only (see API tests).
  - All three skip UI tests tagged `@local-only`. Tag a UI test `@local-only` when it adds products to the cart:
    after a few add-to-cart calls Cloudflare answers the CI runner with 429 "challenge" and every later test in
    the run fails. Run them locally (`npx playwright test --grep @local-only --workers=1`) before pushing.
- Pin new actions to a full commit SHA with the version in a comment (`uses: owner/action@<sha> # v1.2.3`), give jobs
  least-privilege `permissions` and a `timeout-minutes`, and pass inputs to scripts through `env`. Dependabot keeps the pins current.
- Reports are published even when tests fail. Failed tests keep a `trace.zip` and a video (`retain-on-failure`), and
  the run summary links them to https://trace.playwright.dev.
- Reports are public. Never put real personal data or credentials in tests, test data or attachments.

## Guardrails
Some guardrails are enforced, not only written here. Don't try to get around them:
- `.claude/settings.json` denies reading or editing `.env`, force pushes, pushes to `main`, `gh pr merge` and changes
  to branch protection.
- `.claude/hooks/guard-git.sh` blocks `git commit` and `git push` while on `main`, and any force push.
- `.claude/hooks/lint-edited-file.sh` lints every `.ts` file you edit and reports the errors back. Fix them before moving on.
- GitHub branch protection on `main`: pull request required, `pr-check / test` must pass, no force push.

- **Never** submit a real order or payment. Stop at the checkout page unless the Jira item explicitly says otherwise.
- **Never** commit `.env` or any secret. Jira credentials stay local and are only used by `src/jira.ts`.
- **Never** put the Jira site URL in code, test data or reports: the repository and reports are public.
- **Never** commit to or push to `main`. All work goes through a pull request.
- **Never** merge a pull request. The user merges (`gh pr merge` is denied).
- **Never** force-push or bypass a failing check.
- **Never** try to solve or bypass a CAPTCHA or bot challenge. Stop and ask.
- The store rate-limits bursts of requests (HTTP 429). Keep exploration and link checks modest.

## Definition of done
- [ ] Every acceptance criterion is covered by an assertion, or its deviation is documented in Jira
- [ ] Every suspected defect has a Bug item in Jira and a `test.fail()` annotated with its key
- [ ] The spec passes locally, including `--repeat-each=3`, and `npm run lint` and `npm run typecheck` pass
- [ ] The test follows the Page Object Model / API client, selector, fixture and Allure rules above
- [ ] No test is skipped or weakened without an annotated reason and a Jira key
- [ ] The pull request is open, its CI check passed and its body has the coverage table
- [ ] The Jira `done-note` has the branch, test file, commit and pull request links
- [ ] The Jira item is in **In Review**, and moves to **Done** once the pull request is merged
