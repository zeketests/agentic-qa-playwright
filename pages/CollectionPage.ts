import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Breadcrumb } from './components/Breadcrumb';
import { ProductGrid } from './components/ProductGrid';

/** A single collection (/collections/<handle>). The full catalog, /collections/all, is CatalogPage. */
export class CollectionPage extends BasePage {
  readonly breadcrumb: Breadcrumb;
  readonly products: ProductGrid;

  constructor(page: Page) {
    super(page);
    this.breadcrumb = new Breadcrumb(page);
    this.products = new ProductGrid(page);
  }

  async open(handle: string): Promise<void> {
    await this.goto(`/collections/${handle}`);
  }

  heading(name: string): Locator {
    return this.page.getByRole('heading', { name, level: 1, exact: true });
  }
}
