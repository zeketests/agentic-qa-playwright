/** Test data for the cart page (https://sauce-demo.myshopify.com/cart). Prices as shown on the page. */

export const CART_PRODUCTS = {
  greyJacket: { name: 'Grey jacket', handle: 'grey-jacket', price: '£55.00' },
  noirJacket: { name: 'Noir jacket', handle: 'noir-jacket', price: '£60.00' },
  stripedTop: { name: 'Striped top', handle: 'striped-top', price: '£50.00' },
} as const;

/** A Noir jacket variant other than the default (S / Blue), as picked on the product page and named in cart lines. */
export const NOIR_JACKET_VARIANT = { options: { Size: 'M', Color: 'Red' }, title: 'M / Red' } as const;

export const EMPTY_CART_MESSAGE = 'It appears that your cart is currently empty!';

/** Quantities the cart must reject, keeping the previous quantity. */
export const INVALID_QUANTITIES = ['-1', 'abc'] as const;

export const ORDER_NOTE = 'Please gift wrap (QA test note)';
