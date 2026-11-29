import Link from "next/link";
import type { ReactNode } from "react";
import BlogArticleSchema from "@/components/BlogArticleSchema";
import Breadcrumbs from "@/components/Breadcrumbs";
import { FAQSchema } from "@/components/StructuredData";
import { ForeloebigSats } from "@/components/ui/ForeloebigSats";
import { BLOG_AAR, FORRIGE_AAR, beregnerMedAar, type Kildelink, kildeNavn } from "@/lib/blog-2027";
import { blog2027, efterfoelgerFor } from "@/lib/blog-2027-meta";
import { blogArtikel, blogSynligDato, formatBlogDato } from "@/lib/blog-artikler";

/**
 * Building blocks for the 2027 rate articles, on the design-system tokens
 * (`docs/design-system.md`): `ink`/`line`/`surface` swap under `.dark` by
 * themselves, so there are no `dark:` pairs and no grey scale classes.
 *
 * A page is `BlogSide` > `Artikel2027` (schema, breadcrumbs, header, body,
 * FAQ, sources) > `NaesteSkridt` > `RelateredeIndlaeg`. The next step stays in
 * the page source, where `naeste-skridt.test.ts` reads it.
 */

export interface FaqPunkt {
  question: string;
  answer: string;
}

export function BlogSide({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-3xl">{children}</div>;
}

export function Artikel2027({
  slug,
  faq,
  kilder,
  children,
}: {
  slug: string;
  faq: readonly FaqPunkt[];
  kilder: readonly Kildelink[];
  children: ReactNode;
}) {
  const meta = blog2027(slug);
  const artikel = blogArtikel(slug);
  const vist = blogSynligDato(artikel);
  return (
    <>
      <BlogArticleSchema slug={slug} title={meta.titel} description={meta.beskrivelse} category={meta.kategori} />
      <FAQSchema items={[...faq]} />
      <Breadcrumbs
        items={[
          { name: "Blog", href: "/blog" },
          { name: meta.kort, href: `/blog/${slug}` },
        ]}
      />
      <article className="prose max-w-none">
        <header className="not-prose mb-8">
          <p className="text-[0.9375rem] font-medium text-accent">{meta.kategori}</p>
          <h1 className="mt-2 text-[1.75rem] leading-tight font-bold text-ink sm:text-4xl">{meta.h1}</h1>
          <p className="mt-3 text-[0.9375rem] text-ink-3">
            {artikel.opdateret ? "Opdateret" : "Udgivet"} <time dateTime={vist}>{formatBlogDato(vist)}</time>,{" "}
            {artikel.laesetidMinutter} min. læsetid
          </p>
        </header>
        {children}
        <FaqListe items={faq} />
        <KildeListe kilder={kilder} />
      </article>
    </>
  );
}

/** Every answer in the HTML, as H3 + paragraph, so the FAQPage schema matches what the reader sees. */
function FaqListe({ items }: { items: readonly FaqPunkt[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="faq">
      <h2 id="faq">Ofte stillede spørgsmål</h2>
      {items.map((item) => (
        <div key={item.question}>
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
        </div>
      ))}
    </section>
  );
}

function KildeListe({ kilder }: { kilder: readonly Kildelink[] }) {
  if (kilder.length === 0) return null;
  return (
    <section aria-labelledby="kilder" className="not-prose mt-10 rounded-lg bg-surface-2 p-5 text-[0.9375rem] text-ink-2">
      <h2 id="kilder" className="text-base font-semibold text-ink">
        Kilder og senest kontrolleret
      </h2>
      <ul className="mt-3 space-y-1.5">
        {kilder.map((k) => (
          <li key={`${k.emne}-${k.url}`}>
            {k.emne}:{" "}
            <a href={k.url} rel="noopener noreferrer" className="text-accent underline underline-offset-2 hover:text-accent-hover">
              {kildeNavn(k.url)}
            </a>
            , læst <time dateTime={k.verifiedAt}>{formatBlogDato(k.verifiedAt)}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface SatsRaekke {
  navn: string;
  gammel: string;
  ny: string;
  aendring: string;
  /** Dotted rate path; the row is marked provisional when the path is provisional in the article year. */
  sti?: string;
}

/**
 * The short answer at the top: the rates for both years in one table, with
 * the same provisional notice the calculators show, and a link to the
 * calculator with the article year preselected.
 */
export function KortSvar({
  titel,
  intro,
  raekker,
  beregner,
  foreloebigeFelter = [],
  kolonner = ["Sats", String(FORRIGE_AAR), String(BLOG_AAR), "Ændring"],
}: {
  titel: string;
  intro: ReactNode;
  raekker: readonly SatsRaekke[];
  /** Calculator link. `medAar` (default) preselects the article year. */
  beregner: { href: string; tekst: string; medAar?: boolean };
  foreloebigeFelter?: readonly string[];
  /** Column headings; the default is rate, last year, this year, change. */
  kolonner?: readonly [string, string, string, string];
}) {
  return (
    <section aria-labelledby="kort-svar" className="not-prose mb-10 rounded-lg border border-line bg-surface p-5">
      <h2 id="kort-svar" className="text-lg font-bold text-ink">
        {titel}
      </h2>
      <div className="mt-2 text-ink-2">{intro}</div>
      <div className="mt-4">
        <ForeloebigSats aar={BLOG_AAR} felter={foreloebigeFelter} />
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be focusable (WCAG 2.1.1) */}
      <div className="mb-scroll-x" role="region" aria-label={titel} tabIndex={0}>
        <table className="w-full border-collapse text-left text-[0.9375rem] tabular-nums">
          <thead>
            <tr className="bg-surface-2 text-ink">
              {kolonner.map((k, i) => (
                <th key={k} scope="col" className={`px-2 py-2 font-semibold sm:px-3 ${i === 0 ? "" : "whitespace-nowrap text-right"}`}>
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {raekker.map((r) => {
              const foreloebig = r.sti !== undefined && foreloebigeFelter.some((f) => f === r.sti);
              return (
                <tr key={r.navn} className="border-t border-line text-ink-2">
                  <th scope="row" className="px-2 py-2 font-medium text-ink sm:px-3">
                    {r.navn}
                  </th>
                  <td className="whitespace-nowrap px-2 py-2 text-right sm:px-3">{r.gammel}</td>
                  <td className="whitespace-nowrap px-2 py-2 text-right font-semibold text-ink sm:px-3">
                    {r.ny}
                    {foreloebig ? <span className="block text-[0.8125rem] font-normal text-warn">foreløbig</span> : null}
                  </td>
                  <td className="whitespace-nowrap px-2 py-2 text-right sm:px-3">{r.aendring}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4">
        <Link
          href={beregner.medAar === false ? beregner.href : beregnerMedAar(beregner.href)}
          className="font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
        >
          {beregner.tekst}
        </Link>
      </p>
    </section>
  );
}

/**
 * A wide prose table that scrolls inside itself on a phone, never the page
 * (`docs/design-system.md`, ResponsiveTable). Keyboard users can focus and
 * scroll it, and the label names it for screen readers.
 */
export function RulleTabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be focusable (WCAG 2.1.1)
    <div className="mb-scroll-x" role="region" aria-label={label} tabIndex={0}>
      <table>{children}</table>
    </div>
  );
}

/** 2-3 related articles, after the next step. */
export function RelateredeIndlaeg({ slug }: { slug: string }) {
  const { relaterede } = blog2027(slug);
  return (
    <section aria-labelledby="laes-ogsaa" className="mt-10 border-t border-line pt-8">
      <h2 id="laes-ogsaa" className="text-lg font-bold text-ink">
        Læs også
      </h2>
      <ul className="mt-3 space-y-2">
        {relaterede.map((r) => (
          <li key={r.slug}>
            <Link
              href={`/blog/${r.slug}`}
              className="inline-flex min-h-11 items-center font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
            >
              {r.titel}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Note at the top of a 2026 article that has a 2027 successor, so the two do
 * not compete for the same reader: the old article says plainly where the new
 * rates are.
 */
export function NyereUdgave({ slug }: { slug: string }) {
  const ny = efterfoelgerFor(slug);
  if (!ny) return null;
  return (
    <aside className="not-prose mb-6 rounded-md border-l-4 border-accent bg-accent-soft px-4 py-3 text-accent-ink" data-nyere-udgave={ny.slug}>
      <p className="font-semibold">Satserne for {BLOG_AAR} er ude.</p>
      <p className="mt-1">
        Denne side viser {FORRIGE_AAR}.{" "}
        <Link href={`/blog/${ny.slug}`} className="font-medium underline underline-offset-2">
          Læs {ny.kort} med de nye satser
        </Link>
      </p>
    </aside>
  );
}
