import { AarIndhold } from "@/components/AarIndhold";
import FAQ from "@/components/FAQ";
import type { Locale } from "@/lib/i18n";
import { getPageData, type PageData } from "@/lib/page-data";

/**
 * The page data texts of a rate page that follow the year selector: h1, intro
 * and FAQ. Only the Danish copy has a year choice; other locales are rendered
 * with the default year and no `AarIndhold`.
 */
interface AarSideProps {
  slug: string;
  locale: Locale;
}

const pageFor = (slug: string, locale: Locale, aar?: number): PageData =>
  getPageData(slug, locale, aar) ?? getPageData(slug, "da", aar)!;

export function AarTitel({ slug, locale }: AarSideProps) {
  if (locale !== "da") return pageFor(slug, locale).title;
  return <AarIndhold>{(aar) => pageFor(slug, locale, aar).title}</AarIndhold>;
}

export function AarBeskrivelse({ slug, locale }: AarSideProps) {
  if (locale !== "da") return pageFor(slug, locale).description;
  return <AarIndhold>{(aar) => pageFor(slug, locale, aar).description}</AarIndhold>;
}

export function AarFaq({ slug, locale, title }: AarSideProps & { title?: string }) {
  if (locale !== "da") return <FAQ items={pageFor(slug, locale).faqItems} title={title} />;
  return <AarIndhold>{(aar) => <FAQ items={pageFor(slug, locale, aar).faqItems} title={title} />}</AarIndhold>;
}
