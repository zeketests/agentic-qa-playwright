import type { Locator, Page } from '@playwright/test';

/** Breadcrumb trail above the page heading, e.g. "Home — Products" on the catalog. */
export class Breadcrumb {
  readonly root: Locator;

  constructor(page: Page) {
    // The trail is a plain <div> with no landmark role or label, and its "Home" link duplicates the side menu's.
    // Fall back to its stable id to scope the links.
    this.root = page.locator('#breadcrumb');
  }

  link(name: string): Locator {
    return this.root.getByRole('link', { name, exact: true });
  }

  async navigateTo(name: string): Promise<void> {
    await this.link(name).click();
  }
}
