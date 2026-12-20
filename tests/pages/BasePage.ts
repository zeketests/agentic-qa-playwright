import type { Locator, Page } from '@playwright/test';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SideMenu } from './components/SideMenu';

/** Shared layout (header, side menu, footer) and navigation for every storefront page. */
export abstract class BasePage {
  readonly header: Header;
  readonly sideMenu: SideMenu;
  readonly footer: Footer;

  /** Path relative to baseURL, e.g. '/' or '/collections/all'. */
  protected abstract readonly path: string;

  constructor(readonly page: Page) {
    this.header = new Header(page);
    this.sideMenu = new SideMenu(page);
    this.footer = new Footer(page);
  }

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** Every internal link in the header, side menu and footer (anchors and external links excluded). */
  async layoutInternalLinks(): Promise<string[]> {
    const scopes: Locator[] = [this.header.root, this.sideMenu.root, this.footer.root];
    const hrefs = new Set<string>();
    for (const scope of scopes) {
      for (const href of await scope.getByRole('link').evaluateAll((links) =>
        links.map((a) => (a as HTMLAnchorElement).href),
      )) {
        const url = new URL(href);
        if (url.origin === new URL(this.page.url()).origin && !url.hash) hrefs.add(url.pathname);
      }
    }
    return [...hrefs];
  }
}
