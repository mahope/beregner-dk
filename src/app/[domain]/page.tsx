import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { FAQSchema } from "@/components/StructuredData";
import { IntentLink } from "@/components/IntentLink";
import SearchBar from "@/components/SearchBar";
import { CalcIcon, CategoryIcon } from "@/components/ui/icons";
import { ContentSection } from "@/components/shell/CalculatorShell";
import { getTrendingHrefs } from "@/lib/trending";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getAllDomainConfigs } from "@/lib/domain-config";
import { getDageTilKort, getHomePageData, getHomeCalculators, type HomeCalculator } from "@/lib/home-data";
import { buildSearchIndex } from "@/lib/search-index";
import { HomeContent } from "@/components/HomeContent";
import { shareImage } from "@/lib/share-image/url";
import { getMestBrugte } from "@/lib/forside";
import { LegacyHome } from "@/components/home/LegacyHome";

// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const domainConfig = await getCurrentDomainConfig();
  const data = getHomePageData(domainConfig.locale);
  const baseUrl = domainConfig.baseUrl;
  const allDomains = getAllDomainConfigs();

  const languages: Record<string, string> = {};
  for (const dc of allDomains) {
    languages[dc.hreflangCode] = dc.baseUrl;
  }

  return {
    title: data.meta.title,
    description: data.meta.description,
    keywords: data.meta.keywords,
    openGraph: {
      images: shareImage(data.meta.ogTitle, "/"),
      title: data.meta.ogTitle,
      description: data.meta.ogDescription,
      url: baseUrl,
      type: "website",
      siteName: domainConfig.siteName,
      locale: domainConfig.ogLocale,
    },
    alternates: {
      canonical: baseUrl,
      languages,
    },
  };
}

const homeLabels = {
  da: { all: "Alle beregnere", count: "beregnere", about: "Om siden og beregnerne", faq: "Ofte stillede spørgsmål" },
  no: { all: "Alle kalkulatorer", count: "kalkulatorer", about: "Om siden og kalkulatorene", faq: "Ofte stilte spørsmål" },
  se: { all: "Alla kalkylatorer", count: "kalkylatorer", about: "Om sidan och kalkylatorerna", faq: "Vanliga frågor" },
} as const;

