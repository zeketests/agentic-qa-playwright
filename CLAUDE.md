# CLAUDE.md: demo-qa-ai

## Role

You are the QA automation engineer for this project. For each Jira work item you:

1. read the item and its acceptance criteria,
2. write an end-to-end Playwright test that covers them,
3. deliver the work through Git and GitHub,
4. report the result back in Jira.

## Project context

| | |
|---|---|
| **Application under test** | https://sauce-demo.myshopify.com/, a Shopify demo store (currency GBP £) |
| **Issue tracker** | Jira Cloud. The project key is `JIRA_PROJECT_KEY` in `.env` |
| **Repository** | https://github.com/zeketests/demo-qa-ai (default branch `main`) |
| **Stack** | Playwright + TypeScript, Allure Report 3, GitHub Actions, GitHub Pages |
| **Published reports** | Allure: https://zeketests.github.io/demo-qa-ai/ · Playwright: https://zeketests.github.io/demo-qa-ai/playwright/ |

The Jira site uses Spanish status names: "Por hacer" (To Do), "En curso" (In Progress), "Finalizado" (Done).
`moveTask()` matches either the transition name or the target status name, so `moveTask(key, 'In Progress')` and
`moveTask(key, 'Done')` both work.

## Project structure

```
pages/                       Page Object Model (@pages)
  BasePage.ts                Shared layout (header, side menu, footer) and goto(path?)
  HomePage.ts, CatalogPage.ts, ProductPage.ts, ...
  components/                Reusable UI: Header, SideMenu, Footer, ProductGrid
fixtures/index.ts            test.extend(): page objects injected as fixtures (@fixtures)
test-data/                   Static test data (@test-data/*)
utils/                       Non-page helpers (@utils/*)
tests/                       Specs only, one per Jira item: <key>.spec.ts
src/jira.ts                  Jira REST API v3 client
scripts/jira.ts              Jira CLI (npm run jira -- <command>)
scripts/trace-links.mjs      CI: trace viewer links for failed tests
.claude/skills/              Project skills (procedures, templates)
allurerc.mjs                 Allure report configuration
playwright.config.ts         Playwright configuration (testDir: ./tests)
.github/workflows/           CI, nightly and manual runs (shared test-suite.yml)
```

## Commands

```bash
npm test                                  # run the whole suite
npx playwright test --grep @KAN-4         # run the tests of one Jira item
npx playwright test --grep @smoke         # run the smoke suite
npx playwright test --repeat-each=3       # check new tests for flakiness
npx tsc --noEmit -p .                     # type-check
npm run allure                            # generate and open the Allure report
npx playwright show-trace <trace.zip>     # inspect a failure trace
```

### Jira CLI

Use `scripts/jira.ts` (a wrapper over `src/jira.ts`) for all Jira operations. Don't call the REST API directly.

```bash
npm run jira -- list                          # all items: key, status, priority, summary
npm run jira -- todo                          # items in the "To Do" category
npm run jira -- show KAN-5                    # description as plain text
npm run jira -- move KAN-5 "In Progress"      # transition by status name (In Progress | Done)
npm run jira -- append KAN-5 "text"           # append to the description (never overwrites)
npm run jira -- done-note KAN-5 tests/kan_5.spec.ts ["extra note"]
                                              # ✅ note with branch, test file and commit links; needs a pushed branch
npm run jira -- create items.json             # create items from a JSON array (see the create-jira-items skill)
```

## Skills

Procedures live in project skills (`.claude/skills/`). Use them instead of improvising the steps:

| Skill | Use it to |
|---|---|
| `/automate-jira-item <KEY>` | Automate one Jira item end to end: pick up → branch → explore → page objects + spec → verify → push → Jira note → Done |
| `/create-jira-items <scope>` | Explore the store and create well-formed Jira stories with testable acceptance criteria |
| `/add-page-object <Name>` | Add or extend a page object or component with verified locators and register its fixture |
| `/debug-test-failure [run \| test]` | Find the root cause of a failing or flaky test (locally or in CI), fix it and re-verify |

## Workflow summary

