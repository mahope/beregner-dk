import Link from "next/link";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getTranslations } from "@/lib/i18n";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { getFooterCategories, getFooterBlogLinks } from "@/lib/footer-data";
import { getAllDomainConfigs } from "@/lib/domain-config";
import { showsCookieConsent } from "@/lib/ads";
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

  const totalCalcs = categories.reduce((sum, cat) => sum + cat.links.length, 0);

  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-gray-300 dark:text-gray-400 mt-auto border-t border-transparent dark:border-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Trust signals */}
        <div className="flex flex-wrap justify-center gap-6 mb-10 pb-10 border-b border-gray-800 text-sm">
          <span className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-gray-400" aria-hidden="true" /> <strong className="text-white">{totalCalcs}</strong> {t.footer.freeCalculators}
          </span>
          <span className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-gray-400" aria-hidden="true" /> {t.footer.updatedRates.replace("{year}", String(satsAar))}
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gray-400" aria-hidden="true" /> <strong className="text-white">{t.footer.noLogin}</strong>
          </span>
          <span className="flex items-center gap-2">
            <CountryFlag locale={domainConfig.locale} /> {t.footer.madeFor}
          </span>
        </div>

        {/* All calculators by category */}
        <div className="mb-10 pb-10 border-b border-gray-800">
          <h3 className="text-white font-semibold mb-6">{t.footer.allCalculators}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-6 gap-y-6 text-sm">
            {categories.map((cat) => (
              <div key={cat.name}>
                <h4 className="text-white font-medium mb-2">
                  <CategoryIcon name={cat.name} className="h-4 w-4 shrink-0" /> {cat.name}
                </h4>
                <ul className="space-y-1.5">
                  {cat.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="hover:text-white transition-colors"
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10 pb-10 border-b border-gray-800">
          <div>
            <h3 className="text-white font-bold text-lg mb-4">
              {domainConfig.siteName}
            </h3>
            <p className="text-sm mb-4">{t.footer.aboutSite}</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/om" className="hover:text-white transition-colors">
                  {t.footer.aboutLink}
                </Link>
              </li>
              <li>
                <Link
                  href="/privatlivspolitik"
                  className="hover:text-white transition-colors"
                >
                  {t.footer.privacyLink}
                </Link>
              </li>
              <li>
                <Link
                  href="/cookiepolitik"
                  className="hover:text-white transition-colors"
                >
                  {t.footer.cookieLink}
                </Link>
              </li>
              {showsCookieConsent(locale) && (
                <li>
                  <CookieSettingsButton label={t.footer.cookieSettings} />
                </li>
              )}
            </ul>
          </div>

          {blogLinks.length > 0 && (
            <div>
              <h4 className="text-white font-semibold mb-4">
                {t.footer.latestArticles}
              </h4>
              <ul className="space-y-2 text-sm">
                {blogLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="hover:text-white transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/blog"
                    className="text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    {t.footer.seeAllArticles} &rarr;
                  </Link>
                </li>
              </ul>
            </div>
          )}

        </div>

        {/* hreflang cross-links between domains */}
        <div className="flex flex-wrap justify-center gap-4 mb-6 text-sm">
          {allDomains.map((dc) => (
            <a
              key={dc.locale}
              href={dc.baseUrl}
              className={`hover:text-white transition-colors ${
                dc.locale === locale ? "text-white font-medium" : ""
              }`}
            >
              <CountryFlag locale={dc.locale} /> {dc.siteName}
            </a>
          ))}
        </div>

        {locale === "da" && (
          <p className="mb-4 text-center text-xs text-gray-500">
            Flere værktøjer fra Mahoje:{" "}
            <a
              href="https://timetrack.dk/?utm_source=minberegner&utm_medium=referral&utm_campaign=sostersites&utm_content=footer"
              className="hover:text-white transition-colors"
            >
              TimeTrack – tidsregistrering til freelancere
            </a>
          </p>
        )}

        <div className="text-center text-sm">
          <p>{t.footer.copyright.replace("{year}", String(year))}</p>
        </div>
      </div>
    </footer>
  );
}
