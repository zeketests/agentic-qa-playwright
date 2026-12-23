import { CATALOG_PRODUCTS, FEATURED_PRODUCTS } from './storefront';

/** Test data for the collections list (/collections) and collection pages (/collections/<handle>). */
export const COLLECTIONS_LIST = {
  title: 'Collections – Sauce Demo',
  breadcrumb: 'Home — Collections List',
} as const;

export const COLLECTIONS = {
  /** Holds every published product, in the same order as the catalog. */
  anotherTest: {
    name: 'Another test',
    handle: 'another-test',
    cardText: 'Another test (7 items)',
    products: CATALOG_PRODUCTS,
  },
  /** The collection behind the homepage's featured products. */
  frontpage: {
    name: 'Frontpage',
    handle: 'frontpage',
    cardText: 'Frontpage (3 items)',
    title: 'Frontpage – Sauce Demo',
    breadcrumb: 'Home — Frontpage',
    products: FEATURED_PRODUCTS,
  },
} as const;
