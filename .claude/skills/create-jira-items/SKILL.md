---
name: create-jira-items
description: Explore the Sauce Demo store and create well-formed Jira stories (user story, Given/When/Then acceptance criteria, test data, out of scope, priority, labels) for a feature area. Use when the user asks to create Jira tickets, work items or stories for the site or a part of it (e.g. "create tickets for the cart", "add stories for account features").
argument-hint: <feature area or scope>
---

# Create Jira items

Scope: **$ARGUMENTS**. If no scope was given, ask which area of the store to cover.

## 1. Check what already exists

```bash
npm run jira -- list
```

Don't create duplicates. If an existing item already covers a behavior, mention it and skip it, or propose extending
that item instead.

## 2. Explore the scope

Use the Playwright MCP to walk through every page and flow in scope. Record:
- URLs, page titles, headings, buttons, links and form fields (with their exact visible text)
- real data: product names, prices in £, variants, sold-out items
- behavior: what happens on click or submit, success and error messages, redirects
- edge cases worth covering: empty states, invalid input, sold-out items

Keep it modest: the store answers bursts of requests with HTTP 429. Write criteria only from what you observed. When a
criterion describes expected behavior you couldn't observe (e.g. a checkout payment page), say so in the final report.

## 3. Write the items

Create one item per user-facing capability, independently testable. Write them in a scratch JSON file (outside the
repo) as an array matching `NewIssue` in `src/jira.ts`. Use `item-example.json` in this folder as the model:

| Field | Rule |
|---|---|
| `summary` | `[Sauce Demo] <capability>`: short and specific |
| `issueType` | `Story` (default) |
| `priority` | `Highest` core purchase path (add to cart, cart) · `High` main features · `Medium` secondary · `Low`/`Lowest` cosmetic |
| `labels` | `sauce-demo` plus the area: `navigation`, `catalog`, `product`, `cart`, `checkout`, `search`, `account`; add `api` for API-level stories |
| `sections` | In this order: **User Story**, **Description**, **Acceptance Criteria**, **Test Data**, **Out of Scope** (if any), **Environment** |

Acceptance criteria:
- Use Given / When / Then wording, one observable outcome per bullet, with exact texts, URLs and prices.
- Each criterion must be verifiable by an automated test: no "looks good" or "works fast".
- Cover the happy path first, then validation, errors and empty states.
- For API stories (summary `[Sauce Demo API] ...`), state the endpoint, method, request body, expected status code and the response fields to check.
- Never include real credentials or personal data: use `qa+<timestamp>@example.com` style placeholders.

## 4. Confirm, then create

Show the user the list (summary, priority, number of ACs) and wait for approval before creating anything. Then run:

```bash
npm run jira -- create <path-to-items.json>
```

Report the created keys in a table: key, priority, summary.
