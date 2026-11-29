import Link from "next/link";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getTranslations } from "@/lib/i18n";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { getFooterCategories, getFooterBlogLinks } from "@/lib/footer-data";
import { getHomeCalculatorCount } from "@/lib/home-data";
import { getAllDomainConfigs } from "@/lib/domain-config";
import { showsAdSettings, showsCookieConsent } from "@/lib/ads";
import { AdSettingsButton } from "./ads/AdBanner";
import { AdPreferenceToggle } from "./ads/AdPreferenceToggle";
import { CookieSettingsButton } from "./CookieConsent";
import CountryFlag from "./CountryFlag";
import { CalcIcon, CategoryIcon } from "@/components/ui/icons";
import { Calculator, CalendarDays, ShieldCheck } from "lucide-react";

export default async function Footer() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const t = getTranslations(locale);
  const categories = getFooterCategories(locale);
  const blogLinks = getFooterBlogLinks(locale);
  const allDomains = getAllDomainConfigs();
  const year = new Date().getFullYear();
  // Danske satser følger sats-filerne (2027 fra 1/12-2026), ikke kalenderåret.
  const satsAar = locale === "da" ? AKTIVT_AAR : year;

  // On da, count every calculator (as the homepage does), not the footer's
  // link sample. The frozen non-Danish locale keeps its old count.
  const totalCalcs =
    locale === "da"
      ? getHomeCalculatorCount("da")
      : categories.reduce((sum, cat) => sum + cat.links.length, 0);

  return (
    <footer className="mt-auto border-t border-line bg-surface text-ink-2">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
        {/* Trust signals */}
        <div className="mb-8 flex flex-wrap gap-x-6 gap-y-3 border-b border-line pb-8 text-sm">
          <span className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-accent" aria-hidden="true" /> <strong className="text-ink">{totalCalcs}</strong> {t.footer.freeCalculators}
          </span>
          <span className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-accent" aria-hidden="true" /> {t.footer.updatedRates.replace("{year}", String(satsAar))}
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" /> <strong className="text-ink">{t.footer.noLogin}</strong>
          </span>
          <span className="flex items-center gap-2">
            <CountryFlag locale={domainConfig.locale} /> {t.footer.madeFor}
          </span>
        </div>

        {/* All calculators by category */}
        <div className="mb-8 border-b border-line pb-8">
          <h3 className="mb-5 text-lg font-semibold text-ink">{t.footer.allCalculators}</h3>
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 text-[0.9375rem] sm:grid-cols-3 md:grid-cols-5">
            {categories.map((cat) => (
              <div key={cat.name}>
                <h4 className="mb-2 flex items-center gap-1.5 font-semibold text-ink">
                  <CategoryIcon name={cat.name} className="h-4 w-4 shrink-0" /> {cat.name}
                </h4>
                <ul>
                  {cat.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-8 max-w-full items-center underline-offset-2 hyphens-auto wrap-anywhere hover:text-ink hover:underline"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Blog + info */}
        <div className="mb-8 grid grid-cols-1 gap-8 border-b border-line pb-8 md:grid-cols-2">
          <div>
            <h3 className="mb-3 text-lg font-bold text-ink">
              {domainConfig.siteName}
            </h3>
            <p className="mb-3 text-[0.9375rem]">{t.footer.aboutSite}</p>
            <ul className="text-[0.9375rem]">
              <li>
                <Link href="/om" className="inline-flex min-h-8 max-w-full items-center underline-offset-2 hyphens-auto wrap-anywhere hover:text-ink hover:underline">
                  {t.footer.aboutLink}
                </Link>
              </li>
              <li>
                <Link
                  href="/privatlivspolitik"
                  className="inline-flex min-h-8 max-w-full items-center underline-offset-2 hyphens-auto wrap-anywhere hover:text-ink hover:underline"
                >
                  {t.footer.privacyLink}
                </Link>
              </li>
              <li>
                <Link
                  href="/cookiepolitik"
                  className="inline-flex min-h-8 max-w-full items-center underline-offset-2 hyphens-auto wrap-anywhere hover:text-ink hover:underline"
                >
                  {t.footer.cookieLink}
                </Link>
              </li>
              {showsCookieConsent(locale) && (
                <li>
                  <CookieSettingsButton label={t.footer.cookieSettings} />
                </li>
              )}
              {showsAdSettings(locale) && (
                <li>
                  <AdSettingsButton label="Annonceindstillinger" />
                </li>
              )}
              {showsAdSettings(locale) && (
                <li>
                  <AdPreferenceToggle source="sidefod" className="mt-1 max-w-64" />
                </li>
              )}
            </ul>
          </div>

          {blogLinks.length > 0 && (
            <div>
              <h4 className="mb-3 font-semibold text-ink">
                {t.footer.latestArticles}
              </h4>
              <ul className="text-[0.9375rem]">
                {blogLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-8 max-w-full items-center underline-offset-2 hyphens-auto wrap-anywhere hover:text-ink hover:underline"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/blog"
                    className="inline-flex min-h-8 items-center font-medium text-accent underline-offset-2 hover:underline"
                  >
                    {t.footer.seeAllArticles} &rarr;
                  </Link>
                </li>
              </ul>
            </div>
          )}

        </div>

        {/* hreflang cross-links between domains */}
        <div className="mb-5 flex flex-wrap gap-4 text-sm">
          {allDomains.map((dc) => (
            <a
              key={dc.locale}
              href={dc.baseUrl}
              className={`inline-flex min-h-8 items-center gap-1.5 underline-offset-2 hover:text-ink hover:underline ${
                dc.locale === locale ? "font-medium text-ink" : ""
              }`}
            >
              <CountryFlag locale={dc.locale} /> {dc.siteName}
            </a>
          ))}
        </div>

        {locale === "da" && (
          <p className="mb-3 text-sm text-ink-3">
            Flere værktøjer fra Mahoje:{" "}
            <a
              href="https://timetrack.dk/?utm_source=minberegner&utm_medium=referral&utm_campaign=sostersites&utm_content=footer"
              className="inline-flex min-h-8 max-w-full items-center underline-offset-2 hyphens-auto wrap-anywhere hover:text-ink hover:underline"
            >
              TimeTrack – tidsregistrering til freelancere
            </a>
          </p>
        )}

        <div className="text-sm text-ink-3">
          <p>{t.footer.copyright.replace("{year}", String(year))}</p>
        </div>
      </div>
    </footer>
  );
}
