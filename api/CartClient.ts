import { BaseClient } from './BaseClient';
import type { ApiResult } from './ApiResult';
import { CartAddSchema, CartSchema, type Cart, type CartAdd } from './schemas/cart';

/**
 * Shopify AJAX cart endpoints. The cart lives in the request context's cookies, and each test gets its own
 * `request` context, so every test starts with its own empty cart.
 */
export class CartClient extends BaseClient {
  /** GET /cart.js */
  async getCart(): Promise<ApiResult<Cart>> {
    return this.get('/cart.js', CartSchema);
  }

  /** POST /cart/add.js: 422 for sold-out or unknown variants. */
  async add(variantId: number, quantity = 1): Promise<ApiResult<CartAdd>> {
    return this.post('/cart/add.js', CartAddSchema, { items: [{ id: variantId, quantity }] });
  }

  /** POST /cart/change.js: set a line's quantity (0 removes it). */
  async changeQuantity(lineKey: string, quantity: number): Promise<ApiResult<Cart>> {
    return this.post('/cart/change.js', CartSchema, { id: lineKey, quantity });
  }

  /** POST /cart/clear.js */
  async clear(): Promise<ApiResult<Cart>> {
    return this.post('/cart/clear.js', CartSchema);
  }
}
