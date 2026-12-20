import { z } from 'zod';

/** Line item in the cart (prices in pence). */
export const CartItemSchema = z.object({
  key: z.string(),
  variant_id: z.number().int(),
  quantity: z.number().int().positive(),
  price: z.number().int().nonnegative(),
  line_price: z.number().int().nonnegative(),
  product_title: z.string(),
  variant_title: z.string().nullable(),
  handle: z.string(),
});
export type CartItem = z.infer<typeof CartItemSchema>;

/** GET /cart.js, POST /cart/change.js, POST /cart/clear.js */
export const CartSchema = z.object({
  token: z.string(),
  item_count: z.number().int().nonnegative(),
  total_price: z.number().int().nonnegative(),
  currency: z.string().length(3),
  note: z.string().nullable(),
  items: z.array(CartItemSchema),
});
export type Cart = z.infer<typeof CartSchema>;

/** POST /cart/add.js with { items: [...] } */
export const CartAddSchema = z.object({ items: z.array(CartItemSchema).min(1) });
export type CartAdd = z.infer<typeof CartAddSchema>;
