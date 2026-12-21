import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import type { ProductPage } from '@pages';
import { EMPTY_CART_MESSAGE } from '@test-data/cart';
import { CHECKOUT_CART } from '@test-data/checkout';

/**
 * Tests that add products run locally only: after a few add-to-cart calls, Cloudflare answers the CI runner with
 * 429 "challenge" and blocks every later test in the run. CI skips @local-only (see test-suite.yml).
 */
const LOCAL_ONLY = '@local-only';

/** The Shopify-hosted checkout of a cart: /checkouts/cn/<token>/<locale>. */
const CHECKOUT_URL = /\/checkouts\/[^/]+\/[^/?]+/;
/** The checkout is a redirect to another app on the same domain, slower than storefront pages. */
const CHECKOUT_TIMEOUT = 15_000;

/** Builds the KAN-10 cart (Grey jacket x1 + Noir jacket S / Blue x1) through the product pages. */
async function addCheckoutCart(productPage: ProductPage): Promise<void> {
  for (const line of CHECKOUT_CART.lines) {
    await test.step(`Add "${line.name}" (${line.variant}) to the cart`, async () => {
      await productPage.open(line.handle);
      await productPage.addToCart();
    });
  }
}

/**
 * KAN-10 · Proceed to checkout from cart
 * Out of scope: placing a real order or payment. Tests stop at the checkout page.
 */
test.describe('KAN-10 · Proceed to checkout from cart', { tag: ['@KAN-10', '@checkout'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Checkout');
    await allure.story('KAN-10 · Proceed to checkout from cart');
    await allure.severity('critical');
  });

  test('"Check Out" on /cart redirects to the checkout with the same products, variants, quantities and subtotal', {
    tag: ['@smoke', LOCAL_ONLY],
  }, async ({ productPage, cartPage, checkoutPage, page }) => {
    await addCheckoutCart(productPage);

    await test.step('Open /cart', async () => {
      await cartPage.goto();
      await expect(cartPage.lines).toHaveCount(CHECKOUT_CART.lines.length);
      await expect(cartPage.total).toHaveText(`Total ${CHECKOUT_CART.subtotal}`);
    });

    await test.step('Click "Check Out"', async () => {
      await cartPage.checkOut();
    });

    await test.step('Redirected to the Shopify checkout page', async () => {
      await expect(page).toHaveURL(CHECKOUT_URL, { timeout: CHECKOUT_TIMEOUT });
      await expect(checkoutPage.heading).toBeVisible();
      await expect(checkoutPage.orderSummary).toBeVisible();
    });

    await test.step('Order summary shows the cart lines', async () => {
      await expect(checkoutPage.lines).toHaveCount(CHECKOUT_CART.lines.length);
      for (const line of CHECKOUT_CART.lines) {
        await expect(checkoutPage.line(line.name)).toContainText(line.variant);
        await expect(checkoutPage.lineQuantity(line.name)).toHaveText(line.quantity);
        await expect(checkoutPage.linePrice(line.name)).toHaveText(line.price);
      }
    });

    await test.step(`Subtotal is ${CHECKOUT_CART.subtotal} (${CHECKOUT_CART.itemCount} items)`, async () => {
      await expect(checkoutPage.subtotal).toHaveText(CHECKOUT_CART.subtotal);
    });
  });

  test('the header "Check Out" link leads to the checkout via the cart', { tag: LOCAL_ONLY }, async ({
    productPage,
    cartPage,
    checkoutPage,
    homePage,
    page,
  }) => {
    await addCheckoutCart(productPage);

    await test.step('Click "Check Out" in the header of the homepage', async () => {
      await homePage.goto();
      await homePage.header.checkOut();
    });

    await test.step('Lands on /cart with the cart contents', async () => {
      await expect(page).toHaveURL(/\/cart$/);
      await expect(cartPage.heading).toBeVisible();
      await expect(cartPage.lines).toHaveCount(CHECKOUT_CART.lines.length);
    });

    await test.step('Click "Check Out" on the cart', async () => {
      await cartPage.checkOut();
    });

    await test.step('Redirected to the checkout with the cart subtotal', async () => {
      await expect(page).toHaveURL(CHECKOUT_URL, { timeout: CHECKOUT_TIMEOUT });
      await expect(checkoutPage.lines).toHaveCount(CHECKOUT_CART.lines.length);
      await expect(checkoutPage.subtotal).toHaveText(CHECKOUT_CART.subtotal);
    });
  });

  test('returning from the checkout to the store keeps the cart contents', { tag: LOCAL_ONLY }, async ({
    productPage,
    cartPage,
    checkoutPage,
    page,
  }) => {
    await addCheckoutCart(productPage);

    await test.step('Open /cart and click "Check Out"', async () => {
      await cartPage.goto();
      await cartPage.checkOut();
      await expect(page).toHaveURL(CHECKOUT_URL, { timeout: CHECKOUT_TIMEOUT });
      await expect(checkoutPage.lines).toHaveCount(CHECKOUT_CART.lines.length);
    });

    await test.step('Click "Cart" in the checkout header', async () => {
      await checkoutPage.returnToCart();
    });

    await test.step(`Back on /cart with the same lines, total ${CHECKOUT_CART.subtotal} and "My Cart (${CHECKOUT_CART.itemCount})"`, async () => {
      await expect(page).toHaveURL(/\/cart$/, { timeout: CHECKOUT_TIMEOUT });
      await expect(cartPage.lines).toHaveCount(CHECKOUT_CART.lines.length);
      for (const line of CHECKOUT_CART.lines) {
        await expect(cartPage.lineQuantity(line.name)).toHaveValue(line.quantity);
        await expect(cartPage.lineTotal(line.name)).toHaveText(line.price);
      }
      await expect(cartPage.total).toHaveText(`Total ${CHECKOUT_CART.subtotal}`);
      await expect(cartPage.header.cartLink(CHECKOUT_CART.itemCount)).toBeVisible();
    });
  });

  test('an empty cart has no "Check Out" button', { tag: '@smoke' }, async ({ cartPage }) => {
    await test.step('Open /cart with an empty cart', async () => {
      await cartPage.goto();
    });

    await test.step(`"${EMPTY_CART_MESSAGE}" is shown, with no "Check Out"`, async () => {
      await expect(cartPage.emptyMessage).toBeVisible();
      await expect(cartPage.checkOutButton).toBeHidden();
    });
  });

  test('the header "Check Out" link with an empty cart stops at the empty cart', async ({ homePage, cartPage, page }) => {
    await test.step('Click "Check Out" in the header of the homepage', async () => {
      await homePage.goto();
      await homePage.header.checkOut();
    });

    await test.step('Lands on the empty /cart, with no "Check Out" button', async () => {
      await expect(page).toHaveURL(/\/cart$/);
      await expect(cartPage.emptyMessage).toBeVisible();
      await expect(cartPage.checkOutButton).toBeHidden();
    });
  });

  test('opening /checkout directly with an empty cart redirects to the homepage', async ({ checkoutPage, homePage, page }) => {
    await test.step('Open /checkout with an empty cart', async () => {
      await checkoutPage.goto();
    });

    await test.step('Redirected to the homepage, no checkout page', async () => {
      await expect(page).toHaveURL(/\/$/, { timeout: CHECKOUT_TIMEOUT });
      await expect(homePage.header.cartLink(0)).toBeVisible();
      await expect(checkoutPage.heading).toBeHidden();
    });
  });
});
