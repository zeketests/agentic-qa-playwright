import type { Locator } from '@playwright/test';

/**
 * Unique same-origin paths linked from the given regions.
 * Skips external links and in-page anchors (e.g. "#drawer", "#sauce-show-wish-list").
 */
export async function internalLinkPaths(scopes: Locator[]): Promise<string[]> {
  const paths = new Set<string>();
  for (const scope of scopes) {
    const origin = new URL(scope.page().url()).origin;
    const hrefs = await scope.getByRole('link').evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href));
    for (const href of hrefs) {
      const url = new URL(href);
      if (url.origin === origin && !url.hash) paths.add(url.pathname);
    }
  }
  return [...paths];
}
