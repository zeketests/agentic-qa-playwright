import type { Locator, Page } from '@playwright/test';

/** Page footer: footer menu, About Us blurb, payment icons and copyright. */
export class Footer {
  readonly root: Locator;
  readonly menu: Locator;
  readonly aboutHeading: Locator;
  readonly aboutText: Locator;
  readonly paymentIcons: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('contentinfo');
    this.menu = this.root.getByRole('navigation').filter({ has: page.getByRole('heading', { name: 'Footer' }) });
    this.aboutHeading = this.root.getByRole('heading', { name: 'About Us', exact: true });
    this.aboutText = this.root.getByRole('paragraph');
    this.paymentIcons = this.root.getByRole('img', { name: /^We accept/ });
  }

  link(name: string): Locator {
    return this.menu.getByRole('link', { name, exact: true });
  }

  /**
   * Copyright line for `year`, also accepting the year before and after: the store renders the year in its own
   * time zone (and may cache pages), so around New Year it can differ from the runner's clock.
   */
  copyright(year = new Date().getFullYear()): Locator {
    return this.root.getByText(new RegExp(`Copyright © (${year - 1}|${year}|${year + 1}) Sauce Demo`));
  }
}
