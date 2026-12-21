import type { Locator, Page } from '@playwright/test';

/**
 * Shopify-hosted checkout (/checkouts/cn/<token>/...), reached from the cart's "Check Out" button. It has its own
 * layout, not the storefront's, so it doesn't extend BasePage: a banner with the store logo and a "Cart" link, the
 * checkout form (main) and the "Order summary" (complementary) with the "Shopping cart" and "Cost summary" tables.
 * `/checkout` redirects to the checkout of the current cart, or to the homepage when the cart is empty.
 */
export class CheckoutPage {
  readonly path = '/checkout';
  readonly heading: Locator;
  readonly cartLink: Locator;
  readonly orderSummary: Locator;
  readonly lines: Locator;
  readonly subtotal: Locator;
  readonly total: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1, name: 'Sauce Demo Checkout' });
    this.cartLink = page.getByRole('banner').getByRole('link', { name: 'Cart', exact: true });
    this.orderSummary = page
      .getByRole('complementary')
      .filter({ has: page.getByRole('heading', { level: 2, name: 'Order summary' }) });
    // Product rows only: the column-header row has no cells.
    this.lines = this.orderSummary
      .getByRole('table', { name: 'Shopping cart' })
      .getByRole('row')
      .filter({ has: page.getByRole('cell') });
    const costSummary = this.orderSummary.getByRole('table', { name: 'Cost summary' });
    this.subtotal = costSummary
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: /^Subtotal/ }) })
      .getByRole('cell');
    this.total = costSummary
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: 'Total', exact: true }) })
      .getByRole('cell');
  }

  /** The order summary row of a product. Its description cell holds the product name and the variant title. */
  line(productName: string): Locator {
    return this.lines.filter({ has: this.page.getByText(productName, { exact: true }) });
  }

  /** The "Quantity" column. The table's columns are Product image, Description, Quantity and Price. */
  lineQuantity(productName: string): Locator {
    return this.line(productName).getByRole('cell').nth(2);
  }

  /** The "Price" column: the line price (unit price × quantity). */
  linePrice(productName: string): Locator {
    return this.line(productName).getByRole('cell').nth(3);
  }

  /** Opens /checkout directly, without going through the cart. */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** Back to the store's cart with the checkout header's "Cart" link. */
  async returnToCart(): Promise<void> {
    await this.cartLink.click();
  }
}
