import { getHomeCalculatorCount } from "./home-data";
import { getTranslations, type Locale } from "./i18n";

/**
 * `getTranslations` with `{count}` resolved against the real calculator
 * count. The count is used in the site description (layout metadata, JSON-LD
 * blocks and the web manifest), so a hardcoded count there silently goes stale
 * as calculators are added — it once claimed 33 while the Danish catalog held
 * 79. Same `{count}` pattern `getHomePageData` already uses, and the same
 * source of truth (`getHomeCalculatorCount`), so the two can never disagree.
 *
 * Lives outside `i18n.ts` on purpose: `i18n.ts` is imported by client
 * components (`t()`), and importing home-data there shipped the homepage copy
 * and the whole calculator list to the browser on every page.
 *
 * Every other key is passed through untouched, so callers can keep using this
 * as a drop-in for `getTranslations`.
 */
export function getSiteTranslations(locale: Locale = "da") {
  const trans = getTranslations(locale);
  const count = String(getHomeCalculatorCount(locale));
  return {
    ...trans,
    site: {
      ...trans.site,
      description: trans.site.description.replaceAll("{count}", count),
    },
  };
}
