import type { Locator, Page } from '@playwright/test';

/**
 * Cart preview drawer, opened from "My Cart (n)" in the header. One row per line (product link,
 * unit price, quantity input, line total, "Remove") and a "Check Out" button. It shows no cart total.
 */
export class MiniCart {
  readonly root: Locator;
  readonly lines: Locator;
  readonly emptyMessage: Locator;
  readonly checkOutButton: Locator;

  constructor(private readonly page: Page) {
    // The drawer has no role or accessible name in the theme, so its stable id is the only reliable hook.
    this.root = page.locator('#drawer');
    // Lines are plain divs with no role. A line is a ".row" that holds a product-name heading (h3).
    this.lines = this.root.locator('.row').filter({ has: page.getByRole('heading', { level: 3 }) });
    this.emptyMessage = this.root.getByText('Your cart is empty.');
    this.checkOutButton = this.root.getByRole('button', { name: 'Check Out', exact: true });
  }

  /**
   * The line of a product. Its link reads "<product> - <variant>", e.g. "Noir jacket - M / Red", or only "<product>"
   * for a product without variants (Striped top).
   */
  line(productName: string): Locator {
    const name = new RegExp(`^${productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}( - |$)`);
    return this.lines.filter({ has: this.page.getByRole('link', { name }) });
  }

  /** The line's product link, "<product> - <variant>" or "<product>". */
  lineName(productName: string): Locator {
    return this.line(productName).getByRole('heading', { level: 3 }).getByRole('link');
  }

  /** Unit price cell. No role or label: the theme's "price" column class is the only hook. */
  linePrice(productName: string): Locator {
    return this.line(productName).locator('.price');
  }

  lineQuantity(productName: string): Locator {
    return this.line(productName).getByRole('textbox');
  }

  /** Line total cell. No role or label: the theme's "total" column class is the only hook. */
  lineTotal(productName: string): Locator {
    return this.line(productName).locator('.total');
  }
}
