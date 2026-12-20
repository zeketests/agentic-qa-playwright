// Template for tests/ui/<area>/<feature>.spec.ts or tests/api/<feature>.spec.ts. Replace every <...> placeholder.
import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
// import { <DATA> } from '@test-data/<file>';

/**
 * <KEY> · <summary>
 * Out of scope: <out-of-scope items from the Jira description, or "none">.
 */
test.describe('<KEY> · <summary>', { tag: ['@<KEY>', '@<area>'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('<Area>'); // Navigation | Catalog | Product | Cart | Checkout | Search | Account
    await allure.story('<KEY> · <summary>');
    await allure.severity('<severity>'); // Highest→blocker, High→critical, Medium→normal, Low→minor, Lowest→trivial
  });

  // One test per acceptance criterion (or tight group of criteria).
  test('<acceptance criterion in plain words>', async ({ homePage, page }) => {
    await test.step('<Given: starting state>', async () => {
      await homePage.goto();
    });

    await test.step('<When: user action>', async () => {
      // Call page object actions only: no locators in specs.
    });

    await test.step('<Then: expected outcome>', async () => {
      await expect(page).toHaveURL(/<path>/);
    });
  });
});
