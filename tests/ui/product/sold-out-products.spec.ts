import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { IN_STOCK_PRODUCTS, SOLD_OUT_PRODUCTS } from '@test-data/storefront';

/**
 * KAN-8 · Sold-out products cannot be purchased
 * The product page replaces "Add to Cart" with a disabled "Sold Out" button, so the shopper can't send the add request.
 * The store's rejection of that request (HTTP 422) is covered by the API spec (tests/api/storefront.spec.ts).
 */
test.describe('KAN-8 · Sold-out products cannot be purchased', { tag: ['@KAN-8', '@product'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Product');
    await allure.story('KAN-8 · Sold-out products cannot be purchased');
    await allure.severity('normal');
  });

  test('catalog shows a "SOLD OUT" label on sold-out products', { tag: '@smoke' }, async ({ catalogPage }) => {
    await test.step('Open the catalog', async () => {
      await catalogPage.goto();
    });

    for (const product of SOLD_OUT_PRODUCTS) {
      await test.step(`"${product.name}" shows the "SOLD OUT" label`, async () => {
        const label = catalogPage.products.soldOutLabel(product.name);
        await expect(label).toBeVisible();
        // The markup says "Sold Out"; the theme renders it in capitals.
        await expect(label).toHaveCSS('text-transform', 'uppercase');
      });
    }
  });

  test('catalog shows no "SOLD OUT" label on products in stock', async ({ catalogPage }) => {
    await test.step('Open the catalog', async () => {
      await catalogPage.goto();
    });

    for (const product of IN_STOCK_PRODUCTS) {
      await test.step(`"${product.name}" has no "SOLD OUT" label`, async () => {
        await expect(catalogPage.products.card(product.name)).toBeVisible();
        await expect(catalogPage.products.soldOutLabel(product.name)).toHaveCount(0);
      });
    }
  });

  for (const product of SOLD_OUT_PRODUCTS) {
    test(`${product.name} page indicates the product is sold out`, async ({ productPage }) => {
      await test.step(`Open /products/${product.handle}`, async () => {
        await productPage.open(product.handle);
      });

      await test.step(`Title "${product.name}" and price ${product.price} are visible`, async () => {
        await expect(productPage.title(product.name)).toBeVisible();
        await expect(productPage.price).toHaveText(product.price);
      });

      await test.step('A "Sold Out" indicator is shown', async () => {
        await expect(productPage.soldOutButton).toBeVisible();
      });
    });

    test(`${product.name} cannot be added to the cart`, { tag: '@smoke' }, async ({ productPage }) => {
      await test.step(`Open /products/${product.handle}`, async () => {
        await productPage.open(product.handle);
      });

      await test.step('"Sold Out" button is disabled and there is no "Add to Cart" button', async () => {
        await expect(productPage.soldOutButton).toBeDisabled();
        await expect(productPage.addToCartButton).toHaveCount(0);
      });
    });

    test(`clicking "Sold Out" on ${product.name} leaves the cart unchanged`, async ({ productPage, page }) => {
      await test.step(`Open /products/${product.handle}`, async () => {
        await productPage.open(product.handle);
        await expect(productPage.header.cartLink(0)).toBeVisible();
      });

      await test.step('Click the disabled "Sold Out" button', async () => {
        await productPage.clickSoldOutButton();
      });

      await test.step('Cart counter still shows 0 after a reload', async () => {
        await page.reload();
        await expect(productPage.header.cartLink(0)).toBeVisible();
        await expect(productPage.soldOutButton).toBeDisabled();
      });
    });
  }
});
