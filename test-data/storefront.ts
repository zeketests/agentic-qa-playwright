/** Static storefront data for https://sauce-demo.myshopify.com. */

export const STORE = {
  titleText: 'Sauce Demo',
  tagline: 'Just a demo site showing off what Sauce can do.',
} as const;

export const SIDE_MENU_LINKS = [
  { name: 'Home', path: /\/$/ },
  { name: 'Catalog', path: /\/collections\/all$/ },
  { name: 'Blog', path: /\/blogs\/news$/ },
  { name: 'About Us', path: /\/pages\/about-us$/ },
] as const;

export const HEADER_LINKS = [
  { name: 'Search', path: /\/search$/ },
  { name: 'Log In', path: /\/account\/login$/ },
  { name: 'Sign up', path: /\/account\/register$/ },
  { name: 'Check Out', path: /\/cart$/ },
] as const;

export const FOOTER_LINKS = [
  { name: 'Search', path: /\/search$/ },
  { name: 'About Us', path: /\/pages\/about-us$/ },
] as const;

export const FEATURED_PRODUCTS = [
  { name: 'Grey jacket', price: '£55.00', handle: 'grey-jacket' },
  { name: 'Noir jacket', price: '£60.00', handle: 'noir-jacket' },
  { name: 'Striped top', price: '£50.00', handle: 'striped-top' },
] as const;

export const CATALOG = {
  title: 'Products – Sauce Demo',
  heading: 'Products',
  breadcrumb: ['Home', 'Products'],
} as const;

/** Every published product on /collections/all, in display order. "Black heels" lives at the flower-print-jeans handle. */
export const CATALOG_PRODUCTS = [
  { name: 'Black heels', price: '£45.00', handle: 'flower-print-jeans', soldOut: false },
  { name: 'Bronze sandals', price: '£39.99', handle: 'bronze-sandals', soldOut: false },
  { name: 'Brown Shades', price: '£20.00', handle: 'brown-shades', soldOut: true },
  { name: 'Grey jacket', price: '£55.00', handle: 'grey-jacket', soldOut: false },
  { name: 'Noir jacket', price: '£60.00', handle: 'noir-jacket', soldOut: false },
  { name: 'Striped top', price: '£50.00', handle: 'striped-top', soldOut: false },
  { name: 'White sandals', price: '£25.00', handle: 'white-sandals', soldOut: true },
] as const;

/** Products with no stock (KAN-8): marked "Sold Out" on the catalog and on their detail page. */
export const SOLD_OUT_PRODUCTS = CATALOG_PRODUCTS.filter((p) => p.soldOut);

/** Products in stock: no "Sold Out" label. */
export const IN_STOCK_PRODUCTS = CATALOG_PRODUCTS.filter((p) => !p.soldOut);
