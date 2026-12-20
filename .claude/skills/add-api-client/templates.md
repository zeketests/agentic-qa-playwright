# Templates

## Schema

```ts
// api/schemas/collection.ts
import { z } from 'zod';

/** GET /collections/<handle>/products.json */
export const CollectionProductsSchema = z.object({
  products: z.array(
    z.object({
      id: z.number().int(),
      title: z.string(),
      handle: z.string(),
      variants: z.array(z.object({ id: z.number().int(), price: z.string().regex(/^\d+\.\d{2}$/), available: z.boolean() })).min(1),
    }),
  ),
});
export type CollectionProducts = z.infer<typeof CollectionProductsSchema>;
```

## Client

```ts
// api/CollectionsClient.ts
import { BaseClient } from './BaseClient';
import type { ApiResult } from './ApiResult';
import { CollectionProductsSchema, type CollectionProducts } from './schemas/collection';

/** Shopify collection endpoints. */
export class CollectionsClient extends BaseClient {
  /** GET /collections/<handle>/products.json: 404 for unknown collections. */
  async products(handle: string): Promise<ApiResult<CollectionProducts>> {
    return this.get(`/collections/${encodeURIComponent(handle)}/products.json`, CollectionProductsSchema);
  }
}
```

The endpoint and fields above are illustrative. Verify them against the live store before use.

## Fixture

```ts
// fixtures/api.ts
export type ApiFixtures = {
  // ...existing clients
  collectionsApi: CollectionsClient;
};

export const apiTest = base.extend<ApiFixtures>({
  // ...existing clients
  collectionsApi: async ({ request }, use) => {
    await use(new CollectionsClient(request));
  },
});
```

## Spec usage

```ts
// tests/api/<feature>.spec.ts
import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';

test.describe('<KEY> · <summary>', { tag: ['@<KEY>', '@api'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo API');
    await allure.feature('<Area> API');
    await allure.story('<KEY> · <summary>');
    await allure.severity('<severity>');
  });

  test('<criterion>', async ({ collectionsApi }) => {
    const res = await collectionsApi.products('all');
    await expect(res.response).toBeOK();       // status first
    const { products } = await res.body();     // validated against the schema
    expect(products.length).toBeGreaterThan(0);
  });

  test('<error criterion>', async ({ collectionsApi }) => {
    const res = await collectionsApi.products('does-not-exist');
    expect(res.status).toBe(404);
  });
});
```