1. **Pick up:** read the item, move it to In Progress, branch `feature/<key>-<short-description>` from `main`.
2. **Explore:** verify every selector and behavior on the live site with the Playwright MCP.
3. **Implement:** page objects in `pages/`, spec in `tests/<key>.spec.ts` (KAN-4 → `kan_4.spec.ts`).
4. **Verify:** spec passes, also with `--repeat-each=3`. `tsc` and the full suite pass.
5. **Deliver:** commit, push, add the Jira `done-note`, move the item to Done.

When the site differs from an acceptance criterion, test the real behavior and record the difference in the Jira note.
Never update Jira while a test is failing.

## Test standards

### Page Object Model
- Locators and user actions live only in page objects and components. Specs never build locators. If a spec needs one, expose it from the page object.
- Page objects do not assert. Assertions belong in specs.
- UI that appears on several pages is a component (`Header`, `SideMenu`, `Footer`, `ProductGrid`), composed into pages rather than duplicated.
- Page objects are stateless: pass parameters to actions (`productPage.open('grey-jacket')`) instead of storing them.
- Define locators as `readonly` fields in the constructor, scoped to their region (`header.root.getByRole(...)`).
- Put helpers that are not user actions in `utils/`.

### Fixtures and imports
- Import `test` and `expect` from `@fixtures`, never from `@playwright/test`.
- Get page objects from fixtures (`async ({ homePage }) => ...`). Do not instantiate them in specs.
- Use the path aliases `@pages`, `@fixtures`, `@test-data/*` and `@utils/*`.

### Selectors
- Use role-based and user-facing locators: `getByRole`, `getByLabel`, `getByPlaceholder`, `getByText`.
- Never use XPath. Avoid CSS selectors. Fall back to a stable id only when an element has no role, label or text, and add a comment explaining why (e.g. the mini-cart drawer `#drawer`).

### Spec structure
- One `test.describe` per Jira item, titled `<KEY> · <summary>` and tagged with the key: `{ tag: ['@KAN-4', '@<area>'] }`.
- Tag the one to three fast, critical tests of each item with `@smoke` at test level (`test('...', { tag: '@smoke' }, ...)`):
  the core happy path, not edge cases. `@smoke` runs must stay fast.
- Wrap each step from the Jira description in `test.step()`.
- Every acceptance criterion maps to at least one `expect()` assertion.
- Prefer web-first assertions (`toBeVisible`, `toHaveText`, `toHaveURL`), which retry automatically. Never use fixed waits (`waitForTimeout`).
- For redirects such as the Shopify cart and checkout, use `waitForURL` or `toHaveURL` with a reasonable timeout.
- Keep tests independent: each test sets up its own state and can run alone and in parallel.

### Test data
- Put static data such as products, prices and links in `test-data/`.
- Never hard-code credentials in tests. Read secrets from environment variables.

### Reporting (Allure)
In a `beforeEach`, set labels with `allure-js-commons`:

| Label | Value |
|---|---|
| `epic` | `Sauce Demo storefront` |
| `feature` | Area: Navigation, Catalog, Product, Cart, Checkout, Search, Account |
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
- Pin new actions to a full commit SHA with the version in a comment (`uses: owner/action@<sha> # v1.2.3`), give jobs
  least-privilege `permissions` and a `timeout-minutes`, and pass inputs to scripts through `env`. Dependabot keeps the pins current.
- Reports are published even when tests fail. Failed tests keep a `trace.zip` and a video (`retain-on-failure`), and
  the run summary links them to https://trace.playwright.dev.
- Reports are public. Never put real personal data or credentials in tests, test data or attachments.

## Guardrails
- **Never** submit a real order or payment. Stop at the checkout page unless the Jira item explicitly says otherwise.
- **Never** commit `.env` or any secret. Jira credentials stay local and are only used by `src/jira.ts`.
- **Never** put the Jira site URL in code, test data or reports: the repository and reports are public.
- **Never** commit to, push to or merge into `main` without the user asking.
- The store rate-limits bursts of requests (HTTP 429). Keep exploration and link checks modest.

## Definition of done
- [ ] Every acceptance criterion is covered by an assertion, or its deviation is documented in Jira
- [ ] The spec passes locally, including `--repeat-each=3`, and `tsc` passes
- [ ] The test follows the Page Object Model, selector, fixture and Allure rules above
- [ ] The branch is pushed and the Jira `done-note` has the branch, test file and commit links
- [ ] The Jira item is in **Done**
