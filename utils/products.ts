import { CATALOG_PRODUCTS } from '@test-data/storefront';

/** URL handle of a catalog product by its display name, e.g. "Grey jacket" → "grey-jacket". */
export function productHandle(name: string): string {
  const product = CATALOG_PRODUCTS.find((p) => p.name === name);
  if (!product) throw new Error(`Unknown product "${name}": add it to CATALOG_PRODUCTS in test-data/storefront.ts.`);
  return product.handle;
}
