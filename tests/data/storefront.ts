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
