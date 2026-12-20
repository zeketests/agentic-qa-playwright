import { BaseClient } from './BaseClient';
import type { ApiResult } from './ApiResult';
import { ProductListSchema, ProductSchema, type Product, type ProductList } from './schemas/product';

/** Shopify AJAX product endpoints. */
export class ProductsClient extends BaseClient {
  /** GET /products.json: all published products. */
  async list(): Promise<ApiResult<ProductList>> {
    return this.get('/products.json', ProductListSchema);
  }

  /** GET /products/<handle>.js: one product with variants (404 for unknown handles). */
  async byHandle(handle: string): Promise<ApiResult<Product>> {
    return this.get(`/products/${encodeURIComponent(handle)}.js`, ProductSchema);
  }
}
