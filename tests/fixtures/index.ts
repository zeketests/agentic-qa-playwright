import { test as base, expect } from '@playwright/test';
import { CatalogPage, HomePage, ProductPage } from '@pages';

type PageFixtures = {
  homePage: HomePage;
  catalogPage: CatalogPage;
  productPage: ProductPage;
};

/**
 * Project-wide `test` with page objects injected as fixtures.
 * Specs import { test, expect } from '@fixtures' instead of '@playwright/test'.
 */
export const test = base.extend<PageFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
});

export { expect };
