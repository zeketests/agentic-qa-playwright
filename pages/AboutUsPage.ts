import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Breadcrumb } from './components/Breadcrumb';

/** Static "About Us" page: heading, breadcrumb and a paragraph about the store. */
export class AboutUsPage extends BasePage {
  protected readonly path = '/pages/about-us';
  readonly heading: Locator;
  readonly breadcrumb: Breadcrumb;
  readonly content: Locator;
  readonly sauceLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'About Us', level: 1 });
    this.breadcrumb = new Breadcrumb(page);
    // The page body is a plain <div> with no landmark role or label, and the footer repeats the same paragraph.
    // Fall back to its stable id to tell them apart.
    this.content = page.locator('#page-content').getByRole('paragraph');
    this.sauceLink = this.content.getByRole('link', { name: 'Sauce', exact: true });
  }
}
