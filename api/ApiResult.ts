import type { APIResponse } from '@playwright/test';
import type { ZodType } from 'zod';
import { ShopifyErrorSchema, type ShopifyError } from './schemas/error';

/**
 * Wraps a raw APIResponse with its expected body schema.
 * - `status` / `response` for status assertions (`expect(res.response).toBeOK()`)
 * - `body()` parses JSON and validates it against the schema: a contract break fails with a readable Zod error
 * - `error()` parses Shopify's error body for 4xx responses
 */
export class ApiResult<T> {
  constructor(
    readonly response: APIResponse,
    private readonly schema: ZodType<T>,
  ) {}

  get status(): number {
    return this.response.status();
  }

  async body(): Promise<T> {
    return this.schema.parse(await this.response.json());
  }

  async error(): Promise<ShopifyError> {
    return ShopifyErrorSchema.parse(await this.response.json());
  }
}
