import type { MetadataRoute } from "next";
import { getRequestDomainConfig } from "@/lib/request-domain";
import type { DomainConfig } from "@/lib/domain-config";
import { BLOG_ARTIKLER } from "@/lib/blog-artikler";
import { isCalculatorAvailable } from "@/lib/calculator-list";
import { getFooterBlogLinks } from "@/lib/footer-data";
import type { Locale } from "@/lib/i18n";
import { localizedSlug } from "@/lib/locale-slugs";
import { getAvailableSlugs } from "@/lib/page-data";
import { getDageTilHubPath, getDageTilPrefix, getDageTilSlugs } from "@/lib/dage-til";
import { getKlokkenHubPath, getKlokkenPrefix, getKlokkenSlugs } from "@/lib/klokken-i";
import { getDageMellemPath } from "@/lib/dage-mellem-datoer";
import { getUgedagPath } from "@/lib/ugedag";
import { getDageIAaretPath } from "@/lib/dage-i-aaret";
import { getDageTilbagePath } from "@/lib/dage-tilbage-i-aaret";
import { getDageIManedenPath } from "@/lib/dage-i-maaneden";
import { getTimerIAaretPath } from "@/lib/timer-i-aret";
import { getArbejdsdagePath } from "@/lib/arbejdsdage";
import { getHelligdagPath } from "@/lib/helligdage";
import { getUgerIAaretPath } from "@/lib/uger-i-aret";
import { VALUTA_PAR } from "@/lib/valuta";
import { KALENDER_AAR } from "@/lib/kalender";
import { OMREGN_PAR, omregnSti } from "@/lib/omregn";

