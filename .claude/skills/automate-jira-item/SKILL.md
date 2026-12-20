---
name: automate-jira-item
description: Automate a Jira work item end to end. Pick it up, write a Playwright test with page objects for its acceptance criteria, verify it, push a branch, and report back to Jira with GitHub links. Use when the user asks to pick up, automate, or create a test for a Jira item (e.g. "pick up KAN-5", "automate KAN-7").
argument-hint: <JIRA-KEY>
---

# Automate a Jira item

Item: **$ARGUMENTS**. If no key was given, run `npm run jira -- todo`, show the list and ask which item to automate.

Follow the conventions in `CLAUDE.md` (Test standards, Guardrails) throughout. Work through the phases in order, and
don't move to Jira "Done" unless every check in phase 4 passed.

## Phase 1: Pick up

1. Read the item:
   ```bash
   npm run jira -- show <KEY>
   ```
   Extract the user story, every acceptance criterion (AC), test data, out-of-scope notes, and the priority
   (`npm run jira -- list` shows it).
2. Move it to In Progress:
   ```bash
   npm run jira -- move <KEY> "In Progress"
   ```
3. Create the branch from an up-to-date `main`:
   ```bash
   git checkout main && git pull && git checkout -b feature/<key-lowercase>-<short-description>
   ```
   If there are uncommitted changes, stop and ask the user what to do with them.

## Phase 2: Explore

4. Open each page involved with the Playwright MCP (`browser_navigate`, `browser_snapshot`). For every element the ACs
   mention, record its role and accessible name from the snapshot. Interact (click, fill) to observe the real behavior.
5. Compare the behavior with each AC. When they differ, test the **real** behavior and note the difference for the Jira
   note in phase 5. Don't change assertions to match a bug: if it looks like a real defect, ask the user whether to
   report it instead.
6. Keep exploration modest: the store answers bursts of requests with HTTP 429.

## Phase 3: Implement

7. Choose the layer for each AC. Use **API** (`tests/api/`, clients in `api/`, the `add-api-client` skill) for data
   and business rules: prices, stock, cart totals, validation and error responses. Use **UI** (`tests/ui/`, page
   objects) for what the user sees and does. An item can need both: a UI spec and an API spec, with the same
   tags. For API ACs, check the endpoint's real responses first (Playwright MCP
   `browser_evaluate` with `fetch`).
8. Reuse existing page objects and components first (`pages/`, `pages/components/`). For anything missing,
   follow the `add-page-object` skill: new locators and actions go in page objects, never in the spec.
9. Put any new static data (products, prices, paths) in `test-data/`.
10. Name the spec after the feature, never the Jira key (see "Spec files" in `CLAUDE.md`):
   `tests/ui/<area>/<feature>.spec.ts` (e.g. `tests/ui/account/registration.spec.ts`) and/or
   `tests/api/<feature>.spec.ts`. If a spec for that feature already exists, add a new `test.describe` for this item
   to it instead of creating a file. Otherwise start from `template.spec.ts` in this skill's folder (for API specs use `epic('Sauce Demo API')`, `feature('<Area> API')`):
   - `@smoke` tag on the 1–3 core happy-path tests
   - one `test.describe` titled `<KEY> · <summary without the [Sauce Demo] prefix>`, tagged `['@<KEY>', '@<area>']`
   - Allure labels in `beforeEach`: epic, feature (area), story, severity (mapped from the Jira priority)
   - one `test` per AC, or per tight group of ACs, with every step in `test.step()`
   - every AC asserted with at least one web-first `expect()`; no `waitForTimeout`
   - out-of-scope items are not tested

## Phase 4: Verify

11. Run all of these. All must pass:
    ```bash
    npx tsc --noEmit -p .
    npx playwright test --grep @<KEY>
    npx playwright test --grep @<KEY> --repeat-each=3
    npm test
    ```
    `npm test` checks that the change didn't break other specs. It runs both projects locally. CI runs only `ui`, so
    API specs are verified **only** by this local run: never skip it for API changes.
12. On failure, find the root cause from the error, `test-results/**/error-context.md` and the trace (see the
    `debug-test-failure` skill), then fix the selector, wait or page object. Never weaken an assertion to get green.
13. Check the spec against the AC list: every AC is covered by an assertion or documented as a deviation.

## Phase 5: Deliver

14. Commit (normal, descriptive message) and push:
    ```bash
    git add -A && git commit -m "Add <KEY> tests: <summary>" && git push -u origin HEAD
    ```
15. Add the Jira note. The command builds branch, test file and commit links from git, and refuses to run if the branch
    isn't pushed or has uncommitted changes:
    ```bash
    npm run jira -- done-note <KEY> tests/<ui/<area>|api>/<feature>.spec.ts "<optional: behavior differences found in phase 2>"
    ```
16. Move the item to Done:
    ```bash
    npm run jira -- move <KEY> Done
    ```
17. Only open or merge a pull request into `main` if the user asks.

## Report to the user

Briefly report:
- the spec file and how many tests it has
- which page objects or components were added or changed
- the verification results (pass counts)
- any behavior that differs from the ACs
- the branch and the Jira status
