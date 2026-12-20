import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductPage extends BasePage {
  protected path = '/collections/all';
  readonly title: Locator;
  readonly price: Locator;
  readonly addToCartButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByRole('heading', { level: 1 }).filter({ hasNot: page.getByRole('img') });
    this.price = page.getByRole('heading', { level: 2, name: /^£\d+\.\d{2}$/ });
    this.addToCartButton = page.getByRole('button', { name: 'Add to Cart' });
  }

  async open(handle: string): Promise<void> {
    this.path = `/products/${handle}`;
    await this.goto();
  }
}
