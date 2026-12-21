/** Test data for the checkout (Shopify-hosted, reached from /cart). Prices as shown on the page, in GBP. */

/**
 * The KAN-10 cart: Grey jacket x1 + Noir jacket S / Blue x1 = £115.00. S / Blue is the Noir jacket's default variant.
 * `variant` is the variant title the checkout order summary shows under the product name.
 */
export const CHECKOUT_CART = {
  lines: [
    { name: 'Grey jacket', handle: 'grey-jacket', variant: 'Grey jacket', quantity: '1', price: '£55.00' },
    { name: 'Noir jacket', handle: 'noir-jacket', variant: 'S / Blue', quantity: '1', price: '£60.00' },
  ],
  itemCount: 2,
  subtotal: '£115.00',
} as const;
