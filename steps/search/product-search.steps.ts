import type { DataTable } from 'playwright-bdd';
import { expect } from '@fixtures';
import { Given, Then, When } from '@fixtures/bdd';

Given('I am on the search page', async ({ searchPage }) => {
  await searchPage.goto();
});

When('I search for {string}', async ({ searchPage, page }, term: string) => {
  await searchPage.header.search(term);
  await expect(page).toHaveURL((url) => url.pathname === '/search' && url.searchParams.get('q') === term);
});

Then('I see the results summary for {string}', async ({ searchPage }, term: string) => {
  await expect(searchPage.heading).toBeVisible();
  await expect(searchPage.resultsSummary(term)).toBeVisible();
});

Then('the results list only these products:', async ({ searchPage }, table: DataTable) => {
  const products = table.hashes();
  await expect(searchPage.results.names).toHaveText(products.map((p) => p.name));
  for (const product of products) {
    await expect(searchPage.results.price(product.name)).toHaveText(product.price);
  }
});
