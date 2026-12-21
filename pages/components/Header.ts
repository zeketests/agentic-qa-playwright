import type { Locator, Page } from '@playwright/test';
import { MiniCart } from './MiniCart';

/** Top banner: search form, utility links, cart, logo and tagline. Present on every page. */
export class Header {
  readonly root: Locator;
  readonly logo: Locator;
  readonly tagline: Locator;
  readonly searchLink: Locator;
  readonly aboutUsLink: Locator;
  readonly logInLink: Locator;
  readonly signUpLink: Locator;
  readonly myCartLink: Locator;
  readonly checkOutLink: Locator;
  readonly cartPreview: MiniCart;
  readonly miniCart: Locator;
  readonly miniCartEmptyMessage: Locator;
  readonly searchForm: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('banner');
    this.logo = this.root.getByRole('link', { name: 'Sauce Demo' });
    this.tagline = this.root.getByRole('heading', { name: 'Just a demo site showing off what Sauce can do.' });
    this.searchLink = this.root.getByRole('link', { name: 'Search', exact: true });
    this.aboutUsLink = this.root.getByRole('link', { name: 'About Us', exact: true });
    this.logInLink = this.root.getByRole('link', { name: 'Log In', exact: true });
    this.signUpLink = this.root.getByRole('link', { name: 'Sign up', exact: true });
    this.myCartLink = this.root.getByRole('link', { name: /^My Cart \(\d+\)$/ });
    this.checkOutLink = this.root.getByRole('link', { name: 'Check Out', exact: true });
    this.cartPreview = new MiniCart(page);
    this.miniCart = this.cartPreview.root;
    this.miniCartEmptyMessage = this.cartPreview.emptyMessage;
    this.searchForm = this.root.getByRole('search');
    this.searchInput = this.searchForm.getByRole('textbox', { name: 'Search' });
    this.searchButton = this.searchForm.getByRole('button', { name: 'Submit' });
  }

  /** Header utility link by its visible name. */
  link(name: string): Locator {
    return this.root.getByRole('link', { name, exact: true });
  }

  /** The "My Cart (n)" link showing the given item count. */
  cartLink(count: number): Locator {
    return this.root.getByRole('link', { name: `My Cart (${count})`, exact: true });
  }

  async goHome(): Promise<void> {
    await this.logo.click();
  }

  /** The header "Check Out" link, which goes to the cart page (/cart). */
  async checkOut(): Promise<void> {
    await this.checkOutLink.click();
  }

  async openMiniCart(): Promise<void> {
    await this.myCartLink.click();
  }

  /** Searches products with the header search form. An empty term submits an empty search. */
  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }
}
