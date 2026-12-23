import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { Breadcrumb } from './components/Breadcrumb';

/** Collections list (/collections): one card per collection, a link wrapping its image and "<name> (<n> items)". */
export class CollectionsPage extends BasePage {
  protected readonly path = '/collections';
  readonly heading: Locator;
  readonly breadcrumb: Breadcrumb;
  readonly cards: Locator;
  readonly cardHeadings: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Collections', level: 1, exact: true });
    this.breadcrumb = new Breadcrumb(page);
    this.cards = page
      .getByRole('link')
      .filter({ has: page.getByRole('heading', { level: 3, name: /\(\d+ items?\)$/ }) });
    this.cardHeadings = this.cards.getByRole('heading', { level: 3 });
  }

  card(name: string): Locator {
    return this.cards.filter({ has: this.image(name) });
  }

  image(name: string): Locator {
    return this.page.getByRole('img', { name, exact: true });
  }

  /** Item count shown on a collection's card, e.g. 3 for "Frontpage (3 items)". */
  async itemCount(name: string): Promise<number> {
    const text = await this.card(name).getByRole('heading', { level: 3 }).innerText();
    const count = /\((\d+) items?\)/.exec(text)?.[1];
    if (count === undefined) throw new Error(`No item count on the "${name}" card: "${text}"`);
    return Number(count);
  }

  async open(name: string): Promise<void> {
    await this.card(name).click();
  }
}
