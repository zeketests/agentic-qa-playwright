import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { FEATURED_PRODUCTS, FOOTER_LINKS, HEADER_LINKS, SIDE_MENU_LINKS, STORE } from '@test-data/storefront';
import { internalLinkPaths } from '@utils/links';

/**
 * KAN-4 · [Sauce Demo] Homepage, header and main navigation
 * Out of scope: Wish list / Refer a friend widgets, external social links.
 */
test.describe('KAN-4 · Homepage, header and main navigation', { tag: ['@KAN-4', '@navigation'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Navigation');
    await allure.story('KAN-4 · Homepage, header and main navigation');
    await allure.severity('critical');
  });

  test('homepage loads with store title and tagline', { tag: '@smoke' }, async ({ homePage, page }) => {
    await test.step('Open the homepage', async () => {
      await homePage.goto();
    });

    await test.step('Title contains "Sauce Demo" and the tagline is visible', async () => {
      await expect(page).toHaveTitle(new RegExp(STORE.titleText));
      await expect(homePage.header.tagline).toHaveText(STORE.tagline);
    });
  });

  test('logo returns to the homepage from any page', async ({ catalogPage, homePage, page }) => {
    await test.step('Open a non-home page (Catalog)', async () => {
      await catalogPage.goto();
      await expect(catalogPage.heading).toBeVisible();
    });

    await test.step('Click the logo and land on the homepage', async () => {
      await catalogPage.header.goHome();
      await expect(page).toHaveURL(/\/$/);
      await expect(homePage.products.cards.first()).toBeVisible();
    });
  });

  test('side menu links navigate to their pages', { tag: '@smoke' }, async ({ homePage, page }) => {
    for (const { name, path } of SIDE_MENU_LINKS) {
      await test.step(`Menu "${name}" → ${path.source}`, async () => {
        await homePage.goto();
        await homePage.sideMenu.navigateTo(name);
        await expect(page).toHaveURL(path);
      });
    }
  });

  test('header links navigate to their pages', async ({ homePage, page }) => {
    for (const { name, path } of HEADER_LINKS) {
      await test.step(`Header "${name}" → ${path.source}`, async () => {
        await homePage.goto();
        await homePage.header.link(name).click();
        await expect(page).toHaveURL(path);
      });
    }

    await test.step('Header "My Cart (0)" opens the mini cart', async () => {
      await homePage.goto();
      await expect(homePage.header.myCartLink).toHaveText('My Cart (0)');
      await expect(homePage.header.miniCart).toBeHidden();
      await homePage.header.openMiniCart();
      await expect(homePage.header.miniCart).toBeVisible();
      await expect(homePage.header.miniCartEmptyMessage).toBeVisible();
    });
  });

  test('homepage shows featured products with image, name and £ price', async ({ homePage }) => {
    await test.step('Open the homepage', async () => {
      await homePage.goto();
    });

    await test.step('Exactly the featured products are shown', async () => {
      await expect(homePage.products.names).toHaveText(FEATURED_PRODUCTS.map((p) => p.name));
    });

    for (const product of FEATURED_PRODUCTS) {
      await test.step(`"${product.name}" shows image, name and price ${product.price}`, async () => {
        await expect(homePage.products.image(product.name)).toBeVisible();
        await expect(homePage.products.name(product.name)).toHaveText(product.name);
        await expect(homePage.products.price(product.name)).toHaveText(product.price);
      });
    }

    await test.step('Every featured product price is formatted in £', async () => {
      await expect(homePage.products.prices).toHaveText(FEATURED_PRODUCTS.map(() => /^\s*£\d+\.\d{2}\s*$/));
    });
  });

  test('clicking a featured product opens its detail page', { tag: '@smoke' }, async ({ homePage, productPage, page }) => {
    const product = FEATURED_PRODUCTS[0];

    await test.step('Open the homepage', async () => {
      await homePage.goto();
    });

    await test.step(`Click "${product.name}"`, async () => {
      await homePage.products.open(product.name);
    });

    await test.step('Product detail page shows the same product', async () => {
      await expect(page).toHaveURL(new RegExp(`/products/${product.handle}$`));
      await expect(productPage.title(product.name)).toBeVisible();
      await expect(productPage.price).toHaveText(product.price);
      await expect(productPage.addToCartButton).toBeVisible();
    });
  });

  test('footer shows Search, About Us and the copyright', async ({ homePage, page }) => {
    await test.step('Open the homepage', async () => {
      await homePage.goto();
    });

    await test.step('Footer links and current-year copyright are visible', async () => {
      for (const { name } of FOOTER_LINKS) {
        await expect(homePage.footer.link(name)).toBeVisible();
      }
      await expect(homePage.footer.copyright()).toBeVisible();
    });

    for (const { name, path } of FOOTER_LINKS) {
      await test.step(`Footer "${name}" → ${path.source}`, async () => {
        await homePage.goto();
        await homePage.footer.link(name).click();
        await expect(page).toHaveURL(path);
      });
    }
  });

  test('header, menu and footer contain no broken internal links', async ({ homePage, request }) => {
    let links: string[] = [];

    await test.step('Collect internal links from header, side menu and footer', async () => {
      await homePage.goto();
      links = await internalLinkPaths([homePage.header.root, homePage.sideMenu.root, homePage.footer.root]);
      expect(links.length).toBeGreaterThan(0);
    });

    for (const link of links) {
      await test.step(`GET ${link} returns a non-error status`, async () => {
        const response = await request.get(link);
        expect.soft(response.status(), `${link} → HTTP ${response.status()}`).toBeLessThan(400);
      });
    }
  });
});
