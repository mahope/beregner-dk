import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import ValutaOmregner from "@/components/ValutaOmregner";
import { BeloebTabel, KursHistorik } from "@/components/valuta/ValutaTabeller";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import { shareImage } from "@/lib/share-image/url";
import {
  ECB_KILDE_URL,
  findPar,
  findValuta,
  formatBeloeb,
  formatKurs,
  formatKursDato,
  KURS_FAKTA,
  kursMellem,
  modsatPar,
  VALUTA_PAR,
  VALUTAER,
} from "@/lib/valuta";
import { eksempelBeloeb, kildeKort, parFaq, parMetadata, valutaNote } from "@/lib/valuta-indhold";
import { hentKurser, hentKurshistorik } from "@/lib/valutakurser-server";

interface PageProps {
  params: Promise<{ par: string }>;
}

/**
 * The host decides the locale, so the page renders per request. The rates
 * themselves come from the data cache (`next.revalidate` on every fetch).
 * Only the eight pairs from the SEO audit exist; any other slug is a 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return VALUTA_PAR.map((p) => ({ par: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { par: slug } = await params;
  const par = findPar(slug);
  const domainConfig = await getCurrentDomainConfig();
  // The pair pages are Danish only; the frozen non-Danish site gets a 404.
  if (!par || domainConfig.locale !== "da") return { robots: { index: false, follow: false } };
  const m = parMetadata(par);
  const url = `${domainConfig.baseUrl}/valuta/${par.slug}`;
  return {
    title: { absolute: m.title },
    description: m.description,
    openGraph: {
      title: m.title,
      description: m.description,
      url,
      type: "website",
      siteName: domainConfig.siteName,
      locale: domainConfig.ogLocale,
      images: shareImage(m.title, "/valuta"),
    },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: shareImage(m.title, "/valuta") },
    alternates: { canonical: url },
  };
}

export default async function ValutaParPage({ params }: PageProps) {
  const { par: slug } = await params;
  const par = findPar(slug);
  const locale = await getLocale();
  if (!par || locale !== "da") notFound();
  const domainConfig = await getCurrentDomainConfig();

  const kursData = await hentKurser();
  const historik = await hentKurshistorik(par.fra, par.til, kursData.dato);
  const kurs = kursMellem(par.fra, par.til, kursData.kurser);
  const omvendt = kursMellem(par.til, par.fra, kursData.kurser);
  const m = parMetadata(par);
  const faq = parFaq(par, kursData);
  const fraNavn = findValuta(par.fra)?.kortNavn ?? par.fra;
  const tilNavn = findValuta(par.til)?.kortNavn ?? par.til;
  const dato = formatKursDato(kursData.dato);
  const b = eksempelBeloeb(par, kursData);
  const note = valutaNote(par);
  const modsat = modsatPar(par);
  const andre = VALUTA_PAR.filter((p) => p.slug !== par.slug && p.slug !== modsat?.slug);

  return (
    <>
      <CalculatorSchema
        name={`Valutaomregner ${par.fra} til ${par.til}`}
        description={m.description}
        url={`${domainConfig.baseUrl}/valuta/${par.slug}`}
        category="FinanceApplication"
      />
      <FAQSchema items={faq} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Økonomi", href: "/kategori/oekonomi" },
              { name: "Valutaomregner", href: "/valuta" },
              { name: m.h1, href: `/valuta/${par.slug}` },
            ]}
          />
        }
        title={m.h1}
        intro={
          kurs !== null ? (
            <>
              1 {par.fra} = <strong className="font-semibold text-ink">{formatKurs(kurs)} {par.til}</strong> ({kildeKort(kursData.kilde)}, {dato}). Skriv et beløb, så regner vi {fraNavn} om til {tilNavn}.
            </>
          ) : (
            <>Skriv et beløb, så regner vi {fraNavn} om til {tilNavn}.</>
          )
        }
        next={[
          modsat
            ? { href: `/valuta/${modsat.slug}`, title: `${modsat.fra} til ${modsat.til}`, description: `Den anden vej: ${tilNavn} til ${fraNavn}` }
            : { href: "/valuta", title: "Valutaomregner", description: `Omregn mellem kroner og ${VALUTAER.length - 1} andre valutaer` },
          { href: "/rejsebudget", title: "Rejsebudget", description: "Læg en plan for, hvad rejsen koster i alt" },
          { href: "/procent", title: "Procentberegner", description: "Regn ud, hvor mange procent kursen har flyttet sig" },
        ]}
        content={
          <>
            <ContentSection title={`Tabel: ${par.fra} til ${par.til}`} defaultOpen>
              <p>
                Typiske beløb omregnet med kursen fra {dato}.
                {kurs !== null && omvendt !== null && (
                  <>
                    {" "}1 {par.fra} er {formatKurs(kurs)} {par.til}, og 1 {par.til} er {formatKurs(omvendt)} {par.fra}.
                  </>
                )}
              </p>
              <BeloebTabel fra={par.fra} til={par.til} kursData={kursData} />
            </ContentSection>

            <ContentSection title={`Kurshistorik for ${par.fra} til ${par.til}, 30 dage`} defaultOpen>
              {historik ? (
                <KursHistorik fra={par.fra} til={par.til} punkter={historik} />
              ) : (
                <p>Kurshistorikken kan ikke hentes lige nu. Dagens kurs ovenfor er stadig gyldig, og historikken kommer tilbage ved næste opdatering.</p>
              )}
              <p className="text-sm text-ink-3">Historikken er Den Europæiske Centralbanks referencekurser. Dagens kurs øverst er fra {kildeKort(kursData.kilde)}, så de kan afvige i sidste decimal.</p>
            </ContentSection>

            <ContentSection title={`Sådan regner du ${fraNavn} om til ${tilNavn}`}>
              {kurs !== null && omvendt !== null && (
                <p>
                  Gang beløbet med kursen: {b.toLocaleString("da-DK")} {par.fra} × {formatKurs(kurs)} = <strong>{formatBeloeb(b * kurs)} {par.til}</strong>. Den anden vej dividerer du med kursen, eller ganger med {formatKurs(omvendt)}.
                </p>
              )}
              {note && <p>{note}</p>}
              <p>
                Kursen er en midtkurs. Banken eller kortet lægger et tillæg oveni, så du får lidt mindre, end tabellen viser. Vælg altid at betale i den lokale valuta, når terminalen spørger.
              </p>
            </ContentSection>

            <ContentSection title="Andre valutapar">
              <ul className="grid gap-x-6 sm:grid-cols-2">
                {andre.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/valuta/${p.slug}`} className="font-medium text-accent underline underline-offset-2">
                      {p.fra} til {p.til}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/valuta" className="font-medium text-accent underline underline-offset-2">
                    Alle valutaer i valutaomregneren
                  </Link>
                </li>
              </ul>
            </ContentSection>

            <FaqSection items={faq} />
            <RelatedCalculators current="/valuta" />
          </>
        }
        sources={{
          verifiedAt: KURS_FAKTA.verifiedAt,
          note: <>Dagens kurs er fra {dato} ({kildeKort(kursData.kilde)}).</>,
          items: [
            { label: "Danmarks Nationalbank: valutakurser", url: KURS_FAKTA.source },
            { label: "Den Europæiske Centralbank: referencekurser", url: ECB_KILDE_URL },
          ],
        }}
      >
        <ValutaOmregner kursData={kursData} startFra={par.fra} startTil={par.til} startBeloeb={b} />
      </CalculatorShell>
    </>
  );
}
