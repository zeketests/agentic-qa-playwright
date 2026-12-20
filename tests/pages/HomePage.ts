import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  protected readonly path = '/';
  readonly productCards: Locator;

  constructor(page: Page) {
    super(page);
    // Featured product cards are links wrapping image, name (h3) and price (h4).
    this.productCards = page.getByRole('link').filter({ has: page.getByRole('heading', { level: 3 }) });
  }

  productCard(name: string): Locator {
    return this.page.getByRole('link').filter({ has: this.page.getByRole('heading', { name, level: 3, exact: true }) });
  }

  productImage(name: string): Locator {
    return this.productCard(name).getByRole('img', { name, exact: true });
  }

  productName(name: string): Locator {
    return this.productCard(name).getByRole('heading', { level: 3 });
  }

  productPrice(name: string): Locator {
    return this.productCard(name).getByRole('heading', { level: 4 });
  }

  async openProduct(name: string): Promise<void> {
    await this.productCard(name).click();
  }
}
