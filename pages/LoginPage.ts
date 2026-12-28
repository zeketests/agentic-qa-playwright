import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** "Customer Login" page at /account/login, which also holds the "Reset Password" form (one is visible at a time). */
export class LoginPage extends BasePage {
  protected readonly path = '/account/login';
  readonly heading: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly resetHeading: Locator;
  readonly resetForm: Locator;
  readonly resetEmail: Locator;
  readonly resetInstructions: Locator;
  readonly resetSubmitButton: Locator;
  readonly resetCancelLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Customer Login', level: 1 });
    this.email = page.getByRole('textbox', { name: 'Email Address', exact: true });
    this.password = page.getByLabel('Password', { exact: true });
    this.signInButton = page.getByRole('button', { name: 'Sign In', exact: true });
    this.forgotPasswordLink = page.getByRole('link', { name: 'Forgot your password?' });
    this.resetHeading = page.getByRole('heading', { name: 'Reset Password', level: 1 });
    // The form has no role, name or id. Its Shopify action is stable, and scoping is needed because the
    // header search button is also named "Submit".
    this.resetForm = page.locator('form[action="/account/recover"]');
    // The only textbox in the form. It has no accessible name: its <label for="email"> matches no element.
    this.resetEmail = this.resetForm.getByRole('textbox');
    this.resetInstructions = this.resetForm.getByText('We will send you an email to reset your password.');
    this.resetSubmitButton = this.resetForm.getByRole('button', { name: 'Submit', exact: true });
    this.resetCancelLink = this.resetForm.getByRole('link', { name: 'Cancel', exact: true });
  }

  /** Feedback shown after a submit (error or confirmation), by its text. */
  message(text: string | RegExp): Locator {
    return this.page.getByText(text);
  }

  /** Fills the login form and clicks "Sign In". Empty strings submit empty fields. */
  async logIn(email: string, password: string): Promise<void> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.signInButton.click();
  }

  async openResetPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
  }

  async cancelResetPassword(): Promise<void> {
    await this.resetCancelLink.click();
  }

  /** Fills the "Reset Password" form, which must be open, and submits it. */
  async requestPasswordReset(email: string): Promise<void> {
    await this.resetEmail.fill(email);
    await this.resetSubmitButton.click();
  }
}