// The sitemap route is rendered per request (it resolves the host from
// headers), so a wall-clock default would stamp every URL with the moment
// Google fetches the file and make all 110+ unchanged pages look fresh on
// every crawl. `lastmod` is therefore only emitted for the pages that really
// do change without a new deploy: the daily group in `dailyUpdates` and the
// dage-til pages, whose answer is recomputed per request. Everything else
// omits `lastmod` rather than stating a freshness we cannot keep accurate.
export function buildSitemap(
  domainConfig: DomainConfig,
  now = new Date()
): MetadataRoute.Sitemap {
  const { locale, baseUrl } = domainConfig;
  // `/kalender` har årssiden som canonical, så kun `/kalender/<år>` står i
  // sitemap (se `kalenderEntries`).
  const availableSlugs = getAvailableSlugs(locale).filter(
    (slug) => slug !== "kalender" && isCalculatorAvailable(`/${slug}`, locale)
  );
  const highPriority = new Set([
    "bmi", "moms", "procent", "valuta", "boliglaan", "laaneberegner",
    "renteberegner", "kalorier", "elberegner", "braendstof", "dato",
    "tidsberegner", "opsparing", "loen-efter-skat", "lon-efter-skatt",
    "bolan", "dagpenge", "pension", "boligstoette", "skattefradrag",
    "elpris-i-dag",
  ]);
  const dailyUpdates = new Set(["valuta", "elpris-i-dag"]);
  const calculatorEntries: MetadataRoute.Sitemap = availableSlugs.map((slug) => {
    const daily = dailyUpdates.has(slug);
    return {
      url: `${baseUrl}/${localizedSlug(slug, locale)}`,
      ...(daily ? { lastModified: now } : {}),
      changeFrequency: daily ? ("daily" as const) : ("monthly" as const),
      priority: highPriority.has(slug) ? 0.9 : 0.8,
    };
  });
  const categoryEntries: MetadataRoute.Sitemap = locale === "da"
    ? [
        "oekonomi", "bolig", "laan", "sundhed", "familie",
        "uddannelse", "erhverv", "hverdag", "praktisk", "matematik",
      ].map((slug) => ({
        url: `${baseUrl}/kategori/${slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }))
    : [];
  const blogLinks = getFooterBlogLinks(locale);
  const blogEntries: MetadataRoute.Sitemap = blogLinks.length > 0
    ? [
        { url: `${baseUrl}/blog`, changeFrequency: "weekly" as const, priority: 0.7 },
        ...getBlogSlugs(locale).map((slug) => ({
          url: `${baseUrl}/blog/${slug}`,
          changeFrequency: "monthly" as const,
          priority: 0.6,
        })),
      ]
    : [];
  const infoEntries: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/om`, changeFrequency: "yearly" as const, priority: 0.5 },
    { url: `${baseUrl}/privatlivspolitik`, changeFrequency: "yearly" as const, priority: 0.3 },
    { url: `${baseUrl}/cookiepolitik`, changeFrequency: "yearly" as const, priority: 0.3 },
  ];
  // Curated "hvor mange dage er der til X" pages. The answer changes every
  // day, so they are re-crawled daily.
  const dageTilPrefix = getDageTilPrefix(locale);
  const dageTilHubPath = getDageTilHubPath(locale);
  const dageTilEntries: MetadataRoute.Sitemap = dageTilPrefix
    ? [
        // The section's own page, so the date pages are not an orphan set
        // reachable only from two other pages.
        {
          url: `${baseUrl}${dageTilHubPath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
        ...getDageTilSlugs(locale).map((slug) => ({
          url: `${baseUrl}${dageTilPrefix}${slug}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.7,
        })),
      ]
    : [];

  const klokkenPrefix = getKlokkenPrefix(locale);
  const klokkenHubPath = getKlokkenHubPath(locale);
  const klokkenEntries: MetadataRoute.Sitemap = klokkenPrefix
    ? [
        // The section's own page, so the country pages are not an orphan set
        // reachable only from the blog.
        ...(klokkenHubPath
          ? [
              {
                url: `${baseUrl}${klokkenHubPath}`,
                lastModified: now,
                changeFrequency: "daily" as const,
                priority: 0.8,
              },
            ]
          : []),
        ...getKlokkenSlugs(locale === "se" ? "se" : "da").map((slug) => ({
          url: `${baseUrl}${klokkenPrefix}${slug}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.7,
        })),
      ]
    : [];

  // «Ugedag» ligger i hvert sprog på sin egen sti (`/ugedag` og `/veckodag`),
  // så den kan ikke komme fra `availableSlugs` — den lister danske slugs. Den
  // følger **ikke** dagens dato: værktøjet er forudindstillet med dagen, men
  // siden har ingen nedtælling, så ugentlig er nok.
  const ugedagPath = getUgedagPath(locale);
  const ugedagEntries: MetadataRoute.Sitemap = ugedagPath
    ? [
        {
          url: `${baseUrl}${ugedagPath}`,
          changeFrequency: "weekly" as const,
          priority: 0.8,
        },
      ]
    : [];

  // «Dage mellem datoer» har sit eget eksempel på siden, og det følger dagens
  // dato, så den re-crawles dagligt lige som dage-til-siderne.
  const dageMellemPath = getDageMellemPath(locale);
  const dageMellemEntries: MetadataRoute.Sitemap = dageMellemPath
    ? [
        {
          url: `${baseUrl}${dageMellemPath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
      ]
    : [];

  // «Hvor mange dage er der tilbage af året» er en ren nedtælling, der følger
  // dagens dato, så siden re-crawles dagligt lige som dage-til-siderne.
  const dageTilbagePath = getDageTilbagePath(locale);
  const dageTilbageEntries: MetadataRoute.Sitemap = dageTilbagePath
    ? [
        {
          url: `${baseUrl}${dageTilbagePath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
      ]
    : [];

  // «Hvor mange dage er der på et år» har både en tolv-måneders-tabel og et
  // «dage tilbage»-tal, og begge følger dagens dato, så siden re-crawles
  // dagligt lige som dage-til- og dage-mellem-siderne.
  const dageIAaretPath = getDageIAaretPath(locale);
  const dageIAaretEntries: MetadataRoute.Sitemap = dageIAaretPath
    ? [
        {
          url: `${baseUrl}${dageIAaretPath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
      ]
    : [];

  // «Hvor mange dage er der i en måned» har en tolv-måneders-tabel og et
  // «denne måned»-tal, og begge følger dagens dato, så siden re-crawles dagligt.
  const dageIManedenPath = getDageIManedenPath(locale);
  const dageIManedenEntries: MetadataRoute.Sitemap = dageIManedenPath
    ? [
        {
          url: `${baseUrl}${dageIManedenPath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
      ]
    : [];

  // «Hvor mange timer er der på et år» har en periodetabel og et «timer
  // tilbage»-tal, og begge følger dagens dato, så siden re-crawles dagligt.
  const timerIAaretPath = getTimerIAaretPath(locale);
  const timerIAaretEntries: MetadataRoute.Sitemap = timerIAaretPath
    ? [
        {
          url: `${baseUrl}${timerIAaretPath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
      ]
    : [];

  // «Hvor mange arbejdsdage er der på et år» har en tolv-måneders-tabel og et
  // «arbejdsdage tilbage»-tal, og begge følger dagens dato, så siden
  // re-crawles dagligt.
  const arbejdsdagePath = getArbejdsdagePath(locale);
  const arbejdsdageEntries: MetadataRoute.Sitemap = arbejdsdagePath
    ? [
        {
          url: `${baseUrl}${arbejdsdagePath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
      ]
    : [];

  // «Hvor mange uger er der på et år» har en uge-tabel og et «uger tilbage»-tal,
  // og begge følger dagens dato, så siden re-crawles dagligt.
  const ugerIAaretPath = getUgerIAaretPath(locale);
  const ugerIAaretEntries: MetadataRoute.Sitemap = ugerIAaretPath
    ? [
        {
          url: `${baseUrl}${ugerIAaretPath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
      ]
    : [];

  // «Helligdage i Danmark» / «Helgdagar i Sverige» har en tabel over årets
  // helligdage med dato, ugedag og om de giver en ekstra fridag — og den
  // følger dagens årstal, så siden re-crawles dagligt.
  const helligdagPath = getHelligdagPath(locale);
  const helligdagEntries: MetadataRoute.Sitemap = helligdagPath
    ? [
        {
          url: `${baseUrl}${helligdagPath}`,
          lastModified: now,
          changeFrequency: "daily" as const,
          priority: 0.8,
        },
      ]
    : [];

  // The currency pair pages show today's rate, so they change every banking
  // day, like /valuta itself. Danish only.
  const valutaParEntries: MetadataRoute.Sitemap = locale === "da"
    ? VALUTA_PAR.map((par) => ({
        url: `${baseUrl}/valuta/${par.slug}`,
        lastModified: now,
        changeFrequency: "daily" as const,
        priority: 0.8,
      }))
    : [];

  // «Kalender 2027» og de andre år. `/kalender` selv er udeladt: den viser et
  // af årene og har årssiden som kanonisk URL. Årssiderne ændrer sig ikke med
  // dagens dato, så de står uden `lastmod`.
  const kalenderEntries: MetadataRoute.Sitemap = locale === "da"
    ? KALENDER_AAR.map((aar) => ({
        url: `${baseUrl}/kalender/${aar}`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      }))
    : [];

  // The unit pair pages (/omregn/tommer-til-cm …) are Danish only. They are
  // not in `page-data`, because one table generates all of them.
  const omregnEntries: MetadataRoute.Sitemap = locale === "da"
    ? OMREGN_PAR.map((par) => ({
        url: `${baseUrl}${omregnSti(par.slug)}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }))
    : [];

  return [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...calculatorEntries,
    ...valutaParEntries,
    ...categoryEntries,
    ...blogEntries,
    ...dageTilEntries,
    ...dageMellemEntries,
    ...ugedagEntries,
    ...dageTilbageEntries,
    ...dageIAaretEntries,
    ...dageIManedenEntries,
    ...timerIAaretEntries,
    ...arbejdsdageEntries,
    ...ugerIAaretEntries,
    ...helligdagEntries,
    ...kalenderEntries,
    ...klokkenEntries,
    ...omregnEntries,
    ...infoEntries,
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(await getRequestDomainConfig());
}

function getBlogSlugs(locale: Locale): string[] {
  if (locale !== "da") return [];
  // Derived from `BLOG_ARTIKLER`, the list the blog index and every byline
  // already read. This was a second, hand-maintained array of the same 31
  // slugs, and `/blog/rentefradrag-2026-satser-og-regler` shipped without
  // being added to it: live and in the footer, but never in the sitemap.
  // `blog-artikler.test.ts` locks that list to the article directories, so
  // this array is now locked by the same test.
  return BLOG_ARTIKLER.map((artikel) => artikel.slug);
}
