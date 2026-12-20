import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductGrid } from './components/ProductGrid';

export class CatalogPage extends BasePage {
  protected readonly path = '/collections/all';
  readonly heading: Locator;
  readonly products: ProductGrid;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Products', level: 1 });
    this.products = new ProductGrid(page);
  }
}