export default async function Home() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  // The Swedish site is frozen: it keeps the pre-redesign homepage.
  if (locale !== "da") return <LegacyHome locale={locale} domainConfig={domainConfig} />;
  const data = getHomePageData(locale);
  const beregnere = getHomeCalculators(locale);
  const trendingHrefs = getTrendingHrefs(new Date(), locale);
  const l = homeLabels[locale] ?? homeLabels.da;

  const mestBrugte = getMestBrugte(locale, beregnere);
  const dageTilKort = getDageTilKort(locale, new Date());

  const grouped = new Map<string, HomeCalculator[]>();
  for (const b of beregnere) {
    const list = grouped.get(b.category) || [];
    list.push(b);
    grouped.set(b.category, list);
  }

  const badge = (href: string) =>
    trendingHrefs.includes(href) ? (
      <span data-trending="" className="shrink-0 rounded-sm bg-warn-soft px-1.5 py-0.5 text-xs font-semibold text-warn">
        {data.sections.trending}
      </span>
    ) : null;

  return (
    <div className="mx-auto max-w-5xl">
      <FAQSchema items={data.faqItems} />

      {/* Search first: the visitor came for one calculator. */}
      <section aria-labelledby="forside-titel" className="pb-8 pt-2 sm:pb-10 sm:pt-6">
        <h1 id="forside-titel" className="text-[2rem] font-bold leading-tight tracking-tight text-ink sm:text-5xl">
          {data.hero.title}
        </h1>
        <p className="mt-2 max-w-2xl text-base text-ink-2 sm:mt-3 sm:text-lg">{data.hero.subtitle}</p>
        <div className="mt-5 sm:mt-6">
          <SearchBar beregnere={buildSearchIndex(locale)} />
        </div>
      </section>

      <section aria-labelledby="mest-brugte" className="mb-10">
        <h2 id="mest-brugte" className="mb-3 text-xl font-semibold text-ink">
          {data.sections.popular}
        </h2>
        <ul className="grid overflow-hidden rounded-lg border border-line bg-line [gap:1px] sm:grid-cols-2 lg:grid-cols-3">
          {mestBrugte.map((b) => (
            <li key={b.href} className="bg-surface">
              <IntentLink href={b.href} className="group flex h-full min-h-16 items-start gap-3 px-4 py-3.5 transition-colors hover:bg-surface-2">
                <CalcIcon href={b.href} className="mt-0.5 h-6 w-6 shrink-0 text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold text-ink group-hover:underline">{b.title}</span>
                    {badge(b.href)}
                  </span>
                  <span className="mt-0.5 block text-[0.9375rem] text-ink-3">{b.description}</span>
                </span>
              </IntentLink>
            </li>
          ))}
        </ul>
      </section>

      {/* Countdown pages: the second largest query cluster. Compact chips. */}
      {data.sections.dageTil && dageTilKort.length > 0 && (
        <section aria-labelledby="dage-til" className="mb-10">
          <h2 id="dage-til" className="mb-3 text-xl font-semibold text-ink">
            {data.sections.dageTil}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {dageTilKort.map((kort) => (
              <li key={kort.href}>
                <IntentLink
                  href={kort.href}
                  title={kort.description}
                  className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-3.5 text-[0.9375rem] text-ink-2 transition-colors hover:border-accent hover:text-ink"
                >
                  {kort.title}
                </IntentLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Every calculator, by category. Folded, but every link is in the HTML. */}
      <section aria-labelledby="alle-beregnere" className="mb-10">
        <h2 id="alle-beregnere" className="mb-3 text-xl font-semibold text-ink">
          {l.all}
        </h2>
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          {data.categoryOrder.map(({ key }) => {
            const items = grouped.get(key);
            if (!items || items.length === 0) return null;
            return (
              <details key={key} className="mb-details border-b border-line last:border-b-0">
                <summary className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-surface-2">
                  <CategoryIcon name={key} className="h-5 w-5 shrink-0 text-accent" />
                  <h3 className="min-w-0 flex-1 font-semibold text-ink">{key}</h3>
                  <span className="text-sm text-ink-3">
                    {items.length} {l.count}
                  </span>
                  <ChevronDown aria-hidden="true" className="mb-chevron h-5 w-5 shrink-0 text-ink-3" />
                </summary>
                <ul className="grid gap-x-6 px-4 pb-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((b) => (
                    <li key={b.href}>
                      <IntentLink href={b.href} className="flex min-h-11 items-center gap-2 text-ink-2 underline-offset-2 hover:text-accent hover:underline">
                        <span>{b.title}</span>
                        {/* One badge per calculator: the top list already carries it. */}
                        {!mestBrugte.some((m) => m.href === b.href) && badge(b.href)}
                      </IntentLink>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="why-use" className="mb-10">
        <h2 id="why-use" className="mb-3 text-xl font-semibold text-ink">
          {data.sections.whyUse}
        </h2>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-3">
          {[data.sections.features.free, data.sections.features.private, data.sections.features.local].map((f) => (
            <div key={f.title} className="border-t-2 border-accent pt-3">
              <dt className="font-semibold text-ink">{f.title}</dt>
              <dd className="mt-1 text-[0.9375rem] text-ink-2">{f.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="border-t border-line">
        <ContentSection title={l.about}>
          <HomeContent locale={locale} siteName={domainConfig.siteName} />
        </ContentSection>
        <ContentSection title={l.faq}>
          {data.faqItems.map((item) => (
            <div key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </div>
          ))}
        </ContentSection>
      </div>
    </div>
  );
}
