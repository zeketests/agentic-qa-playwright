import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import {
  MISSING_PRODUCT_HANDLE,
  MULTI_VARIANT_PRODUCTS,
  NOT_FOUND,
  PRODUCT_DESCRIPTION_START,
  SINGLE_VARIANT_PRODUCT,
} from '@test-data/product-detail';

const greyJacket = SINGLE_VARIANT_PRODUCT;
const [noirJacket] = MULTI_VARIANT_PRODUCTS;

/**
 * KAN-6 · Product detail page
 * Out of scope: none listed. Adding to the cart is covered by KAN-7, sold-out products by KAN-8.
 */
test.describe('KAN-6 · Product detail page', { tag: ['@KAN-6', '@product'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Product');
    await allure.story('KAN-6 · Product detail page');
    await allure.severity('critical');
  });

  test('Grey jacket page shows its title, price, image and description', { tag: '@smoke' }, async ({ productPage, page }) => {
    await test.step(`Open /products/${greyJacket.handle}`, async () => {
      await productPage.open(greyJacket.handle);
    });

    await test.step(`Title "${greyJacket.name}" and price ${greyJacket.price} are visible`, async () => {
      await expect(page).toHaveTitle(`${greyJacket.name} – Sauce Demo`);
      await expect(productPage.title(greyJacket.name)).toBeVisible();
      await expect(productPage.price).toHaveText(greyJacket.price);
    });

    await test.step('Product image is visible', async () => {
      await expect(productPage.image).toBeVisible();
      await expect(productPage.image).toHaveAttribute('src', /\/products\//);
    });

    await test.step('Description is visible', async () => {
      await expect(productPage.description(PRODUCT_DESCRIPTION_START)).toBeVisible();
    });
  });

  test('breadcrumb shows "Home — <product name>" and Home returns to the homepage', async ({ productPage, page }) => {
    await test.step(`Open "${greyJacket.name}"`, async () => {
      await productPage.open(greyJacket.handle);
    });

    await test.step(`Breadcrumb reads "Home — ${greyJacket.name}"`, async () => {
      await expect(productPage.breadcrumb.root).toHaveText(new RegExp(`^\\s*Home\\s*—\\s*${greyJacket.name}\\s*$`));
      await expect(productPage.breadcrumb.link('Home')).toBeVisible();
      await expect(productPage.breadcrumb.link(greyJacket.name)).toBeVisible();
    });

    await test.step('Click "Home" in the breadcrumb', async () => {
      await productPage.breadcrumb.navigateTo('Home');
    });

    await test.step('Homepage opens', async () => {
      await expect(page).toHaveURL(/\/$/);
    });
  });

  test(`${noirJacket.name} offers Size (S, M, L) and Color (Blue, Red)`, { tag: '@smoke' }, async ({ productPage }) => {
    await test.step(`Open "${noirJacket.name}"`, async () => {
      await productPage.open(noirJacket.handle);
    });

    for (const [option, values] of Object.entries(noirJacket.options)) {
      await test.step(`${option} offers ${values.join(', ')}`, async () => {
        await expect(productPage.option(option)).toBeEnabled();
        await expect(productPage.optionChoices(option)).toHaveText([...values]);
      });
    }
  });

  for (const product of MULTI_VARIANT_PRODUCTS) {
    const variant = Object.values(product.otherVariant).join(' / ');

    test(`selecting ${variant} on "${product.name}" updates the options and keeps ${product.price}`, async ({
      productPage,
    }) => {
      await test.step(`Open "${product.name}": price ${product.price}`, async () => {
        await productPage.open(product.handle);
        await expect(productPage.price).toHaveText(product.price);
      });

      await test.step(`Select ${variant}`, async () => {
        await productPage.selectVariant(product.otherVariant);
      });

      await test.step(`Selected options are ${variant} and the price is still ${product.price}`, async () => {
        for (const [option, value] of Object.entries(product.otherVariant)) {
          await expect(productPage.option(option)).toHaveValue(value);
        }
        await expect(productPage.price).toHaveText(product.price);
      });
    });
  }

  for (const product of [greyJacket, ...MULTI_VARIANT_PRODUCTS]) {
    test(`"Add to Cart" is visible and enabled on "${product.name}"`, async ({ productPage }) => {
      await test.step(`Open "${product.name}"`, async () => {
        await productPage.open(product.handle);
      });

      await test.step('"Add to Cart" is visible and enabled', async () => {
        await expect(productPage.addToCartButton).toBeVisible();
        await expect(productPage.addToCartButton).toBeEnabled();
      });
    });
  }

  test('a non-existent product URL shows the 404 page', async ({ productPage, notFoundPage, page }) => {
    let status: number | undefined;

    await test.step(`Open /products/${MISSING_PRODUCT_HANDLE}`, async () => {
      status = await productPage.open(MISSING_PRODUCT_HANDLE);
    });

    await test.step('Store answers 404 Not Found, not a server error', async () => {
      expect(status).toBe(404);
      await expect(page).toHaveTitle(NOT_FOUND.title);
    });

    await test.step('Not-found page is shown with a link back to the homepage', async () => {
      await expect(notFoundPage.heading).toBeVisible();
      await expect(notFoundPage.statusHeading).toBeVisible();
      await expect(notFoundPage.breadcrumb.link(NOT_FOUND.breadcrumb)).toBeVisible();
      await expect(notFoundPage.homepageLink).toHaveAttribute('href', '/');
    });
  });
});
