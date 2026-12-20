import { test as base } from '@playwright/test';
import { CatalogPage, HomePage, ProductPage } from '@pages';

export type UiFixtures = {
  homePage: HomePage;
  catalogPage: CatalogPage;
  productPage: ProductPage;
};

/** Page objects, built on the `page` fixture (starts a browser). */
export const uiTest = base.extend<UiFixtures>({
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
