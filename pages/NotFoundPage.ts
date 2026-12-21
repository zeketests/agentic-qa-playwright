import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Breadcrumb } from './components/Breadcrumb';

/** The store's 404 page, shown for any unknown URL (e.g. a product handle that doesn't exist). No path of its own. */
export class NotFoundPage extends BasePage {
  readonly heading: Locator;
  readonly statusHeading: Locator;
  readonly homepageLink: Locator;
  readonly breadcrumb: Breadcrumb;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1, name: 'Ooops. Sorry, something has gone wrong.' });
    this.statusHeading = page.getByRole('heading', { level: 2, name: '404', exact: true });
    this.homepageLink = page.getByRole('link', { name: 'homepage', exact: true });
    this.breadcrumb = new Breadcrumb(page);
  }
}
