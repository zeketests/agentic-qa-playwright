import type { DataTable } from 'playwright-bdd';
import { expect } from '@fixtures';
import { Given, Then, When } from '@fixtures/bdd';
import { productHandle } from '@utils/products';

Given('I am on the {string} product page', async ({ productPage }, product: string) => {
  await productPage.open(productHandle(product));
});

/** Adds one unit per row, so a repeated product is added again. */
Given('I have added these products to the cart:', async ({ productPage }, table: DataTable) => {
  for (const { product } of table.hashes()) {
    await productPage.open(productHandle(product));
    await productPage.addToCart();
  }
});

When('I choose {string} as the {string}', async ({ productPage }, value: string, option: string) => {
  await productPage.selectVariant({ [option]: value });
});

When('I add the product to the cart', async ({ productPage }) => {
  await productPage.addToCart();
});

When('I reload the page', async ({ page }) => {
  await page.reload();
});

When('I go to the catalog', async ({ catalogPage }) => {
  await catalogPage.goto();
});

When('I open the cart preview', async ({ cartPage }) => {
  await cartPage.header.openMiniCart();
});

Then('the header cart counter shows {int}', async ({ cartPage }, count: number) => {
  await expect(cartPage.header.cartLink(count)).toBeVisible();
});

Then('the cart preview lists only these products:', async ({ cartPage }, table: DataTable) => {
  const { cartPreview } = cartPage.header;
  const lines = table.hashes();
  await expect(cartPreview.lines).toHaveCount(lines.length);
  for (const line of lines) {
    await expect(cartPreview.linePrice(line.product)).toHaveText(line.price);
    await expect(cartPreview.lineQuantity(line.product)).toHaveValue(line.quantity);
    await expect(cartPreview.lineTotal(line.product)).toHaveText(line.total);
  }
});

Then('the cart preview names the {string} line {string}', async ({ cartPage }, product: string, lineName: string) => {
  await expect(cartPage.header.cartPreview.lineName(product)).toHaveText(lineName);
});
