import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { CATALOG, CATALOG_PRODUCTS } from '@test-data/storefront';

// Price headings carry trailing markup whitespace ("£45.00 "), which a regex match does not normalize.
const PRICE_FORMAT = /^\s*£\d+\.\d{2}\s*$/;

/**
 * KAN-5 · [Sauce Demo] Product catalog listing page
 * Out of scope: none listed.
 */
test.describe('KAN-5 · Product catalog listing page', { tag: ['@KAN-5', '@catalog'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Catalog');
    await allure.story('KAN-5 · Product catalog listing page');
    await allure.severity('critical');
  });

  test('catalog page has the "Products" title, heading and breadcrumb', { tag: '@smoke' }, async ({ catalogPage, page }) => {
    await test.step('Open /collections/all', async () => {
      await catalogPage.goto();
    });

    await test.step(`Page title is "${CATALOG.title}" and the "${CATALOG.heading}" heading is visible`, async () => {
      await expect(page).toHaveTitle(CATALOG.title);
      await expect(catalogPage.heading).toBeVisible();
    });

    await test.step(`Breadcrumb reads "${CATALOG.breadcrumb.join(' — ')}"`, async () => {
      for (const crumb of CATALOG.breadcrumb) {
        await expect(catalogPage.breadcrumb.link(crumb)).toBeVisible();
      }
    });
  });

  test('lists all published products with their prices', { tag: '@smoke' }, async ({ catalogPage }) => {
    await test.step('Open the catalog', async () => {
      await catalogPage.goto();
    });

    await test.step(`All ${CATALOG_PRODUCTS.length} products are listed, in order, with their prices`, async () => {
      await expect(catalogPage.products.cards).toHaveCount(CATALOG_PRODUCTS.length);
      await expect(catalogPage.products.names).toHaveText(CATALOG_PRODUCTS.map((p) => p.name));
      await expect(catalogPage.products.prices).toHaveText(CATALOG_PRODUCTS.map((p) => p.price));
    });
  });

  test('each product card shows an image, the name and a £0.00 price', async ({ catalogPage }) => {
    await test.step('Open the catalog', async () => {
      await catalogPage.goto();
    });

    for (const product of CATALOG_PRODUCTS) {
      await test.step(`"${product.name}" card has image, name and formatted price`, async () => {
        await expect(catalogPage.products.image(product.name)).toBeVisible();
        await expect(catalogPage.products.name(product.name)).toHaveText(product.name);
        await expect(catalogPage.products.price(product.name)).toHaveText(PRICE_FORMAT);
      });
    }
  });

  test('only sold-out products show a "SOLD OUT" label', async ({ catalogPage }) => {
    await test.step('Open the catalog', async () => {
      await catalogPage.goto();
    });

    for (const product of CATALOG_PRODUCTS) {
      await test.step(`"${product.name}" ${product.soldOut ? 'shows' : 'does not show'} the label`, async () => {
        const label = catalogPage.products.soldOutLabel(product.name);
        if (product.soldOut) {
          await expect(label).toBeVisible();
          // The markup says "Sold Out"; the theme renders it in capitals.
          await expect(label).toHaveCSS('text-transform', 'uppercase');
        } else {
          await expect(label).toHaveCount(0);
        }
      });
    }
  });

  // Black heels covers the handle that differs from the name; Brown Shades covers a sold-out product.
  for (const product of CATALOG_PRODUCTS.filter((p) => ['Black heels', 'Brown Shades'].includes(p.name))) {
    test(`clicking "${product.name}" opens its product detail page`, async ({ catalogPage, productPage, page }) => {
      await test.step('Open the catalog', async () => {
        await catalogPage.goto();
      });

      await test.step(`Click the "${product.name}" card`, async () => {
        await catalogPage.products.open(product.name);
      });

      await test.step('Product detail page shows the product', async () => {
        await expect(page).toHaveURL(new RegExp(`/products/${product.handle}$`));
        await expect(productPage.title(product.name)).toBeVisible();
        await expect(productPage.price).toHaveText(product.price);
      });
    });
  }

  test('breadcrumb "Home" link returns to the homepage', async ({ catalogPage, homePage, page }) => {
    await test.step('Open the catalog', async () => {
      await catalogPage.goto();
    });

    await test.step('Click "Home" in the breadcrumb', async () => {
      await catalogPage.breadcrumb.navigateTo('Home');
    });

    await test.step('Homepage is shown', async () => {
      await expect(page).toHaveURL(/\/$/);
      await expect(homePage.products.cards.first()).toBeVisible();
    });
  });
});
