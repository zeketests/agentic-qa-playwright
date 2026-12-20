---
name: debug-test-failure
description: Investigate and fix a failing Playwright test, locally or in GitHub Actions. Find the root cause from errors, error context and traces, decide whether it's a test problem or a real application bug, then fix and re-verify. Use when a test or CI run fails, is flaky, or the user shares a failing run link or test name.
argument-hint: [CI run URL | run id | test name | @KEY]
---

# Debug a failing test

Input: **$ARGUMENTS**. This can be a CI run, a test name or tag, or nothing (then use the latest failing run: CI, nightly or manual).

## 1. Collect evidence

**From CI:**
```bash
gh run list --status failure --limit 5                                # CI, Nightly regression or Manual run
gh run view <run-id> --log-failed                                      # failing step output and errors
gh run download <run-id> -p 'test-reports-*' -D /tmp/test-reports-<run-id> # Playwright + Allure reports
```
- The run summary's **Traces of failed tests** section links each failed attempt to https://trace.playwright.dev.
  Share these links with the user.
- The published reports are at https://zeketests.github.io/agentic-qa-playwright/ (Allure) and `/playwright/`. They show the
  **latest** run on `main`, which may not be the failing one.

**Locally:**
```bash
npx playwright test --grep "<test name or @KEY>" --retries=0   # add --project=api or --project=ui
```
Then read `test-results/<test>/error-context.md`. It contains the error and an accessibility snapshot of the page at
the moment of failure, the fastest way to see what was really on screen. `trace.zip` and `video.webm` sit in the same
folder. Don't open `npx playwright show-trace`: it starts a GUI. Point the user to it instead.

## 2. Classify the failure

| Symptom | Likely cause | Fix |
|---|---|---|
| Locator not found or strict mode violation (multiple elements) | Selector drift or too broad a selector | Re-inspect with the Playwright MCP, then fix the page object (not the spec) |
| Passes alone, fails in suite or in parallel | Shared state or test order dependency | Make the test set up its own state |
| Fails intermittently, timing | Missing auto-waiting, fixed waits, redirect not awaited | Web-first assertions, `toHaveURL` / `waitForURL` with a timeout |
| API test: Zod error from `body()` | Response contract changed | Compare with the live endpoint, then update the schema in `api/schemas/` or report the change |
| HTTP 429, "Too Many Requests" page or `rate-limited` annotations | Store rate limiting | API clients already retry 429 with backoff (`BaseClient`). If it still fails, reduce request bursts (fewer calls, fewer workers). Never add test-level retries or longer timeouts to hide it |
| Text or price assertion mismatch, page clearly changed | Store content changed | Confirm on the live site, update `test-data/` |
| App behaves against the acceptance criteria | **Real bug** | Don't change the test. Report it (step 4) |

Reproduce on the live site with the Playwright MCP before deciding. "Real bug" vs "outdated test" is a judgement call:
when unsure, ask the user.

## 3. Fix and verify

1. Fix the root cause in the right layer: locators in page objects, data in `test-data/`, flow in the spec.
2. Never weaken an assertion, add `waitForTimeout`, raise timeouts blindly, or add `test.skip` / `test.fixme` without
   the user's agreement.
3. Verify:
   ```bash
   npx tsc --noEmit -p .
   npx playwright test --grep "<test>" --repeat-each=5
   npm test
   ```
4. Commit on a branch (never directly to `main`) and push. Open or merge a PR only if the user asks.

## 4. Report

Tell the user:
- the root cause in one or two sentences, with evidence (error line, snapshot excerpt or trace link)
- the classification
- the fix and its verification results

For a **real application bug**: give reproduction steps, expected vs actual and the trace link, and offer to log it in
Jira with `npm run jira -- create`. Don't create it without approval.
