import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { NO_MATCH_TERM, SEARCH_RESULTS } from '@test-data/search';

/**
 * KAN-11 · [Sauce Demo] Product search
 * Out of scope: none listed.
 */
test.describe('KAN-11 · Product search', { tag: ['@KAN-11', '@search'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Search');
    await allure.story('KAN-11 · Product search');
    await allure.severity('critical');
  });

  test('search page shows a search input and a submit button', async ({ searchPage, page }) => {
    await test.step('Open /search', async () => {
      await searchPage.goto();
      await expect(page).toHaveURL(/\/search$/);
    });

    await test.step('The search input and the submit button are visible', async () => {
      await expect(searchPage.heading).toBeVisible();
      await expect(searchPage.header.searchInput).toBeVisible();
      await expect(searchPage.header.searchButton).toBeVisible();
    });
  });

  for (const term of ['jacket', 'sandals'] as const) {
    const expected = SEARCH_RESULTS[term];
    const tag = term === 'jacket' ? ['@smoke'] : [];

    test(`searching for "${term}" lists only the matching products`, { tag }, async ({ searchPage, page }) => {
      await test.step('Open /search', async () => {
        await searchPage.goto();
      });

      await test.step(`Search for "${term}"`, async () => {
        await searchPage.header.search(term);
        await expect(page).toHaveURL(new RegExp(`/search\\?.*q=${term}`));
      });

      await test.step(`Results show "Showing results for ${term}"`, async () => {
        await expect(searchPage.heading).toBeVisible();
        await expect(searchPage.resultsSummary(term)).toBeVisible();
      });

      await test.step(`Results list ${expected.map((p) => `${p.name} (${p.price})`).join(' and ')} only`, async () => {
        await expect(searchPage.results.names).toHaveText(expected.map((p) => p.name));
        for (const product of expected) {
          await expect(searchPage.results.price(product.name)).toHaveText(product.price);
        }
      });
    });
  }

  test('search is case-insensitive', async ({ searchPage, page }) => {
    const expected = SEARCH_RESULTS.jacket.map((p) => p.name);

    await test.step('Open /search', async () => {
      await searchPage.goto();
    });

    await test.step('Search for "JACKET"', async () => {
      await searchPage.header.search('JACKET');
      await expect(page).toHaveURL(/\/search\?.*q=JACKET/);
    });

    await test.step('Results are the same as for "jacket"', async () => {
      await expect(searchPage.resultsSummary('JACKET')).toBeVisible();
      await expect(searchPage.results.names).toHaveText(expected);
    });
  });

  test('a term with no matches shows a "no results" message', async ({ searchPage, page }) => {
    await test.step('Open /search', async () => {
      await searchPage.goto();
    });

    await test.step(`Search for "${NO_MATCH_TERM}"`, async () => {
      await searchPage.header.search(NO_MATCH_TERM);
      await expect(page).toHaveURL(new RegExp(`/search\\?.*q=${NO_MATCH_TERM}`));
    });

    await test.step(`"No results found for ${NO_MATCH_TERM}" is shown and no products are listed`, async () => {
      await expect(searchPage.noResultsMessage(NO_MATCH_TERM)).toBeVisible();
      await expect(searchPage.results.cards).toHaveCount(0);
    });
  });

  test('submitting an empty search does not cause an error', async ({ searchPage, page }) => {
    await test.step('Open /search', async () => {
      await searchPage.goto();
    });

    await test.step('Submit the search form with an empty input', async () => {
      await searchPage.header.search('');
      await expect(page).toHaveURL(/\/search\?.*q=$/);
    });

    await test.step('The search page loads with the "No search performed" message and no results', async () => {
      await expect(searchPage.heading).toBeVisible();
      await expect(searchPage.noSearchMessage).toBeVisible();
      await expect(searchPage.results.cards).toHaveCount(0);
    });
  });

  test('clicking a result opens the product detail page', { tag: '@smoke' }, async ({ searchPage, productPage, page }) => {
    const product = SEARCH_RESULTS.jacket[1];

    await test.step('Search for "jacket"', async () => {
      await searchPage.goto();
      await searchPage.header.search('jacket');
      await expect(searchPage.resultsSummary('jacket')).toBeVisible();
    });

    await test.step(`Open "${product.name}"`, async () => {
      await searchPage.results.open(product.name);
    });

    await test.step('Product detail page shows the product', async () => {
      await expect(page).toHaveURL(new RegExp(`/products/${product.handle}(\\?|$)`));
      await expect(productPage.title(product.name)).toBeVisible();
      await expect(productPage.price).toHaveText(product.price);
    });
  });
});
