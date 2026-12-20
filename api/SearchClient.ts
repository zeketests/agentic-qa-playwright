import { BaseClient } from './BaseClient';
import type { ApiResult } from './ApiResult';
import { SearchSuggestSchema, type SearchSuggest } from './schemas/search';

/** Shopify predictive search. */
export class SearchClient extends BaseClient {
  /** GET /search/suggest.json: product suggestions for a term. */
  async suggestProducts(term: string): Promise<ApiResult<SearchSuggest>> {
    return this.get('/search/suggest.json', SearchSuggestSchema, { q: term, 'resources[type]': 'product' });
  }
}
