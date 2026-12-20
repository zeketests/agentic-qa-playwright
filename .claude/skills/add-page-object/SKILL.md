---
name: add-page-object
description: Add or extend a Page Object Model class or reusable component for the Sauce Demo storefront, with verified role-based locators, and register it as a Playwright fixture. Use when a test needs a page or UI element that tests/pages doesn't cover yet (e.g. cart page, search page, login form, product variant picker).
argument-hint: <PageName or ComponentName>
---

# Add a page object or component

Target: **$ARGUMENTS**

## 1. Decide what to create

- **Page** (`tests/pages/<Name>Page.ts`): a URL of its own (cart, search, login, register). It extends `BasePage`, so it
  inherits `header`, `sideMenu`, `footer` and `goto(path?)`.
- **Component** (`tests/pages/components/<Name>.ts`): UI that appears on more than one page, or a self-contained
  region (product grid, cart line item, variant picker). Pages compose it as a field.
- **Extend instead of creating** when an existing class already owns that UI: check `tests/pages/` and
  `tests/pages/components/` first.

## 2. Find the locators

1. Open the page with the Playwright MCP (`browser_navigate`) and take a `browser_snapshot`.
2. For each element, use the role and accessible name from the snapshot, in this order of preference:
   `getByRole` → `getByLabel` → `getByPlaceholder` → `getByText`.
3. Scope locators to their region: the `banner` / `contentinfo` / `navigation` landmark, or a parent locator.
   The theme has several unnamed `<nav>`s, so filter by a child, e.g.
   `page.getByRole('navigation').filter({ has: page.getByRole('link', { name: 'Catalog' }) })`.
4. Only when an element has no role, label or text: use a stable id (`page.locator('#drawer')`) with a comment
   explaining why. Never use XPath or layout-based CSS (`div > div:nth-child(2)`).
5. Before writing the class, check every locator in the MCP browser (`browser_evaluate` or a click) resolves to
   exactly the intended element.

## 3. Write the class

Follow `templates.md` in this folder. Rules:
- Locators are `readonly` fields assigned in the constructor. Use methods only for parameterized locators
  (`card(name)`).
- Actions are `async` methods named after the user intent (`addToCart()`, `search(term)`), not the mechanics.
- No assertions, no `expect`, no test data and no stored state (pass parameters to methods instead).
- A page sets `protected readonly path = '/...'`. For pages with dynamic URLs, add an `open(param)` that calls
  `this.goto(path)`.

## 4. Wire it up

1. Export it from `tests/pages/index.ts`.
2. For a **page**, add a fixture in `tests/fixtures/index.ts`: extend the `PageFixtures` type and add
   `<name>Page: async ({ page }, use) => { await use(new <Name>Page(page)); }`.
3. For a **component**, add it as a `readonly` field on every page that shows it.

## 5. Verify

```bash
npx tsc --noEmit -p .
npm test
```

Both must pass. `npm test` confirms existing specs still work with the changed classes.
