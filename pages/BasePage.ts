import type { Page } from '@playwright/test';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SideMenu } from './components/SideMenu';

/** Shared layout (header, side menu, footer) and navigation for every storefront page. */
export abstract class BasePage {
  readonly header: Header;
  readonly sideMenu: SideMenu;
  readonly footer: Footer;

  /** Default path relative to baseURL, e.g. '/' or '/collections/all'. */
  protected abstract readonly path: string;

  constructor(readonly page: Page) {
    this.header = new Header(page);
    this.sideMenu = new SideMenu(page);
    this.footer = new Footer(page);
  }

  /** Opens the page's default path, or `path` when given (e.g. a specific product). */
  async goto(path: string = this.path): Promise<void> {
    await this.page.goto(path);
  }
}
