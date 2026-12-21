import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Breadcrumb } from './components/Breadcrumb';
import { ProductGrid } from './components/ProductGrid';

export class CatalogPage extends BasePage {
  protected readonly path = '/collections/all';
  readonly heading: Locator;
  readonly breadcrumb: Breadcrumb;
  readonly products: ProductGrid;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Products', level: 1 });
    this.breadcrumb = new Breadcrumb(page);
    this.products = new ProductGrid(page);
  }
}
