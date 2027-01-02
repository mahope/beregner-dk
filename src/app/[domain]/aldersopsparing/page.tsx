import { AdSlot } from "@/components/ads/AdBanner";
import Link from "next/link";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import AldersopsparingsBeregner from "@/components/AldersopsparingsBeregner";
import FAQ from "@/components/FAQ";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import { formatBelob } from "@/lib/format";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { satserFor, valgbareAar } from "@/lib/satser";
import {
  ALDERSOPSPARING_2026,
  ALDERSOPSPARING_KILDER,
  PENSIONSUDBETALINGSALDER,
} from "@/lib/aldersopsparing";

/** Contribution limits for the displayed year. */
const AKTIV = satserFor(AKTIVT_AAR).aldersopsparing;

const kr = (vaerdi: number) => `${formatBelob(vaerdi, "da")} kr.`;

export async function generateMetadata() {
  return generatePageMetadata("aldersopsparing");
}

export default async function AldersopsparingPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("aldersopsparing", locale) || getPageData("aldersopsparing", "da")!;

  return (
    <div>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/aldersopsparing`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs
        items={[
          { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
          { name: pageData.title, href: "/aldersopsparing" },
        ]}
      />

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <article>
          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{pageData.title}</h1>
            <p className="text-lg text-gray-600 leading-relaxed">{pageData.description}</p>
          </header>

          <section className="mb-12">
            <AldersopsparingsBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
            <AdSlot />
          </section>

          {locale === "da" && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Hvor meget må du indbetale til aldersopsparing?
              </h2>
              <div className="prose max-w-none text-gray-700 space-y-4">
                <p>
                  Der er to beløbsgrænser i {AKTIVT_AAR}: <strong>{kr(AKTIV.grundbeloeb)}</strong>{" "}
                  er grundbeløbet, alle kan indbetale uden at betale afgift. Fra det syvende indkomstår
                  før det indkomstår, hvor du når din folkepensionsalder, kan beløbet normalt stige til{" "}
                  <strong>{kr(AKTIV.hoejtBeloeb)}</strong> pr. år.
                </p>
                <p>
                  Grænsen gælder for dine og din arbejdsgivers indbetalinger tilsammen. Indbetaler arbejdsgiveren
                  allerede til din aldersopsparing, trækkes det fra, før du selv kan indbetale
                  restbeløbet.
                </p>
                <p>
                  <strong>Der er intet fradrag.</strong> Det er den forskel, der skiller
                  aldersopsparing fra ratepension og livrente: du indbetaler penge, du allerede har
                  betalt skat for. Skattefordelen kommer først ved udbetalingen, som er skatte- og
                  afgiftsfri.
                </p>
              </div>
              <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-3 text-left">År til din folkepensionsalder</th>
                    <th className="border p-3 text-left">Du må indbetale</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border p-3">8 år eller mere</td>
                    <td className="border p-3">{kr(AKTIV.grundbeloeb)}</td>
                  </tr>
                  <tr>
                    <td className="border p-3">7 år eller mindre, hvis 10-års-reglen ikke gælder dig</td>
                    <td className="border p-3">{kr(AKTIV.hoejtBeloeb)}</td>
                  </tr>
                </tbody>
              </table>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                <a className="underline" href={AKTIV.source}>Beløbsgrænser for {AKTIVT_AAR}</a>, kontrolleret 20. december 2026.
              </p>
              <h3 id="ti-aars-reglen" className="mt-6 text-xl font-semibold">Hvornår gælder 10-års-reglen?</h3>
              <p className="mt-2">
                Er du begyndt at få fx ratepension efter 1. april 2018 og højst ti år før din
                folkepensionsalder, kan du miste retten til den høje grænse fra året efter første
                udbetaling. Brug i så fald grundbeløbet, også når du har syv år eller mindre tilbage.
              </p>
              <p className="mt-2">
                Find årets indbetalinger i din pensionsoversigt, og træk dem fra den grænse, der
                gælder for dig. Husk aftalte indbetalinger resten af året. Vil du spare mere op,
                kan du <Link className="underline" href="/opsparing">beregne væksten i en almindelig opsparing</Link>.
              </p>
              <p className="mt-2 text-sm text-gray-600">
                <a className="underline" href="https://skat.dk/borger/pension-og-efterloen/aldersopsparing-og-aldersforsikring">Skattestyrelsens eksempler</a> og{" "}
                <a className="underline" href="https://info.skat.dk/data.aspx?oid=2090385">Den juridiske vejledning om afgift</a>, hentet 20. december 2026.
              </p>
            </section>
          )}

          {locale === "da" && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Sådan beskattes aldersopsparing
              </h2>
              <div className="prose max-w-none text-gray-700 space-y-3">
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>Indbetaling:</strong> Du får ikke fradrag. Indbetaler du mere end din
                    grænse, betaler du normalt 20 % af det overskydende beløb. Har du mistet retten
                    til den høje grænse på grund af <a href="#ti-aars-reglen" className="underline">10-års-reglen</a>,
                    betaler du i stedet 40 % af beløbet over grundbeløbet. Skattestyrelsen opkræver
                    afgiften via årsopgørelsen.
                  </li>
                  <li>
                    <strong>Afkast:</strong> beskattes med {formatBelob(ALDERSOPSPARING_2026.palSats * 100, "da", 1)} % i
                    pensionsafkastskat (PAL). Skatten beregner og indbetaler dit pensionsselskab, så du
                    skal ikke foretage dig noget.
                  </li>
                  <li>
                    <strong>Udbetaling:</strong> skatte- og afgiftsfri, når den sker efter reglerne i
                    ordningen. Udbetalingen tæller ikke som personlig indkomst.
                  </li>
                </ul>
                <p>
                  Ordningen er registreret med skattekode <strong>{ALDERSOPSPARING_2026.skattekode}</strong>.
                </p>
              </div>
            </section>
          )}

          {locale === "da" && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Hvornår kan du få pengene ud?
              </h2>
              <p className="text-gray-700 mb-4">
                For en ordning oprettet fra 1. januar 2018 er udgangspunktet tre år før
                folkepensionsalderen. Har du bevaret en tidligere udbetalingsret, kan din aftale
                give adgang til pengene før. Tjek den konkrete dato hos dit pensionsselskab.
              </p>
              <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-3 text-left">Fødselsdag</th>
                    <th className="border p-3 text-left">Tidligste alder</th>
                  </tr>
                </thead>
                <tbody>
                  {PENSIONSUDBETALINGSALDER.map((kohort) => (
                    <tr key={kohort.fra}>
                      <td className="border p-3">
                        {kohort.til ? `${kohort.fra} – ${kohort.til}` : kohort.fra.startsWith("Før") ? kohort.fra : `${kohort.fra} og senere`}
                      </td>
                      <td className="border p-3">{kohort.alderTekst}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Tabellen bygger på <a className="underline" href="https://info.skat.dk/data.aspx?oid=2048232">Skattestyrelsens overgangsregler</a> og{" "}
                <a className="underline" href="https://www.borger.dk/pension-og-efterloen/folkepension-oversigt/foer-du-gaar-paa-folkepension">folkepensionsaldrene på borger.dk</a>, hentet 20. december 2026.
                Udbetalingen skal være påbegyndt senest første policedag{" "}
                {ALDERSOPSPARING_2026.senesteUdbetalingEfterAlderAar} år efter din
                pensionsudbetalingsalder.
              </p>
            </section>
          )}

          <section className="mb-12">
            <FAQ items={pageData.faqItems} title="Ofte stillede spørgsmål om aldersopsparing" />
          </section>

          <section className="mb-12">
            <RelatedCalculators current="/aldersopsparing" />
            <RelateredeArtikler current="/aldersopsparing" locale={locale} />
          </section>

          {locale === "da" && (
            <section className="border-t pt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Kilder</h2>
              <ul className="text-sm text-gray-600 space-y-1">
                {Object.entries(ALDERSOPSPARING_KILDER).map(([noegle, kilde]) => (
                  <li key={noegle} className="break-words">
                    <a className="underline" href={kilde.url}>{new URL(kilde.url).hostname}</a>{" "}
                    {kilde.beskrivelse}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </article>
      </main>
    </div>
  );
}
