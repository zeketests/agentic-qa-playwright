import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Cart page (/cart): one row per line (product, unit price, quantity input, line total, remove "x"),
 * the cart total, an order note, "Update", "Check Out" and "« Continue Shopping".
 */
export class CartPage extends BasePage {
  protected readonly path = '/cart';
  readonly heading: Locator;
  readonly root: Locator;
  readonly lines: Locator;
  readonly total: Locator;
  readonly noteInput: Locator;
  readonly updateButton: Locator;
  readonly checkOutButton: Locator;
  readonly continueShoppingLink: Locator;
  readonly emptyMessage: Locator;
  readonly emptyContinueShoppingLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'My Cart', level: 1 });
    // The cart has no landmark or accessible name, and the mini-cart drawer (#drawer) repeats the same form and
    // quantity inputs. The stable id #cart is the only reliable way to scope to the cart page itself.
    this.root = page.locator('#cart');
    // The theme lays lines out as plain divs, not a table, so rows have no role. A line is a ".row" that holds a
    // product-name heading (h3); the total row has none.
    this.lines = this.root.locator('.row').filter({ has: page.getByRole('heading', { level: 3 }) });
    this.total = this.root.getByRole('heading', { level: 2, name: /^Total / });
    this.noteInput = this.root.getByPlaceholder('Add a note to your order...');
    this.updateButton = this.root.getByRole('button', { name: 'Update', exact: true });
    this.checkOutButton = this.root.getByRole('button', { name: 'Check Out', exact: true });
    this.continueShoppingLink = this.root.getByRole('link', { name: '« Continue Shopping', exact: true });
    this.emptyMessage = this.root.getByText('It appears that your cart is currently empty!');
    this.emptyContinueShoppingLink = this.root.getByRole('link', { name: 'Continue Shopping', exact: true });
  }

  /** The line of a product. Its link reads "<product> - <variant>", e.g. "Noir jacket - S / Blue". */
  line(productName: string): Locator {
    const name = new RegExp(`^${productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} - `);
    return this.lines.filter({ has: this.page.getByRole('link', { name }) });
  }

  lineName(productName: string): Locator {
    return this.line(productName).getByRole('heading', { level: 3 });
  }

  /** Unit price cell. No role or label: the theme's "price" column class is the only hook. */
  linePrice(productName: string): Locator {
    return this.line(productName).locator('.price');
  }

  /** Line total cell. No role or label: the theme's "total" column class is the only hook. */
  lineTotal(productName: string): Locator {
    return this.line(productName).locator('.total');
  }

  /** Line total cells of every line, in display order. */
  get lineTotals(): Locator {
    return this.lines.locator('.total');
  }

  lineQuantity(productName: string): Locator {
    return this.line(productName).getByRole('textbox');
  }

  lineRemoveLink(productName: string): Locator {
    return this.line(productName).getByRole('link', { name: 'x', exact: true });
  }

  /** Types a quantity (any text, to allow invalid input) without submitting it. */
  async setQuantity(productName: string, quantity: string): Promise<void> {
    await this.lineQuantity(productName).fill(quantity);
  }

  async setNote(note: string): Promise<void> {
    await this.noteInput.fill(note);
  }

  /** Submits the cart form with "Update" and waits for the reloaded cart page. */
  async update(): Promise<void> {
    await this.reloadAfter(() => this.updateButton.click());
  }

  /** Clicks the line's "x", which goes to /cart/change and redirects back to /cart. */
  async remove(productName: string): Promise<void> {
    await this.reloadAfter(() => this.lineRemoveLink(productName).click());
  }

  /** Clicks "Check Out", which redirects to the Shopify-hosted checkout (/checkouts/...). */
  async checkOut(): Promise<void> {
    await this.checkOutButton.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingLink.click();
  }

  /** Update and remove reload /cart itself, so the URL doesn't change: wait for the new page to load instead. */
  private async reloadAfter(action: () => Promise<void>): Promise<void> {
    const reloaded = this.page.waitForEvent('load');
    await action();
    await reloaded;
  }
}
