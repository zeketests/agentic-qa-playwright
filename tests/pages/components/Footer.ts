import type { Locator, Page } from '@playwright/test';

/** Page footer: footer menu, About Us blurb, payment icons and copyright. */
export class Footer {
  readonly root: Locator;
  readonly menu: Locator;
  readonly paymentIcons: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('contentinfo');
    this.menu = this.root.getByRole('navigation').filter({ has: page.getByRole('heading', { name: 'Footer' }) });
    this.paymentIcons = this.root.getByRole('img', { name: /^We accept/ });
  }

  link(name: string): Locator {
    return this.menu.getByRole('link', { name, exact: true });
  }

  copyright(year = new Date().getFullYear()): Locator {
    return this.root.getByText(`Copyright © ${year} Sauce Demo`);
  }
}
