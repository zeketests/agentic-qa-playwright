import type { Locator, Page } from '@playwright/test';

/** Left sidebar main menu (Home, Catalog, Blog, About Us, ...). */
export class SideMenu {
  readonly root: Locator;

  constructor(page: Page) {
    // The theme has several unnamed <nav> landmarks; the main menu is the one holding "Catalog".
    this.root = page.getByRole('navigation').filter({ has: page.getByRole('link', { name: 'Catalog', exact: true }) });
  }

  link(name: string): Locator {
    return this.root.getByRole('link', { name, exact: true });
  }

  async navigateTo(name: string): Promise<void> {
    await this.link(name).click();
  }
}
