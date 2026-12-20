import { z } from 'zod';

/** Error body of the Shopify AJAX API, e.g. 422 "The product 'Brown Shades' is already sold out." */
export const ShopifyErrorSchema = z.object({
  status: z.number(),
  message: z.string(),
  description: z.string(),
});
export type ShopifyError = z.infer<typeof ShopifyErrorSchema>;
