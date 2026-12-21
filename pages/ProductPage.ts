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

  /** A variant option dropdown by its label, e.g. "Size" or "Color" on a multi-variant product. */
  option(name: string): Locator {
    return this.page.getByRole('combobox', { name, exact: true });
  }

  /** Picks a variant by its options, e.g. `{ Size: 'M', Color: 'Red' }`. */
  async selectVariant(options: Record<string, string>): Promise<void> {
    for (const [name, value] of Object.entries(options)) {
      await this.option(name).selectOption(value);
    }
  }

  /** The product name heading (h1). */
  title(name: string): Locator {
    return this.page.getByRole('heading', { level: 1, name, exact: true });
  }

  /**
   * Adds the selected variant to the cart and waits until the store has answered (AJAX, no page change).
   * Throws with the HTTP status if the store refuses it, e.g. 429 when Cloudflare rate-limits the session.
   */
  async addToCart(): Promise<void> {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => new URL(r.url()).pathname.startsWith('/cart/add')),
      this.addToCartButton.click(),
    ]);
    if (!response.ok()) {
      const mitigated = response.headers()['cf-mitigated'];
      throw new Error(
        `Add to cart failed: HTTP ${response.status()}${mitigated ? ` (Cloudflare ${mitigated}: store rate limit)` : ''}.`,
      );
    }
  }

  /** Opens a product by its URL handle, e.g. 'grey-jacket'. */
  async open(handle: string): Promise<void> {
    await this.goto(`/products/${handle}`);
  }
}
