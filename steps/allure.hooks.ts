import * as allure from 'allure-js-commons';
import { Before } from '@fixtures/bdd';

/** Allure labels per Jira item: the BDD counterpart of the `beforeEach` in plain specs. */
Before({ tags: '@KAN-11' }, async () => {
  await allure.epic('Sauce Demo storefront');
  await allure.feature('Search');
  await allure.story('KAN-11 · Product search');
  await allure.severity('critical');
});
