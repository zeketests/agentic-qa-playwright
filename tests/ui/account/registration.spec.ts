import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { INVALID_EMAIL, REGISTER_FIELD_LABELS } from '@test-data/account';
import { newCustomer } from '@utils/customer';

/**
 * KAN-12 · [Sauce Demo] Customer account registration
 * Out of scope: email confirmation / marketing opt-in.
 *
 * Blocked: every submit that reaches the server (valid, duplicate or empty data) opens a visual hCaptcha
 * challenge, which automation must not bypass. The ACs for account creation, duplicate email and empty
 * Email/Password are therefore `test.fixme` until a captcha-free environment exists.
 */
const BLOCKED = {
  annotation: {
    type: 'issue',
    description: 'KAN-12: blocked, the store shows a visual hCaptcha challenge on every server-side registration submit',
  },
};

test.describe('KAN-12 · Customer account registration', { tag: ['@KAN-12', '@account'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Account');
    await allure.story('KAN-12 · Customer account registration');
    await allure.severity('critical');
  });

  test('register page shows the form fields and the Create button', { tag: '@smoke' }, async ({ registerPage, page }) => {
    await test.step('Open /account/register', async () => {
      await registerPage.goto();
      await expect(page).toHaveURL(/\/account\/register$/);
      await expect(registerPage.heading).toBeVisible();
    });

    await test.step('First Name, Last Name, Email Address and Password are visible with their labels', async () => {
      for (const label of REGISTER_FIELD_LABELS) {
        await expect(registerPage.label(label)).toBeVisible();
      }
      await expect(registerPage.firstName).toBeVisible();
      await expect(registerPage.lastName).toBeVisible();
      await expect(registerPage.email).toBeVisible();
      await expect(registerPage.password).toBeVisible();
    });

    await test.step('"Create" button is visible', async () => {
      await expect(registerPage.createButton).toBeVisible();
    });
  });

  test('password field masks its input', { tag: '@smoke' }, async ({ registerPage }) => {
    const { password } = newCustomer();

    await test.step('Open /account/register', async () => {
      await registerPage.goto();
    });

    await test.step('Type a password', async () => {
      await registerPage.fill({ password });
    });

    await test.step('Password input is masked and keeps the typed value', async () => {
      await expect(registerPage.password).toHaveAttribute('type', 'password');
      await expect(registerPage.password).toHaveValue(password);
    });
  });

  test('invalid email format shows a validation error and does not submit', async ({ registerPage, page }) => {
    await test.step('Open /account/register', async () => {
      await registerPage.goto();
    });

    await test.step(`Submit valid data with email "${INVALID_EMAIL}"`, async () => {
      await registerPage.register({ ...newCustomer(), email: INVALID_EMAIL });
    });

    await test.step('Email field reports a validation error and the form is not submitted', async () => {
      await expect(registerPage.email).toHaveJSProperty('validity.valid', false);
      await expect(registerPage.email).not.toHaveJSProperty('validationMessage', '');
      await expect(page).toHaveURL(/\/account\/register$/);
      await expect(registerPage.heading).toBeVisible();
    });
  });

  test.fixme('valid data with a new email creates the account and logs in', BLOCKED, async ({ registerPage, page }) => {

    await test.step('Submit valid data with a new email', async () => {
      await registerPage.goto();
      await registerPage.register(newCustomer());
    });

    await test.step('Customer lands in the account area', async () => {
      await expect(page).toHaveURL(/\/account$/, { timeout: 15_000 });
    });
  });

  test.fixme('already registered email shows an error', BLOCKED, async ({ registerPage, page }) => {
    const customer = newCustomer();

    await test.step('Register a customer, then register again with the same email', async () => {
      await registerPage.goto();
      await registerPage.register(customer);
      await registerPage.goto();
      await registerPage.register(customer);
    });

    await test.step('An error is shown and the customer stays on the register page', async () => {
      await expect(page).not.toHaveURL(/\/account$/);
    });
  });

  test.fixme('empty Email or Password shows a validation error', BLOCKED, async ({ registerPage, page }) => {

    await test.step('Submit with Email and Password empty', async () => {
      await registerPage.goto();
      await registerPage.register({ firstName: 'QA', lastName: 'Tester' });
    });

    await test.step('An error is shown and no account is created', async () => {
      await expect(page).not.toHaveURL(/\/account$/);
    });
  });
});
