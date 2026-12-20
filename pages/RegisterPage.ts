import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface NewCustomer {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

/** "Create Account" page at /account/register. */
export class RegisterPage extends BasePage {
  protected readonly path = '/account/register';
  readonly heading: Locator;
  readonly form: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly createButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Create Account', level: 1 });
    // Stable Shopify form id: the form has no role or accessible name.
    this.form = page.locator('#create_customer');
    // The inputs have no accessible name: each <label for> points at an id the theme also gives to the
    // wrapping <div>, so getByLabel resolves nothing. Fall back to Shopify's stable `customer[...]` field names.
    this.firstName = this.form.locator('input[name="customer[first_name]"]');
    this.lastName = this.form.locator('input[name="customer[last_name]"]');
    this.email = this.form.locator('input[name="customer[email]"]');
    this.password = this.form.locator('input[name="customer[password]"]');
    this.createButton = this.form.getByRole('button', { name: 'Create', exact: true });
  }

  /** Visible field labels, in form order. */
  label(text: string): Locator {
    return this.form.getByText(text, { exact: true });
  }

  /** Fills the form with any subset of fields, leaving the others empty. */
  async fill(customer: Partial<NewCustomer>): Promise<void> {
    if (customer.firstName !== undefined) await this.firstName.fill(customer.firstName);
    if (customer.lastName !== undefined) await this.lastName.fill(customer.lastName);
    if (customer.email !== undefined) await this.email.fill(customer.email);
    if (customer.password !== undefined) await this.password.fill(customer.password);
  }

  /** Fills the form and clicks "Create". */
  async register(customer: Partial<NewCustomer>): Promise<void> {
    await this.fill(customer);
    await this.createButton.click();
  }
}
