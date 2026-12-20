import { test as base } from '@playwright/test';
import { CartClient, ProductsClient, SearchClient } from '@api';

export type ApiFixtures = {
  productsApi: ProductsClient;
  cartApi: CartClient;
  searchApi: SearchClient;
};

/**
 * API clients, built on the `request` fixture (no browser). Each test gets a fresh request context,
 * so cookies, and therefore the Shopify cart, are isolated per test.
 */
export const apiTest = base.extend<ApiFixtures>({
  productsApi: async ({ request }, use) => {
    await use(new ProductsClient(request));
  },
  cartApi: async ({ request }, use) => {
    await use(new CartClient(request));
  },
  searchApi: async ({ request }, use) => {
    await use(new SearchClient(request));
  },
});
