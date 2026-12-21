/** Test data for product detail pages (/products/<handle>). Prices as shown on the page. */

/** Opening words of the description; the theme shows the same placeholder text on every product. */
export const PRODUCT_DESCRIPTION_START = 'This area is populated by the product description.';

export const SINGLE_VARIANT_PRODUCT = { name: 'Grey jacket', handle: 'grey-jacket', price: '£55.00' } as const;

/** Products with Size and Color options, and a variant other than the default (first) one to select. */
export const MULTI_VARIANT_PRODUCTS = [
  {
    name: 'Noir jacket',
    handle: 'noir-jacket',
    price: '£60.00',
    options: { Size: ['S', 'M', 'L'], Color: ['Blue', 'Red'] },
    otherVariant: { Size: 'M', Color: 'Red' },
  },
  {
    name: 'Black heels',
    handle: 'flower-print-jeans',
    price: '£45.00',
    options: { Size: ['S', 'M', 'L'], Color: ['Red'] },
    otherVariant: { Size: 'L', Color: 'Red' },
  },
] as const;

export const MISSING_PRODUCT_HANDLE = 'does-not-exist';

export const NOT_FOUND = {
  title: '404 Not Found – Sauce Demo',
  breadcrumb: 'Page Not Found',
} as const;
