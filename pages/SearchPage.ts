import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductGrid } from './components/ProductGrid';

/** Search results page (/search). The search form itself lives in the header (`header.search(term)`). */
export class SearchPage extends BasePage {
  protected readonly path = '/search';
  readonly heading: Locator;
  readonly results: ProductGrid;
  readonly noSearchMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Search Results', level: 1 });
    this.results = new ProductGrid(page);
    this.noSearchMessage = page.getByText('No search performed. If you are looking for something, please try our');
  }

  /** "Showing results for <term>", shown above the results. */
  resultsSummary(term: string): Locator {
    return this.page.getByText(`Showing results for ${term}`, { exact: true });
  }

  /** "No results found for <term>", shown when nothing matches. */
  noResultsMessage(term: string): Locator {
    return this.page.getByText(`No results found for ${term}`, { exact: true });
  }
}
