import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { ABOUT_US } from '@test-data/about-us';

/**
 * KAN-24 · [Sauce Demo] About Us page content
 * Out of scope: opening the external sauceapp.io site.
 */
test.describe('KAN-24 · About Us page content', { tag: ['@KAN-24', '@navigation'] }, () => {
  test.beforeEach(async ({ aboutUsPage }) => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Navigation');
    await allure.story('KAN-24 · About Us page content');
    await allure.severity('minor');

    await test.step('Open /pages/about-us', async () => {
      await aboutUsPage.goto();
    });
  });

  test('About Us page shows its title, heading and content', { tag: '@smoke' }, async ({ aboutUsPage, page }) => {
    await test.step(`Page title is "${ABOUT_US.title}" and the "About Us" heading is visible`, async () => {
      await expect(page).toHaveTitle(ABOUT_US.title);
      await expect(aboutUsPage.heading).toBeVisible();
    });

    await test.step('The content describes the demo site', async () => {
      await expect(aboutUsPage.content).toBeVisible();
      await expect(aboutUsPage.content).toHaveText(ABOUT_US.text);
    });
  });

  test('"Sauce" link in the content points to sauceapp.io', async ({ aboutUsPage }) => {
    await test.step('The link is visible and has the expected target', async () => {
      await expect(aboutUsPage.sauceLink).toBeVisible();
      await expect(aboutUsPage.sauceLink).toHaveAttribute('href', ABOUT_US.sauceUrl);
    });
  });

  test('breadcrumb shows the page and "Home" opens the homepage', async ({ aboutUsPage, homePage, page }) => {
    await test.step(`Breadcrumb reads "${ABOUT_US.breadcrumb}"`, async () => {
      await expect(aboutUsPage.breadcrumb.root).toHaveText(ABOUT_US.breadcrumb);
    });

    await test.step('Click "Home" in the breadcrumb', async () => {
      await aboutUsPage.breadcrumb.navigateTo('Home');
    });

    await test.step('Homepage is shown', async () => {
      await expect(page).toHaveURL(/\/$/);
      await expect(homePage.products.cards.first()).toBeVisible();
    });
  });

  test('footer "About Us" section repeats the page paragraph', async ({ aboutUsPage }) => {
    await test.step('The page and the footer show the same paragraph', async () => {
      await expect(aboutUsPage.footer.aboutHeading).toBeVisible();
      await expect(aboutUsPage.content).toHaveText(ABOUT_US.text);
      await expect(aboutUsPage.footer.aboutText).toHaveText(ABOUT_US.text);
    });
  });
});
