import { z } from 'zod';

/** GET /search/suggest.json?q=<term>&resources[type]=product */
export const SearchSuggestSchema = z.object({
  resources: z.object({
    results: z.object({
      products: z.array(
        z.object({
          title: z.string(),
          handle: z.string(),
          price: z.string(),
          available: z.boolean(),
        }),
      ),
    }),
  }),
});
export type SearchSuggest = z.infer<typeof SearchSuggestSchema>;
