import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Breadcrumb } from './components/Breadcrumb';

/** Product detail page. It has no default path: open a product with `open(handle)`. */
export class ProductPage extends BasePage {
  readonly price: Locator;
  readonly variantSelect: Locator;
  readonly addToCartButton: Locator;
  /** Shown disabled in place of "Add to Cart" when every variant is out of stock. */
  readonly soldOutButton: Locator;
  readonly image: Locator;
  readonly breadcrumb: Breadcrumb;

  constructor(page: Page) {
    super(page);
    this.image = page.getByRole('img', { name: 'Product Image', exact: true });
    this.breadcrumb = new Breadcrumb(page);
    this.price = page.getByRole('heading', { level: 2, name: /^£\d+\.\d{2}$/ });
    this.variantSelect = page.getByRole('combobox');
    this.addToCartButton = page.getByRole('button', { name: 'Add to Cart' });
    this.soldOutButton = page.getByRole('button', { name: 'Sold Out', exact: true });
  }

  /** The product description: the text block that starts with `start`. */
  description(start: string): Locator {
    return this.page.getByText(start);
  }

  /** A variant option dropdown by its label, e.g. "Size" or "Color" on a multi-variant product. */
  option(name: string): Locator {
    return this.page.getByRole('combobox', { name, exact: true });
  }

  /** The choices of a variant option dropdown, e.g. S, M and L for "Size". */
  optionChoices(name: string): Locator {
    return this.option(name).getByRole('option');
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

  /**
   * Clicks the disabled "Sold Out" button the way a shopper would: a mouse click at its position.
   * `locator.click()` waits for the button to be enabled, so it can't attempt this click.
   */
  async clickSoldOutButton(): Promise<void> {
    const box = await this.soldOutButton.boundingBox();
    if (!box) throw new Error('The "Sold Out" button is not visible.');
    await this.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }

  /** Opens a product by its URL handle, e.g. 'grey-jacket'. Returns the HTTP status of the page (404 when unknown). */
  async open(handle: string): Promise<number | undefined> {
    const response = await this.page.goto(`/products/${handle}`);
    return response?.status();
  }
}
