import { test, type APIRequestContext, type APIResponse } from '@playwright/test';
import type { ZodType } from 'zod';
import { ApiResult } from './ApiResult';

/** How the client reacts to HTTP 429 (the store rate-limits bursts, especially from shared CI runners). */
const RATE_LIMIT = {
  maxRetries: 4,
  /** Used when the response has no Retry-After header: 1s, 2s, 4s, 8s. */
  baseDelayMs: 1_000,
  /** Upper bound per wait, whatever Retry-After says, so a test can't hang. */
  maxDelayMs: 10_000,
};

/**
 * Base for API clients: the API equivalent of BasePage.
 * Clients expose one method per endpoint and never assert; specs assert on the returned ApiResult.
 * Paths are relative to the project's baseURL.
 *
 * HTTP 429 is retried with backoff (honoring Retry-After) and each retry is recorded as a test annotation,
 * so throttling stays visible in reports. Every other status is returned as is: assertions see the real response.
 */
export abstract class BaseClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get<T>(path: string, schema: ZodType<T>, params?: Record<string, string>): Promise<ApiResult<T>> {
    return new ApiResult(await this.send(`GET ${path}`, () => this.request.get(path, { params })), schema);
  }

  protected async post<T>(path: string, schema: ZodType<T>, data?: unknown): Promise<ApiResult<T>> {
    return new ApiResult(await this.send(`POST ${path}`, () => this.request.post(path, { data })), schema);
  }

  private async send(label: string, call: () => Promise<APIResponse>): Promise<APIResponse> {
    for (let attempt = 0; ; attempt++) {
      const response = await call();
      if (response.status() !== 429 || attempt >= RATE_LIMIT.maxRetries) return response;

      const retryAfterSec = Number(response.headers()['retry-after']);
      const delayMs = Math.min(
        Number.isFinite(retryAfterSec) && retryAfterSec > 0 ? retryAfterSec * 1_000 : RATE_LIMIT.baseDelayMs * 2 ** attempt,
        RATE_LIMIT.maxDelayMs,
      );
      test.info().annotations.push({
        type: 'rate-limited',
        description: `${label} → 429, retry ${attempt + 1}/${RATE_LIMIT.maxRetries} in ${delayMs} ms`,
      });
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
