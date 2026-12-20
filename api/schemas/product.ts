import { z } from 'zod';

/** Variant in /products.json (prices are decimal strings, e.g. "60.00"). */
export const ProductListVariantSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  price: z.string().regex(/^\d+\.\d{2}$/),
  available: z.boolean(),
  option1: z.string().nullable(),
  option2: z.string().nullable(),
});

/** GET /products.json */
export const ProductListSchema = z.object({
  products: z.array(
    z.object({
      id: z.number().int(),
      title: z.string(),
      handle: z.string(),
      variants: z.array(ProductListVariantSchema).min(1),
    }),
  ),
});
export type ProductList = z.infer<typeof ProductListSchema>;

/** Variant in /products/<handle>.js (prices are integers in pence, e.g. 6000 = £60.00). */
export const ProductVariantSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  price: z.number().int().nonnegative(),
  available: z.boolean(),
  options: z.array(z.string()),
});

/** GET /products/<handle>.js */
export const ProductSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  handle: z.string(),
  price: z.number().int().nonnegative(),
  available: z.boolean(),
  options: z.array(z.object({ name: z.string(), position: z.number().int(), values: z.array(z.string()) })),
  variants: z.array(ProductVariantSchema).min(1),
});
export type Product = z.infer<typeof ProductSchema>;
