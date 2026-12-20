import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductGrid } from './components/ProductGrid';

export class HomePage extends BasePage {
  protected readonly path = '/';
  /** Featured products. */
  readonly products: ProductGrid;

  constructor(page: Page) {
    super(page);
    this.products = new ProductGrid(page);
  }
}
