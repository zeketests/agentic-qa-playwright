# Templates

## Page

```ts
// tests/pages/CartPage.ts
import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  protected readonly path = '/cart';
  readonly heading: Locator;
  readonly emptyMessage: Locator;
  readonly updateButton: Locator;
  readonly checkOutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'My Cart', level: 1 });
    this.emptyMessage = page.getByText('It appears that your cart is currently empty!');
    this.updateButton = page.getByRole('button', { name: 'Update' });
    this.checkOutButton = page.getByRole('button', { name: 'Check Out' });
  }

  /** Row of a product in the cart table. */
  line(productName: string): Locator {
    return this.page.getByRole('row').filter({ hasText: productName });
  }

  async setQuantity(productName: string, quantity: number): Promise<void> {
    await this.line(productName).getByRole('textbox').fill(String(quantity));
    await this.updateButton.click();
  }
}
```

The locators above are illustrative. Verify each one with the Playwright MCP before using it.

## Component

```ts
// tests/pages/components/VariantPicker.ts
import type { Locator, Page } from '@playwright/test';

/** Size / color selectors on a product page. */
export class VariantPicker {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('form').filter({ has: page.getByRole('button', { name: 'Add to Cart' }) });
  }

  option(name: string): Locator {
    return this.root.getByRole('combobox', { name });
  }

  async choose(name: string, value: string): Promise<void> {
    await this.option(name).selectOption(value);
  }
}
```

## Fixture registration

```ts
// tests/fixtures/index.ts
type PageFixtures = {
  // ...existing fixtures
  cartPage: CartPage;
};

export const test = base.extend<PageFixtures>({
  // ...existing fixtures
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
});
```
