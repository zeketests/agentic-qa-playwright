import * as allure from 'allure-js-commons';
import { Before } from '@fixtures/bdd';

/** Allure labels per Jira item: the BDD counterpart of the `beforeEach` in plain specs. */
Before({ tags: '@KAN-11' }, async () => {
  await allure.epic('Sauce Demo storefront');
  await allure.feature('Search');
  await allure.story('KAN-11 · Product search');
  await allure.severity('critical');
});

Before({ tags: '@KAN-7' }, async () => {
  await allure.epic('Sauce Demo storefront');
  await allure.feature('Cart');
  await allure.story('KAN-7 · Add product to cart');
  await allure.severity('blocker');
});

Before({ tags: '@KAN-9' }, async () => {
  await allure.epic('Sauce Demo storefront');
  await allure.feature('Cart');
  await allure.story('KAN-9 · Cart management: update quantity, remove items and totals');
  await allure.severity('blocker');
});
