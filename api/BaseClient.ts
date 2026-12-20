import type { APIRequestContext } from '@playwright/test';
import type { ZodType } from 'zod';
import { ApiResult } from './ApiResult';

/**
 * Base for API clients: the API equivalent of BasePage.
 * Clients expose one method per endpoint and never assert; specs assert on the returned ApiResult.
 * Paths are relative to the project's baseURL.
 */
export abstract class BaseClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get<T>(path: string, schema: ZodType<T>, params?: Record<string, string>): Promise<ApiResult<T>> {
    return new ApiResult(await this.request.get(path, { params }), schema);
  }

  protected async post<T>(path: string, schema: ZodType<T>, data?: unknown): Promise<ApiResult<T>> {
    return new ApiResult(await this.request.post(path, { data }), schema);
  }
}
