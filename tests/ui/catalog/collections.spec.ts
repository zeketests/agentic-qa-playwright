import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { COLLECTIONS, COLLECTIONS_LIST } from '@test-data/collections';

const { anotherTest, frontpage } = COLLECTIONS;

/**
 * KAN-20 · [Sauce Demo] Collections list and collection pages
 * Out of scope: /collections/all (KAN-5) and the Collections API (KAN-15).
 */
test.describe('KAN-20 · Collections list and collection pages', { tag: ['@KAN-20', '@catalog'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Catalog');
    await allure.story('KAN-20 · Collections list and collection pages');
    await allure.severity('critical');
  });

  test('collections list shows its title, heading, breadcrumb and collection cards', { tag: '@smoke' }, async ({ collectionsPage, page }) => {
    await test.step('Open /collections', async () => {
      await collectionsPage.goto();
    });

    await test.step(`Page title is "${COLLECTIONS_LIST.title}" and the "Collections" heading is visible`, async () => {
      await expect(page).toHaveTitle(COLLECTIONS_LIST.title);
      await expect(collectionsPage.heading).toBeVisible();
    });

    await test.step(`Breadcrumb reads "${COLLECTIONS_LIST.breadcrumb}"`, async () => {
      await expect(collectionsPage.breadcrumb.root).toHaveText(COLLECTIONS_LIST.breadcrumb);
    });

    await test.step('Exactly the two collections are listed, each with an image', async () => {
      await expect(collectionsPage.cardHeadings).toHaveText([anotherTest.cardText, frontpage.cardText]);
      for (const { name } of [anotherTest, frontpage]) {
        await expect(collectionsPage.image(name)).toBeVisible();
      }
    });
  });

  test('clicking the "Frontpage" card opens the collection page', { tag: '@smoke' }, async ({ collectionsPage, collectionPage, page }) => {
    await test.step('Open /collections', async () => {
      await collectionsPage.goto();
    });

    await test.step('Click the "Frontpage" card', async () => {
      await collectionsPage.open(frontpage.name);
    });

    await test.step('The collection page shows its title, heading and breadcrumb', async () => {
      await expect(page).toHaveURL(new RegExp(`/collections/${frontpage.handle}$`));
      await expect(page).toHaveTitle(frontpage.title);
      await expect(collectionPage.heading(frontpage.name)).toBeVisible();
      await expect(collectionPage.breadcrumb.root).toHaveText(frontpage.breadcrumb);
    });
  });

  test('"Frontpage" lists exactly its three products with their prices', async ({ collectionPage }) => {
    await test.step('Open /collections/frontpage', async () => {
      await collectionPage.open(frontpage.handle);
    });

    await test.step('Only the expected products are listed, with their prices', async () => {
      await expect(collectionPage.products.names).toHaveText(frontpage.products.map((p) => p.name));
      await expect(collectionPage.products.prices).toHaveText(frontpage.products.map((p) => p.price));
    });
  });

  test('"Another test" lists seven products and labels only the sold-out ones', async ({ collectionPage }) => {
    await test.step('Open /collections/another-test', async () => {
      await collectionPage.open(anotherTest.handle);
    });

    await test.step('All seven products are listed', async () => {
      await expect(collectionPage.products.cards).toHaveCount(7);
      await expect(collectionPage.products.names).toHaveText(anotherTest.products.map((p) => p.name));
    });

    for (const product of anotherTest.products) {
      await test.step(`"${product.name}" ${product.soldOut ? 'shows' : 'does not show'} the "Sold Out" label`, async () => {
        const label = collectionPage.products.soldOutLabel(product.name);
        if (product.soldOut) {
          await expect(label).toBeVisible();
        } else {
          await expect(label).toHaveCount(0);
        }
      });
    }
  });

  for (const { name, handle } of [anotherTest, frontpage]) {
    test(`item count on the "${name}" card matches the products on its page`, async ({ collectionsPage, collectionPage, page }) => {
      let itemCount = 0;

      await test.step(`Read the item count on the "${name}" card`, async () => {
        await collectionsPage.goto();
        itemCount = await collectionsPage.itemCount(name);
        expect(itemCount).toBeGreaterThan(0);
      });

      await test.step(`Open "${name}"`, async () => {
        await collectionsPage.open(name);
        await expect(page).toHaveURL(new RegExp(`/collections/${handle}$`));
      });

      await test.step('The page lists that many products', async () => {
        await expect(collectionPage.products.cards).toHaveCount(itemCount);
      });
    });
  }
});
