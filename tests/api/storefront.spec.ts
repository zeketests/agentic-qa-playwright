import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { CATALOG_SIZE, CURRENCY, PRODUCTS, SOLD_OUT_HANDLES } from '@test-data/products';

/**
 * Example API suite for the Shopify AJAX storefront API: products, cart and search.
 * Prices are in pence (6000 = £60.00). Every test gets its own cookies, and so its own empty cart.
 */
test.describe('Storefront API', { tag: ['@api'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo API');
    await allure.severity('critical');
  });

  test.describe('Products', () => {
    test.beforeEach(async () => {
      await allure.feature('Products API');
    });

    test('lists every published product with valid variants', { tag: '@smoke' }, async ({ productsApi }) => {
      const res = await productsApi.list();

      await test.step('Response is 200 and matches the contract', async () => {
        await expect(res.response).toBeOK();
        const { products } = await res.body();
        expect(products).toHaveLength(CATALOG_SIZE);
      });

      await test.step('Sold-out products have no available variant', async () => {
        const { products } = await res.body();
        for (const handle of SOLD_OUT_HANDLES) {
          const product = products.find((p) => p.handle === handle);
          expect(product, `${handle} is listed`).toBeDefined();
          expect(product!.variants.every((v) => !v.available), `${handle} is sold out`).toBe(true);
        }
      });
    });

    test('returns a product with its options and variants', async ({ productsApi }) => {
      const { handle, title, price, options, variantCount } = PRODUCTS.noirJacket;
      const res = await productsApi.byHandle(handle);
      await expect(res.response).toBeOK();
      const product = await res.body();

      await test.step('Title, price and availability', async () => {
        expect(product.title).toBe(title);
        expect(product.price).toBe(price);
        expect(product.available).toBe(true);
      });

      await test.step('Options and one variant per option combination', async () => {
        expect(product.options.map((o) => ({ [o.name]: o.values }))).toEqual(
          Object.entries(options).map(([name, values]) => ({ [name]: values })),
        );
        expect(product.variants).toHaveLength(variantCount);
      });
    });

    test('returns 404 for an unknown product', async ({ productsApi }) => {
      const res = await productsApi.byHandle('does-not-exist');
      expect(res.status).toBe(404);
    });
  });

  test.describe('Cart', () => {
    test.beforeEach(async () => {
      await allure.feature('Cart API');
    });

    test('adds a product, updates totals and removes it', { tag: '@smoke' }, async ({ productsApi, cartApi }) => {
      const variant = (await (await productsApi.byHandle(PRODUCTS.noirJacket.handle)).body()).variants[0];

      await test.step('A new session starts with an empty cart', async () => {
        const cart = await (await cartApi.getCart()).body();
        expect(cart.item_count).toBe(0);
        expect(cart.currency).toBe(CURRENCY);
      });

      await test.step('Adding 2 units creates one line with the right totals', async () => {
        const add = await cartApi.add(variant.id, 2);
        await expect(add.response).toBeOK();

        const cart = await (await cartApi.getCart()).body();
        expect(cart.item_count).toBe(2);
        expect(cart.items).toHaveLength(1);
        expect(cart.items[0]).toMatchObject({
          variant_id: variant.id,
          quantity: 2,
          price: variant.price,
          line_price: variant.price * 2,
        });
        expect(cart.total_price).toBe(variant.price * 2);
      });

      await test.step('Setting the quantity to 0 removes the line', async () => {
        const { items } = await (await cartApi.getCart()).body();
        const cart = await (await cartApi.changeQuantity(items[0].key, 0)).body();
        expect(cart.item_count).toBe(0);
        expect(cart.total_price).toBe(0);
      });
    });

    test('rejects a sold-out product with 422', async ({ productsApi, cartApi }) => {
      const variant = (await (await productsApi.byHandle(PRODUCTS.brownShades.handle)).body()).variants[0];

      const add = await cartApi.add(variant.id);
      expect(add.status).toBe(422);
      expect((await add.error()).description).toContain('sold out');

      const cart = await (await cartApi.getCart()).body();
      expect(cart.item_count).toBe(0);
    });

    test('rejects an unknown variant with 422', async ({ cartApi }) => {
      const add = await cartApi.add(1);
      expect(add.status).toBe(422);
      expect((await add.error()).description).toBe('Cannot find variant');
    });
  });

  test.describe('Search', () => {
    test.beforeEach(async () => {
      await allure.feature('Search API');
    });

    test('suggests matching products', async ({ searchApi }) => {
      const res = await searchApi.suggestProducts('jacket');
      await expect(res.response).toBeOK();
      const titles = (await res.body()).resources.results.products.map((p) => p.title);
      expect(titles.sort()).toEqual([PRODUCTS.greyJacket.title, PRODUCTS.noirJacket.title].sort());
    });
  });
});
