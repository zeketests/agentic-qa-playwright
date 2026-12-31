import type { DataTable } from 'playwright-bdd';
import { expect } from '@fixtures';
import { Then, When } from '@fixtures/bdd';

When('I open the cart page', async ({ cartPage }) => {
  await cartPage.goto();
  await expect(cartPage.heading).toBeVisible();
});

When('I update the {string} quantity to {string}', async ({ cartPage }, product: string, quantity: string) => {
  await cartPage.setQuantity(product, quantity);
  await cartPage.update();
});

When('I remove {string} from the cart', async ({ cartPage }, product: string) => {
  await cartPage.remove(product);
});

When('I update the order note to {string}', async ({ cartPage }, note: string) => {
  await cartPage.setNote(note);
  await cartPage.update();
});

When('I continue shopping', async ({ cartPage }) => {
  await cartPage.continueShopping();
});

When('I continue shopping from the empty cart', async ({ cartPage }) => {
  await cartPage.emptyContinueShoppingLink.click();
});

Then('the cart has {int} lines', async ({ cartPage }, count: number) => {
  await expect(cartPage.lines).toHaveCount(count);
});

Then('the cart lists only these products:', async ({ cartPage }, table: DataTable) => {
  const lines = table.hashes();
  await expect(cartPage.lines).toHaveCount(lines.length);
  for (const line of lines) {
    await expect(cartPage.lineName(line.product)).toContainText(line.product);
    await expect(cartPage.linePrice(line.product)).toHaveText(line.price);
    await expect(cartPage.lineQuantity(line.product)).toHaveValue(line.quantity);
    await expect(cartPage.lineTotal(line.product)).toHaveText(line.total);
  }
});

Then('the cart total is {string}', async ({ cartPage }, total: string) => {
  await expect(cartPage.total).toHaveText(`Total ${total}`);
});

Then('I am still on the cart page', async ({ page }) => {
  await expect(page).toHaveURL(/\/cart$/);
});

Then('I see that my cart is empty', async ({ cartPage }) => {
  await expect(cartPage.emptyMessage).toBeVisible();
  await expect(cartPage.lines).toHaveCount(0);
});

Then('the order note is {string}', async ({ cartPage }, note: string) => {
  await expect(cartPage.noteInput).toHaveValue(note);
});

Then('I am on the catalog page', async ({ catalogPage, page }) => {
  await expect(page).toHaveURL(/\/collections\/all$/);
  await expect(catalogPage.heading).toBeVisible();
});
