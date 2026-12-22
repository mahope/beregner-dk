import { getHomeCalculators } from "./home-data";
import type { Locale } from "./i18n";
import { getSearchContent } from "./search-content";

export interface SearchItem {
  title: string;
  description: string;
  href: string;
  category: string;
  keywords?: string[];
}

/**
 * Everything the site search can find. The homepage builds it on the server;
 * the header search imports this module lazily on first open, so it adds no
 * JavaScript to a page until someone actually searches.
 */
export function buildSearchIndex(locale: Locale): SearchItem[] {
  return [
    ...getHomeCalculators(locale).map(({ title, description, href, category }) => ({ title, description, href, category })),
    ...getSearchContent(locale),
  ];
}
