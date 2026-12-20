import type { Locator, Page } from '@playwright/test';

/**
 * Grid of product cards, used on the homepage (featured products) and the catalog.
 * Each card is a link wrapping the product image, name (h3) and price (h4).
 */
export class ProductGrid {
  readonly cards: Locator;
  readonly names: Locator;
  readonly prices: Locator;

  constructor(page: Page) {
    // A card is a link that contains both a product-name heading (h3) and a price heading (h4).
    // Requiring both keeps header, menu and footer links out of the match.
    this.cards = page
      .getByRole('link')
      .filter({ has: page.getByRole('heading', { level: 3 }) })
      .filter({ has: page.getByRole('heading', { level: 4 }) });
    this.names = this.cards.getByRole('heading', { level: 3 });
    this.prices = this.cards.getByRole('heading', { level: 4 });
  }

  card(name: string): Locator {
    return this.cards.filter({ has: this.cards.page().getByRole('heading', { name, level: 3, exact: true }) });
  }

  image(name: string): Locator {
    return this.card(name).getByRole('img', { name, exact: true });
  }

  name(name: string): Locator {
    return this.card(name).getByRole('heading', { level: 3 });
  }

  price(name: string): Locator {
    return this.card(name).getByRole('heading', { level: 4 });
  }

  soldOutLabel(name: string): Locator {
    return this.card(name).getByText('Sold Out', { exact: true });
  }

  async open(name: string): Promise<void> {
    await this.card(name).click();
  }
}
