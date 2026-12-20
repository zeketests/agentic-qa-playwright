import { expect, test } from '../fixtures';
import { FEATURED_PRODUCTS, FOOTER_LINKS, HEADER_LINKS, SIDE_MENU_LINKS, STORE } from '../data/storefront';

/**
 * KAN-4 · [Sauce Demo] Homepage, header and main navigation
 * Out of scope: Wish list / Refer a friend widgets, external social links.
 */
test.describe('KAN-4 · Homepage, header and main navigation', { tag: ['@KAN-4', '@navigation'] }, () => {
  test('homepage loads with store title and tagline', async ({ homePage, page }) => {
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
      await expect(homePage.productCards.first()).toBeVisible();
    });
  });

  test('side menu links navigate to their pages', async ({ homePage, page }) => {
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
      await homePage.header.openMiniCart();
      await expect(homePage.header.miniCart).toBeVisible();
    });
  });

  test('homepage shows featured products with image, name and £ price', async ({ homePage }) => {
    await test.step('Open the homepage', async () => {
      await homePage.goto();
    });

    for (const product of FEATURED_PRODUCTS) {
      await test.step(`"${product.name}" shows image, name and price ${product.price}`, async () => {
        await expect(homePage.productImage(product.name)).toBeVisible();
        await expect(homePage.productName(product.name)).toHaveText(product.name);
        await expect(homePage.productPrice(product.name)).toHaveText(product.price);
      });
    }

    await test.step('Every featured product price is formatted in £', async () => {
      const prices = homePage.productCards.getByRole('heading', { level: 4 });
      await expect(prices).toHaveCount(await homePage.productCards.count());
      for (const price of await prices.all()) {
        await expect(price).toHaveText(/^\s*£\d+\.\d{2}\s*$/);
      }
    });
  });

  test('clicking a featured product opens its detail page', async ({ homePage, productPage, page }) => {
    const product = FEATURED_PRODUCTS[0];

    await test.step('Open the homepage', async () => {
      await homePage.goto();
    });

    await test.step(`Click "${product.name}"`, async () => {
      await homePage.openProduct(product.name);
    });

    await test.step('Product detail page shows the same product', async () => {
      await expect(page).toHaveURL(new RegExp(`/products/${product.handle}$`));
      await expect(productPage.title).toHaveText(product.name);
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
      links = await homePage.layoutInternalLinks();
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
