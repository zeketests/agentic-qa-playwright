/** Catalog facts for API tests (prices in pence, as the Shopify AJAX API returns them). */

export const CATALOG_SIZE = 7;

export const PRODUCTS = {
  noirJacket: {
    handle: 'noir-jacket',
    title: 'Noir jacket',
    price: 6000,
    options: { Size: ['S', 'M', 'L'], Color: ['Blue', 'Red'] },
    variantCount: 6,
  },
  greyJacket: { handle: 'grey-jacket', title: 'Grey jacket', price: 5500 },
  stripedTop: { handle: 'striped-top', title: 'Striped top', price: 5000 },
  brownShades: { handle: 'brown-shades', title: 'Brown Shades', price: 2000 },
} as const;

export const SOLD_OUT_HANDLES = ['brown-shades', 'white-sandals'] as const;

export const CURRENCY = 'GBP';
