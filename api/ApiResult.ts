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
    return this.schema.parse(await this.json());
  }

  async error(): Promise<ShopifyError> {
    return ShopifyErrorSchema.parse(await this.json());
  }

  /** JSON body; a non-JSON body (e.g. an HTML error page) fails with the status and a snippet, not a bare SyntaxError. */
  private async json(): Promise<unknown> {
    const text = await this.response.text();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(
        `Expected a JSON body from ${this.response.url()} but got HTTP ${this.status} ` +
          `(${this.response.headers()['content-type'] ?? 'no content-type'}): ${text.slice(0, 120).replace(/\s+/g, ' ')}`,
      );
    }
  }
}
