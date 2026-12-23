import { test as base } from '@playwright/test';
import {
  AboutUsPage,
  CartPage,
  CatalogPage,
  CheckoutPage,
  HomePage,
  NotFoundPage,
  ProductPage,
  RegisterPage,
  SearchPage,
} from '@pages';

export type UiFixtures = {
  aboutUsPage: AboutUsPage;
  homePage: HomePage;
  catalogPage: CatalogPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  notFoundPage: NotFoundPage;
  productPage: ProductPage;
  registerPage: RegisterPage;
  searchPage: SearchPage;
};

/** Page objects, built on the `page` fixture (starts a browser). */
export const uiTest = base.extend<UiFixtures>({
  aboutUsPage: async ({ page }, use) => {
    await use(new AboutUsPage(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  notFoundPage: async ({ page }, use) => {
    await use(new NotFoundPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },
  searchPage: async ({ page }, use) => {
    await use(new SearchPage(page));
  },
});
