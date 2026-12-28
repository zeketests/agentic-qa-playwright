import * as allure from 'allure-js-commons';
import { expect, test } from '@fixtures';
import { UNKNOWN_CUSTOMER } from '@test-data/account';
import { newCustomer } from '@utils/customer';

/**
 * KAN-13 · [Sauce Demo] Customer login and password reset
 * Out of scope: receiving and following the reset email.
 *
 * Blocked: hCaptcha intercepts every submit of the login and reset forms, and automation must not bypass it.
 * The ACs that need a server response are therefore `test.fixme` until a captcha-free environment exists.
 * Their post-submit locators and messages come from the ACs and could not be verified on the site.
 */
const BLOCKED = {
  annotation: {
    type: 'issue',
    description: 'KAN-13: blocked, hCaptcha intercepts every submit of the login and reset password forms',
  },
};

test.describe('KAN-13 · Customer login and password reset', { tag: ['@KAN-13', '@account'] }, () => {
  test.beforeEach(async () => {
    await allure.epic('Sauce Demo storefront');
    await allure.feature('Account');
    await allure.story('KAN-13 · Customer login and password reset');
    await allure.severity('critical');
  });

  test('header "Log In" opens the login page with its form', { tag: '@smoke' }, async ({ homePage, loginPage, page }) => {
    await test.step('Open the homepage and click "Log In"', async () => {
      await homePage.goto();
      await homePage.header.logInLink.click();
    });

    await test.step('Login page shows Email Address, Password, "Sign In" and "Forgot your password?"', async () => {
      await expect(page).toHaveURL(/\/account\/login$/);
      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.email).toBeVisible();
      await expect(loginPage.password).toBeVisible();
      await expect(loginPage.password).toHaveAttribute('type', 'password');
      await expect(loginPage.signInButton).toBeVisible();
      await expect(loginPage.forgotPasswordLink).toBeVisible();
    });

    await test.step('Reset Password form is hidden', async () => {
      await expect(loginPage.resetHeading).toBeHidden();
      await expect(loginPage.resetForm).toBeHidden();
    });
  });

  test('login page links to account registration', async ({ loginPage, registerPage, page }) => {
    await test.step('Open /account/login', async () => {
      await loginPage.goto();
    });

    await test.step('Click "Sign up"', async () => {
      await loginPage.header.signUpLink.click();
    });

    await test.step('Create Account page opens', async () => {
      await expect(page).toHaveURL(/\/account\/register$/);
      await expect(registerPage.heading).toBeVisible();
    });
  });

  test('"Forgot your password?" shows the Reset Password form and "Cancel" returns to login', { tag: '@smoke' }, async ({ loginPage }) => {
    await test.step('Open /account/login', async () => {
      await loginPage.goto();
    });

    await test.step('Click "Forgot your password?"', async () => {
      await loginPage.openResetPassword();
    });

    await test.step('Reset Password form replaces the login form', async () => {
      await expect(loginPage.resetHeading).toBeVisible();
      await expect(loginPage.resetEmail).toBeVisible();
      await expect(loginPage.resetInstructions).toBeVisible();
      await expect(loginPage.resetSubmitButton).toBeVisible();
      await expect(loginPage.resetCancelLink).toBeVisible();
      await expect(loginPage.heading).toBeHidden();
      await expect(loginPage.signInButton).toBeHidden();
    });

    await test.step('Click "Cancel"', async () => {
      await loginPage.cancelResetPassword();
    });

    await test.step('Login form is shown again', async () => {
      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.email).toBeVisible();
      await expect(loginPage.signInButton).toBeVisible();
      await expect(loginPage.resetHeading).toBeHidden();
    });
  });

  test.fixme('valid credentials log in and logging out returns to the store as a guest', BLOCKED, async ({ registerPage, loginPage, page }) => {
    const customer = newCustomer();

    await test.step('Register a customer and log out', async () => {
      await registerPage.goto();
      await registerPage.register(customer);
      await registerPage.header.link('Log Out').click();
    });

    await test.step('Log in with valid credentials', async () => {
      await loginPage.goto();
      await loginPage.logIn(customer.email, customer.password);
    });

    await test.step('Account page opens and the header shows the customer is logged in', async () => {
      await expect(page).toHaveURL(/\/account$/);
      await expect(loginPage.header.link('Log Out')).toBeVisible();
    });

    await test.step('Log out: the header shows the guest links', async () => {
      await loginPage.header.link('Log Out').click();
      await expect(loginPage.header.logInLink).toBeVisible();
      await expect(loginPage.header.link('Log Out')).toBeHidden();
    });
  });

  test.fixme('wrong credentials show an error and stay on the login page', BLOCKED, async ({ loginPage, page }) => {
    await test.step('Log in with an unknown email', async () => {
      await loginPage.goto();
      await loginPage.logIn(UNKNOWN_CUSTOMER.email, UNKNOWN_CUSTOMER.password);
    });

    await test.step('"Incorrect email or password" is shown on the login page', async () => {
      await expect(loginPage.message(/incorrect email or password/i)).toBeVisible();
      await expect(page).toHaveURL(/\/account\/login/);
    });
  });

  test.fixme('empty fields show an error', BLOCKED, async ({ loginPage }) => {
    await test.step('Submit the login form empty', async () => {
      await loginPage.goto();
      await loginPage.logIn('', '');
    });

    await test.step('An error is shown', async () => {
      await expect(loginPage.message(/incorrect email or password/i)).toBeVisible();
    });
  });

  test.fixme('password reset with a registered email confirms that an email was sent', BLOCKED, async ({ registerPage, loginPage }) => {
    const customer = newCustomer();

    await test.step('Register a customer and log out', async () => {
      await registerPage.goto();
      await registerPage.register(customer);
      await registerPage.header.link('Log Out').click();
    });

    await test.step('Request a password reset', async () => {
      await loginPage.goto();
      await loginPage.openResetPassword();
      await loginPage.requestPasswordReset(customer.email);
    });

    await test.step('A confirmation message is shown', async () => {
      await expect(loginPage.message(/sent you an email/i)).toBeVisible();
    });
  });

  test.fixme('password reset with an unknown email shows an error', BLOCKED, async ({ loginPage }) => {
    await test.step('Request a password reset for an unknown email', async () => {
      await loginPage.goto();
      await loginPage.openResetPassword();
      await loginPage.requestPasswordReset(UNKNOWN_CUSTOMER.email);
    });

    await test.step('An error is shown', async () => {
      await expect(loginPage.message(/no account found/i)).toBeVisible();
    });
  });
});
