import { getCalculatorsByLocale } from "./calculator-list";
import type { Locale } from "./i18n";
import { getSearchContent } from "./search-content";
import type { SearchItem } from "./search-index";

/**
 * The header search index. Built from calculator-list (title + description),
 * not from home-data: home-data is 55 KB of homepage copy, and Turbopack
 * merged it into a chunk every page loads up front even though the header
 * only imports this lazily. The homepage keeps the richer buildSearchIndex.
 */
export function buildLightSearchIndex(locale: Locale): SearchItem[] {
  return [
    ...getCalculatorsByLocale(locale).map(({ title, description, href }) => ({ title, description, href, category: "" })),
    ...getSearchContent(locale),
  ];
}
