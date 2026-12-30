---
name: automate-jira-item
description: Automate a Jira work item end to end. Pick it up, write a Playwright test with page objects for its acceptance criteria, verify it, open a pull request, wait for its CI check, and report back to Jira with GitHub links, leaving the item In Review until the pull request is merged, then Done. Use when the user asks to pick up, automate, or create a test for a Jira item (e.g. "pick up KAN-5", "automate KAN-7").
argument-hint: <JIRA-KEY>
---

# Automate a Jira item

Item: **$ARGUMENTS**. If no key was given, run `npm run jira -- todo`, show the list and ask which item to automate.

Follow the conventions in `CLAUDE.md` (Test standards, Guardrails, When to stop and ask) throughout. Work through the
phases in order. Don't add the `done-note` or move the item to **In Review** unless every check in phase 4 passed and the
pull request's CI check passed. Move the item to **Done** only once the user has merged the pull request (phase 6).

If the item's description has a `⛔ Blocked` note, read it first and continue only once the decision is recorded in Jira.

## Phase 1: Pick up

1. Read the item:
   ```bash
   npm run jira -- show <KEY>
   ```
   Extract the user story, every acceptance criterion (AC), test data, out-of-scope notes, and the priority
   (`npm run jira -- list` shows it). If an AC is ambiguous, untestable or contradicts another, stop and ask.
2. Move it to In Progress:
   ```bash
   npm run jira -- move <KEY> "In Progress"
   ```
3. Create the branch from an up-to-date `main`:
   ```bash
   git fetch origin && git switch -c feature/<key-lowercase>-<short-description> origin/main
   ```
   If there are uncommitted changes, stop and ask the user what to do with them.

## Phase 2: Explore

4. Open each page involved with the Playwright MCP (`browser_navigate`, `browser_snapshot`). For every element the ACs
   mention, record its role and accessible name from the snapshot. Interact (click, fill) to observe the real behavior.
5. Compare the behavior with each AC. When they differ, decide which one is wrong:
   - **The AC is outdated or imprecise:** test the real behavior and note the difference for the Jira note and the
     pull request in phase 5.
   - **The site looks broken:** don't assert the broken behavior. Write the test for the expected behavior, mark it
     `test.fail()` with an `issue` annotation naming the bug key, and create a Bug item in Jira that references this
     item (`npm run jira -- create`, see the `create-jira-items` skill).
   - **You can't tell:** stop and ask.
6. Keep exploration modest: the store answers bursts of requests with HTTP 429. If it shows a CAPTCHA or bot
   challenge, stop and ask: never try to bypass it.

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

    For Gherkin (see "Gherkin (BDD)" in `CLAUDE.md` for when to use it), write
    `features/<area>/<feature>.feature` and `steps/<area>/<feature>.steps.ts` instead of a UI spec, with one scenario per
    AC or tight group of ACs, and add the item's Allure labels to `steps/allure.hooks.ts`.

## Phase 4: Verify

11. Run all of these. All must pass:
    ```bash
    npm run typecheck
    npm run lint
    npm run bdd:gen
    npx playwright test --grep @<KEY>
    npx playwright test --grep @<KEY> --repeat-each=3
    npm test
    ```
    `npm test` checks that the change didn't break other specs. It runs all projects locally. CI runs only `ui` and `bdd`, so
    API specs are verified **only** by this local run: never skip it for API changes.
12. On failure, find the root cause from the error, `test-results/**/error-context.md` and the trace (see the
    `debug-test-failure` skill), then fix the selector, wait or page object. Never weaken an assertion, skip a test,
    raise a timeout or add retries to get green. If a test still fails after three fix attempts, stop and ask.
13. Check the spec against the AC list: every AC is covered by an assertion or documented as a deviation.

## Phase 5: Deliver

14. Commit with a `<KEY>: <what changed>` message and push:
    ```bash
    git add -A && git commit -m "<KEY>: <what changed>" && git push -u origin HEAD
    ```
15. Open a pull request into `main`, titled `<KEY>: <summary>`. The body has:
    - a coverage table: acceptance criterion → test title,
    - any deviation from the ACs and the Bug items created,
    - how to run it: `npx playwright test --grep @<KEY>`.
    ```bash
    gh pr create --base main --title "<KEY>: <summary>" --body "<body>"
    ```
16. Wait for the pull request's CI check:
    ```bash
    gh pr checks --watch
    ```
    If it fails, fix it with the `debug-test-failure` skill, push again and wait for the new run. Don't continue until
    it passes.
17. Add the Jira note, passing the pull request URL (and any deviation from the ACs) as the extra note. The command
    builds branch, test file and commit links from git, and refuses to run if the branch isn't pushed or has
    uncommitted changes:
    ```bash
    npm run jira -- done-note <KEY> <path to the .spec.ts or .feature file> "PR: <pull request URL>. <deviations, if any>"
    ```
18. Move the item to In Review:
    ```bash
    npm run jira -- move <KEY> "In Review"
    ```
    Never merge the pull request: the user reviews and merges it.

## Phase 6: Close

19. Keep watching the pull request until it is merged or closed, not just until its check passes. In T3 Code use
    `watch_pull_request` with `until: "merged"`; elsewhere wait with
    `gh event listen --resource <pull request URL> --event com.github.pull_request.state.changed.v1`, then confirm
    with `gh pr view <number> --json state`.
20. When it is **merged**, move the item to Done:
    ```bash
    npm run jira -- move <KEY> Done
    ```
    When it is **closed without merging**, leave the item In Review and tell the user.
21. If you can't wait for the merge (headless run, subagent, scheduled task, or the session ends first), leave the item
    In Review and say so in the report. Before moving any item to Done, check that its pull request is merged.

## When nobody can answer

In a headless run, subagent or scheduled task, don't wait and don't guess when a "When to stop and ask" condition from
`CLAUDE.md` comes up. Commit and push the work so far to the item's branch (no pull request), append the
`⛔ Blocked: <condition>. <what you found>. <decision needed>.` note with `npm run jira -- append <KEY> "..."`, leave the
item In Progress, and end the final message with `BLOCKED <KEY>: <one-line reason>`.

## Report to the user

Briefly report:
- the spec file and how many tests it has
- which page objects, components or API clients were added or changed
- the verification results (pass counts)
- any behavior that differs from the ACs, and the Bug items created
- the branch, the pull request URL, its CI status and merge state, and the Jira status (In Review, or Done once merged)
