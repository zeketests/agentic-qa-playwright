import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import type { ProductPage } from '@pages';
import { CART_PRODUCTS, EMPTY_CART_MESSAGE, INVALID_QUANTITIES, ORDER_NOTE } from '@test-data/cart';
import { formatPrice, parsePrice } from '@utils/price';

const { greyJacket, noirJacket } = CART_PRODUCTS;

/**
 * Tests that add products run locally only: after a few add-to-cart calls, Cloudflare answers the CI runner with
 * 429 "challenge" and blocks every later test in the run. CI skips @local-only (see test-suite.yml).
 */
const LOCAL_ONLY = '@local-only';

/** Adds one of each product to the cart through its product page. */
async function addToCart(productPage: ProductPage, ...products: { name: string; handle: string }[]): Promise<void> {
  for (const product of products) {
    await test.step(`Add "${product.name}" to the cart`, async () => {
      await productPage.open(product.handle);
      await productPage.addToCart();
    });
  }
}

/**
 * KAN-9 · Cart management: update quantity, remove items and totals
 * Out of scope: none listed. Checkout itself is covered by KAN-10.
 */
test.describe('KAN-9 · Cart management: update quantity, remove items and totals', { tag: ['@KAN-9', '@cart'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Cart');
    await allure.story('KAN-9 · Cart management: update quantity, remove items and totals');
    await allure.severity('blocker');
  });

  test('cart shows the line with name, unit price, quantity, line total and cart total', { tag: ['@smoke', LOCAL_ONLY] }, async ({
    productPage,
    cartPage,
  }) => {
    await addToCart(productPage, greyJacket);

    await test.step('Open /cart', async () => {
      await cartPage.goto();
      await expect(cartPage.heading).toBeVisible();
    });

    await test.step(`Line shows ${greyJacket.name}, ${greyJacket.price}, Qty 1 and line total ${greyJacket.price}`, async () => {
      await expect(cartPage.lines).toHaveCount(1);
      await expect(cartPage.lineName(greyJacket.name)).toContainText(greyJacket.name);
      await expect(cartPage.linePrice(greyJacket.name)).toHaveText(greyJacket.price);
      await expect(cartPage.lineQuantity(greyJacket.name)).toHaveValue('1');
      await expect(cartPage.lineTotal(greyJacket.name)).toHaveText(greyJacket.price);
    });

    await test.step(`Cart total is ${greyJacket.price}`, async () => {
      await expect(cartPage.total).toHaveText(`Total ${greyJacket.price}`);
    });
  });

  test('updating the quantity to 3 updates the line total, cart total and header counter', { tag: ['@smoke', LOCAL_ONLY] }, async ({
    productPage,
    cartPage,
  }) => {
    const expectedTotal = formatPrice(parsePrice(greyJacket.price) * 3);
    await addToCart(productPage, greyJacket);

    await test.step('Open /cart', async () => {
      await cartPage.goto();
      await expect(cartPage.header.cartLink(1)).toBeVisible();
    });

    await test.step('Set the quantity to 3 and click "Update"', async () => {
      await cartPage.setQuantity(greyJacket.name, '3');
      await cartPage.update();
    });

    await test.step(`Line total and cart total are ${expectedTotal}, header shows "My Cart (3)"`, async () => {
      await expect(cartPage.lineQuantity(greyJacket.name)).toHaveValue('3');
      await expect(cartPage.lineTotal(greyJacket.name)).toHaveText(expectedTotal);
      await expect(cartPage.total).toHaveText(`Total ${expectedTotal}`);
      await expect(cartPage.header.cartLink(3)).toBeVisible();
    });
  });

  test('setting the quantity to 0 and clicking "Update" removes the line', { tag: LOCAL_ONLY }, async ({ productPage, cartPage }) => {
    await addToCart(productPage, greyJacket, noirJacket);

    await test.step('Open /cart with two lines', async () => {
      await cartPage.goto();
      await expect(cartPage.lines).toHaveCount(2);
    });

    await test.step(`Set the "${noirJacket.name}" quantity to 0 and click "Update"`, async () => {
      await cartPage.setQuantity(noirJacket.name, '0');
      await cartPage.update();
    });

    await test.step(`"${noirJacket.name}" is removed, "${greyJacket.name}" remains`, async () => {
      await expect(cartPage.line(noirJacket.name)).toHaveCount(0);
      await expect(cartPage.lines).toHaveCount(1);
      await expect(cartPage.line(greyJacket.name)).toBeVisible();
      await expect(cartPage.total).toHaveText(`Total ${greyJacket.price}`);
      await expect(cartPage.header.cartLink(1)).toBeVisible();
    });
  });

  test('clicking remove ("x") removes the line', { tag: LOCAL_ONLY }, async ({ productPage, cartPage }) => {
    await addToCart(productPage, greyJacket, noirJacket);

    await test.step('Open /cart with two lines', async () => {
      await cartPage.goto();
      await expect(cartPage.lines).toHaveCount(2);
    });

    await test.step(`Click "x" on "${greyJacket.name}"`, async () => {
      await cartPage.remove(greyJacket.name);
    });

    await test.step(`"${greyJacket.name}" is removed, "${noirJacket.name}" remains`, async () => {
      await expect(cartPage.line(greyJacket.name)).toHaveCount(0);
      await expect(cartPage.lines).toHaveCount(1);
      await expect(cartPage.line(noirJacket.name)).toBeVisible();
      await expect(cartPage.total).toHaveText(`Total ${noirJacket.price}`);
      await expect(cartPage.header.cartLink(1)).toBeVisible();
    });
  });

  test('with multiple lines, the cart total equals the sum of the line totals', { tag: LOCAL_ONLY }, async ({ productPage, cartPage }) => {
    await addToCart(productPage, greyJacket, noirJacket);

    await test.step('Open /cart and set "Grey jacket" to 2', async () => {
      await cartPage.goto();
      await cartPage.setQuantity(greyJacket.name, '2');
      await cartPage.update();
    });

    await test.step('Each line total is unit price × quantity', async () => {
      await expect(cartPage.lines).toHaveCount(2);
      await expect(cartPage.lineTotal(greyJacket.name)).toHaveText(formatPrice(parsePrice(greyJacket.price) * 2));
      await expect(cartPage.lineTotal(noirJacket.name)).toHaveText(noirJacket.price);
    });

    await test.step('Cart total equals the sum of the line totals', async () => {
      const lineTotals = await cartPage.lineTotals.allTextContents();
      const sum = lineTotals.reduce((total, text) => total + parsePrice(text), 0);
      expect(sum).toBe(parsePrice(greyJacket.price) * 2 + parsePrice(noirJacket.price));
      await expect(cartPage.total).toHaveText(`Total ${formatPrice(sum)}`);
    });
  });

  for (const quantity of INVALID_QUANTITIES) {
    test(`an invalid quantity ("${quantity}") is rejected and the cart keeps working`, { tag: LOCAL_ONLY }, async ({
      productPage,
      cartPage,
      page,
    }) => {
      await addToCart(productPage, greyJacket);

      await test.step('Open /cart', async () => {
        await cartPage.goto();
      });

      await test.step(`Set the quantity to "${quantity}" and click "Update"`, async () => {
        await cartPage.setQuantity(greyJacket.name, quantity);
        await cartPage.update();
      });

      await test.step('Cart is unchanged: Qty 1, totals and header counter as before', async () => {
        await expect(page).toHaveURL(/\/cart$/);
        await expect(cartPage.lineQuantity(greyJacket.name)).toHaveValue('1');
        await expect(cartPage.lineTotal(greyJacket.name)).toHaveText(greyJacket.price);
        await expect(cartPage.total).toHaveText(`Total ${greyJacket.price}`);
        await expect(cartPage.header.cartLink(1)).toBeVisible();
      });

      await test.step('A valid quantity still updates the cart afterwards', async () => {
        await cartPage.setQuantity(greyJacket.name, '2');
        await cartPage.update();
        await expect(cartPage.lineQuantity(greyJacket.name)).toHaveValue('2');
        await expect(cartPage.header.cartLink(2)).toBeVisible();
      });
    });
  }

  test('an empty cart shows the empty message and a "Continue Shopping" link to the catalog', async ({
    cartPage,
    page,
  }) => {
    await test.step('Open /cart with an empty cart', async () => {
      await cartPage.goto();
    });

    await test.step(`"${EMPTY_CART_MESSAGE}" is shown with no lines`, async () => {
      await expect(cartPage.emptyMessage).toBeVisible();
      await expect(cartPage.lines).toHaveCount(0);
      await expect(cartPage.header.cartLink(0)).toBeVisible();
    });

    await test.step('"Continue Shopping" links to /collections/all', async () => {
      await expect(cartPage.emptyContinueShoppingLink).toHaveAttribute('href', '/collections/all');
      await cartPage.emptyContinueShoppingLink.click();
      await expect(page).toHaveURL(/\/collections\/all$/);
    });
  });

  test('the order note is kept after clicking "Update"', { tag: LOCAL_ONLY }, async ({ productPage, cartPage }) => {
    await addToCart(productPage, greyJacket);

    await test.step('Open /cart', async () => {
      await cartPage.goto();
    });

    await test.step(`Type the note "${ORDER_NOTE}" and click "Update"`, async () => {
      await cartPage.setNote(ORDER_NOTE);
      await cartPage.update();
    });

    await test.step('The note is still there after the page reloads', async () => {
      await expect(cartPage.noteInput).toHaveValue(ORDER_NOTE);
    });
  });

  test('"« Continue Shopping" takes me back to the catalog', { tag: LOCAL_ONLY }, async ({ productPage, cartPage, catalogPage, page }) => {
    await addToCart(productPage, greyJacket);

    await test.step('Open /cart', async () => {
      await cartPage.goto();
    });

    await test.step('Click "« Continue Shopping"', async () => {
      await cartPage.continueShopping();
    });

    await test.step('The catalog is shown', async () => {
      await expect(page).toHaveURL(/\/collections\/all$/);
      await expect(catalogPage.heading).toBeVisible();
    });
  });
});
