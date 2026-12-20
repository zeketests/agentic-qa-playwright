import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Product detail page. It has no default path: open a product with `open(handle)`. */
export class ProductPage extends BasePage {
  readonly price: Locator;
  readonly variantSelect: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    super(page);
    this.price = page.getByRole('heading', { level: 2, name: /^£\d+\.\d{2}$/ });
    this.variantSelect = page.getByRole('combobox');
    this.addToCartButton = page.getByRole('button', { name: 'Add to Cart' });
  }

  /** The product name heading (h1). */
  title(name: string): Locator {
    return this.page.getByRole('heading', { level: 1, name, exact: true });
  }

  /** Opens a product by its URL handle, e.g. 'grey-jacket'. */
  async open(handle: string): Promise<void> {
    await this.goto(`/products/${handle}`);
  }
}
