import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import type { ProductPage } from '@pages';
import { CART_PRODUCTS, NOIR_JACKET_VARIANT } from '@test-data/cart';
import { formatPrice, parsePrice } from '@utils/price';

const { greyJacket, noirJacket, stripedTop } = CART_PRODUCTS;

/**
 * Every test here adds products, so all run locally only: after a few add-to-cart calls, Cloudflare answers the CI
 * runner with 429 "challenge" and blocks every later test in the run. CI skips @local-only (see test-suite.yml).
 */
const LOCAL_ONLY = '@local-only';

/** Opens each product page and clicks "Add to Cart" once per entry, so a repeated product is added again. */
async function addToCart(productPage: ProductPage, ...products: { name: string; handle: string }[]): Promise<void> {
  for (const product of products) {
    await test.step(`Add "${product.name}" to the cart`, async () => {
      await productPage.open(product.handle);
      await productPage.addToCart();
    });
  }
}

/**
 * KAN-7 · Add product to cart
 * The preview stays empty after "Add to Cart" until the page loads again (KAN-19), so the passing tests open it after
 * a page load, and one test.fail() covers the preview right after adding.
 * Out of scope: none listed. Changing quantities and removing lines on /cart are covered by KAN-9.
 */
test.describe('KAN-7 · Add product to cart', { tag: ['@KAN-7', '@cart', LOCAL_ONLY] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Cart');
    await allure.story('KAN-7 · Add product to cart');
    await allure.severity('blocker');
  });

  test('adding Grey jacket to an empty cart updates the header counter and the cart preview', { tag: '@smoke' }, async ({
    productPage,
    page,
  }) => {
    const { cartPreview } = productPage.header;

    await test.step(`Open "${greyJacket.name}" with an empty cart`, async () => {
      await productPage.open(greyJacket.handle);
      await expect(productPage.header.cartLink(0)).toBeVisible();
    });

    await test.step('Click "Add to Cart"', async () => {
      await productPage.addToCart();
    });

    await test.step('Header shows "My Cart (1)"', async () => {
      await expect(productPage.header.cartLink(1)).toBeVisible();
    });

    await test.step(`After a page load, the cart preview lists "${greyJacket.name}": 1 x ${greyJacket.price}`, async () => {
      await page.reload();
      await productPage.header.openMiniCart();
      await expect(cartPreview.lines).toHaveCount(1);
      await expect(cartPreview.lineQuantity(greyJacket.name)).toHaveValue('1');
      await expect(cartPreview.linePrice(greyJacket.name)).toHaveText(greyJacket.price);
      await expect(cartPreview.lineTotal(greyJacket.name)).toHaveText(greyJacket.price);
    });
  });

  test(
    'the cart preview lists the added product right after "Add to Cart", without a page load',
    { annotation: { type: 'issue', description: 'KAN-19: the cart preview stays empty after Add to Cart until the page is reloaded' } },
    async ({ productPage }) => {
      test.fail();
      const { cartPreview } = productPage.header;

      await test.step(`Open "${greyJacket.name}" and click "Add to Cart"`, async () => {
        await productPage.open(greyJacket.handle);
        await productPage.addToCart();
        await expect(productPage.header.cartLink(1)).toBeVisible();
      });

      await test.step('Open the cart preview on the same page', async () => {
        await productPage.header.openMiniCart();
      });

      await test.step(`The preview lists "${greyJacket.name}": 1 x ${greyJacket.price}`, async () => {
        await expect(cartPreview.lines).toHaveCount(1);
        await expect(cartPreview.lineQuantity(greyJacket.name)).toHaveValue('1');
        await expect(cartPreview.linePrice(greyJacket.name)).toHaveText(greyJacket.price);
      });
    },
  );

  test('adding the same product again raises its quantity to 2 instead of adding a line', { tag: '@smoke' }, async ({
    productPage,
    cartPage,
  }) => {
    const { cartPreview } = cartPage.header;
    const doubled = formatPrice(parsePrice(greyJacket.price) * 2);

    await addToCart(productPage, greyJacket, greyJacket);

    await test.step('Header shows "My Cart (2)"', async () => {
      await expect(productPage.header.cartLink(2)).toBeVisible();
    });

    await test.step(`Cart preview has one "${greyJacket.name}" line with quantity 2 and line total ${doubled}`, async () => {
      await cartPage.goto();
      await cartPage.header.openMiniCart();
      await expect(cartPreview.lines).toHaveCount(1);
      await expect(cartPreview.lineQuantity(greyJacket.name)).toHaveValue('2');
      await expect(cartPreview.lineTotal(greyJacket.name)).toHaveText(doubled);
    });

    await test.step(`Cart total is ${doubled}`, async () => {
      await expect(cartPage.lines).toHaveCount(1);
      await expect(cartPage.total).toHaveText(`Total ${doubled}`);
    });
  });

  test('adding a different product creates a new line and the counter shows the total quantity', async ({
    productPage,
    page,
  }) => {
    const { cartPreview } = productPage.header;

    await addToCart(productPage, greyJacket, greyJacket, stripedTop);

    await test.step('Header shows "My Cart (3)": 2 Grey jacket + 1 Striped top', async () => {
      await expect(productPage.header.cartLink(3)).toBeVisible();
    });

    await test.step(`Cart preview has two lines: "${greyJacket.name}" x 2 and "${stripedTop.name}" x 1`, async () => {
      await page.reload();
      await productPage.header.openMiniCart();
      await expect(cartPreview.lines).toHaveCount(2);
      await expect(cartPreview.lineQuantity(greyJacket.name)).toHaveValue('2');
      await expect(cartPreview.lineQuantity(stripedTop.name)).toHaveValue('1');
      await expect(cartPreview.linePrice(stripedTop.name)).toHaveText(stripedTop.price);
    });
  });

  test(`adding Noir jacket in ${NOIR_JACKET_VARIANT.title} adds that exact variant`, async ({ productPage, page }) => {
    const { cartPreview } = productPage.header;
    const lineName = `${noirJacket.name} - ${NOIR_JACKET_VARIANT.title}`;

    await test.step(`Open "${noirJacket.name}" and pick ${NOIR_JACKET_VARIANT.title}`, async () => {
      await productPage.open(noirJacket.handle);
      await productPage.selectVariant(NOIR_JACKET_VARIANT.options);
    });

    await test.step('Click "Add to Cart"', async () => {
      await productPage.addToCart();
      await expect(productPage.header.cartLink(1)).toBeVisible();
    });

    await test.step(`Cart preview line is "${lineName}" at ${noirJacket.price}`, async () => {
      await page.reload();
      await productPage.header.openMiniCart();
      await expect(cartPreview.lines).toHaveCount(1);
      await expect(cartPreview.lineName(noirJacket.name)).toHaveText(lineName);
      await expect(cartPreview.linePrice(noirJacket.name)).toHaveText(noirJacket.price);
    });
  });

  test('the cart keeps its contents on other pages and after a reload', async ({ productPage, catalogPage, page }) => {
    const { cartPreview } = catalogPage.header;

    await addToCart(productPage, greyJacket);

    await test.step('Go to the catalog: header shows "My Cart (1)" and the preview lists the product', async () => {
      await catalogPage.goto();
      await expect(catalogPage.header.cartLink(1)).toBeVisible();
      await catalogPage.header.openMiniCart();
      await expect(cartPreview.lines).toHaveCount(1);
      await expect(cartPreview.lineQuantity(greyJacket.name)).toHaveValue('1');
    });

    await test.step('Reload: header still shows "My Cart (1)" and the preview still lists the product', async () => {
      await page.reload();
      await expect(catalogPage.header.cartLink(1)).toBeVisible();
      await catalogPage.header.openMiniCart();
      await expect(cartPreview.lines).toHaveCount(1);
      await expect(cartPreview.lineQuantity(greyJacket.name)).toHaveValue('1');
    });
  });
});
