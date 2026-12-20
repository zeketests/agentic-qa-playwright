---
name: add-api-client
description: Add or extend an API client (the Page Object Model for HTTP) and its Zod response schema for the Sauce Demo Shopify AJAX API, verified against the live endpoint, and register it as a Playwright fixture. Use when an API test needs an endpoint that api/ doesn't cover yet (e.g. cart update, collections, product recommendations).
argument-hint: <ClientName or endpoint>
---

# Add an API client

Target: **$ARGUMENTS**

## 1. Decide what to create

- **Extend** an existing client when the endpoint belongs to its resource: `ProductsClient` (products, collections),
  `CartClient` (`/cart*`), `SearchClient` (search). Check `api/` first.
- **Create** `api/<Resource>Client.ts` for a new resource. It extends `BaseClient`.

## 2. Inspect the real endpoint

Plain `curl` from the shell gets rate-limited ("local_rate_limited"), so use the Playwright MCP instead. Open
https://sauce-demo.myshopify.com/ with `browser_navigate`, then call the endpoint from the page with
`browser_evaluate` + `fetch`:
- record the status, the top-level keys and the types of the fields tests will use
- check the error cases: unknown id (404?), invalid input (422?), and the error body shape
- note units (prices are integers in pence on `.js` endpoints, strings like `"60.00"` on `.json` ones) and nullable fields
- for cart endpoints, clean up afterwards (`POST /cart/clear.js`): the browser session keeps the cart

## 3. Write the schema

In `api/schemas/<resource>.ts` (see `templates.md`):
- model **only the fields tests rely on**. Zod ignores extra keys, so the contract stays stable when Shopify adds fields
- use precise types: `.int()`, `.nonnegative()`, `.nullable()`, regexes for formatted strings, `.min(1)` for non-empty arrays
- export the schema and its inferred type (`z.infer<typeof XSchema>`)
- reuse `ShopifyErrorSchema` for 4xx bodies

## 4. Write the client method

- One method per endpoint, named after the intent (`add`, `changeQuantity`, `byHandle`), returning
  `Promise<ApiResult<T>>` through `this.get(path, schema, params?)` or `this.post(path, schema, data?)`.
- Paths are relative (`/cart.js`). The project's `baseURL` supplies the host. `encodeURIComponent` path parameters.
- No assertions, no stored state, no hard-coded test data. Add a JSDoc line with method, path and notable status codes.

## 5. Wire it up

1. Export the client and its types from `api/index.ts`.
2. For a new client, add a fixture in `fixtures/api.ts` (`<resource>Api: async ({ request }, use) => { await use(new <Resource>Client(request)); }`)
   and extend the `ApiFixtures` type.

## 6. Verify

```bash
npx tsc --noEmit -p .
npx playwright test --project=api
```

Write or extend a spec in `tests/api/` that calls the new method, including one error case. Then confirm the schema
really guards the contract: temporarily change one expected value or schema type, check the test fails with a clear
message, and revert.
