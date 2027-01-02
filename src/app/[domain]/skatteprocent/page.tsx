import { AdSlot } from "@/components/ads/AdBanner";
import Link from "next/link";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { beregnSkat } from "@/lib/skattefordeling";
import { kommunerFor, kommunerSnitFor } from "@/lib/kommuner";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { satserFor, valgbareAar } from "@/lib/satser";
import SkatteprocentBeregner from "@/components/SkatteprocentBeregner";
import { ForeloebigSats } from "@/components/ui";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import Sidebar from "@/components/Sidebar";
import { AarTitel, AarBeskrivelse, AarFaq } from "@/components/AarSide";
import { AarIndhold } from "@/components/AarIndhold";

const kr = (n: number) => n.toLocaleString("da-DK", { maximumFractionDigits: 0 });
const pct = (n: number) => n.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Percent without forced decimals: 8 and 7,5, not 8,00 and 7,50. */
const pctKort = (n: number) => n.toLocaleString("da-DK", { maximumFractionDigits: 2 });

const EKSEMPEL = 500_000;
/** Copy for one rate year. */
function Brodtekst({ aar }: { aar: number }) {
  const SATSER_VIST = satserFor(aar).skat;
  const KOMMUNER = kommunerFor(aar);
  const KBH_RAEKKE = KOMMUNER.find((k) => k.navn === "København");
  const KBH_KOMMUNESKAT = KBH_RAEKKE?.kommuneskat ?? kommunerSnitFor(aar);
  const KBH_KIRKESKAT = KBH_RAEKKE?.kirkeskat ?? 0;
  const KBH = beregnSkat(
    { bruttoloen: EKSEMPEL, kommuneskat: KBH_KOMMUNESKAT / 100, kirkeskat: KBH_KIRKESKAT / 100 },
    SATSER_VIST,
  )!;
  const LAVESTE = [...KOMMUNER].sort((a, b) => a.kommuneskat - b.kommuneskat)[0];
  const HOEJESTE = [...KOMMUNER].sort((a, b) => b.kommuneskat - a.kommuneskat)[0];
  const KIRKE_MIN = Math.min(...KOMMUNER.map((k) => k.kirkeskat));
  const KIRKE_MAX = Math.max(...KOMMUNER.map((k) => k.kirkeskat));

  return (
    <div className="mt-12 prose max-w-none">
      <h2>Hvad er skatteprocent?</h2>
      <ForeloebigSats aar={aar} felter={["skat.mellemskatGraense", "skat.bundskat"]} />
      <p>
        Skatteprocent er den samlede skat du betaler af din indkomst, udtrykt i procent. Den
        består af flere dele: <strong>AM-bidrag</strong> ({pctKort(SATSER_VIST.amBidrag * 100)} % af bruttolønnen),{" "}
        <strong>bundskat</strong> ({pct(SATSER_VIST.bundskat * 100)} % af indkomsten efter AM-bidrag og personfradrag),{" "}
        <strong>kommuneskat</strong> ({pct(LAVESTE.kommuneskat)}-{pct(HOEJESTE.kommuneskat)} % afhængig af kommune), <strong>kirkeskat</strong>{" "}
        ({pct(KIRKE_MIN)}-{pct(KIRKE_MAX)} % for medlemmer af folkekirken), <strong>mellemskat</strong> ({pctKort(SATSER_VIST.mellemskat * 100)} % af
        indkomst over {kr(SATSER_VIST.mellemskatGraense)} kr. efter AM-bidrag) og{" "}
        <strong>topskat</strong> ({pctKort(SATSER_VIST.topskat * 100)} % af indkomst over {kr(SATSER_VIST.topskatGraense)} kr.
        efter AM-bidrag).
      </p>
      <p>
        Den effektive skattesats — altså den samlede skat divideret med bruttolønnen — ligger
        typisk mellem 30 og 40 % for en almindelig lønmodtager, men kan være højere for høje
        indkomster.
      </p>

      <h2>Eksempel: {kr(EKSEMPEL)} kr. i København</h2>
      <p>
        Med en bruttoløn på <strong>{kr(EKSEMPEL)} kr.</strong> i København (kommuneskat{" "}
        {pct(KBH_KOMMUNESKAT)} %, kirkeskat {pct(KBH_KIRKESKAT)} %) betaler du{" "}
        <strong>{kr(KBH.samletSkat)} kr.</strong> i skat pr. år — en effektiv skattesats på{" "}
        <strong>{pct(KBH.effektivSkat)} %</strong>. Du får{" "}
        <strong>{kr(KBH.nettoAar)} kr.</strong> om året efter skat.
      </p>

      <h2>Kommuneskat i alle kommuner</h2>
      <p>
        Kommuneskatten varierer fra <strong>{pct(LAVESTE.kommuneskat)} %</strong> i{" "}
        {LAVESTE.navn} til <strong>{pct(HOEJESTE.kommuneskat)} %</strong> i {HOEJESTE.navn}.
        Danmarks gennemsnit er <strong>{pct(kommunerSnitFor(aar))} %</strong>. Værktøjet ovenfor
        viser alle {KOMMUNER.length} kommuner med deres satser og den skat, du betaler i hver
        kommune.
      </p>

      <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 my-6 not-prose rounded">
        <p className="font-medium text-blue-800 dark:text-blue-300">Vejledende beregning</p>
        <p className="text-blue-700 dark:text-blue-400">
          Beregneren giver et estimat med {aar}-satserne. Den præcise skat afhænger af din
          skattepligtige indkomst, fradrag og kommune. Læs mere på{" "}
          <a
            href="https://www.skm.dk/satser/statistik/kommuneskatter"
            className="underline"
            rel="noopener noreferrer"
          >
            skm.dk
          </a>
          .
        </p>
      </div>
    </div>
  );
}

export async function generateMetadata() {
  return generatePageMetadata("skatteprocent");
}

export default async function SkatteprocentPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("skatteprocent", locale) || getPageData("skatteprocent", "da")!;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/skatteprocent`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <Breadcrumbs
          items={[
            { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
            { name: pageData.title, label: <AarTitel slug="skatteprocent" locale={locale} />, href: "/skatteprocent" },
          ]}
        />

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4"><AarTitel slug="skatteprocent" locale={locale} /></h1>
          <p className="text-lg text-gray-600 dark:text-gray-400"><AarBeskrivelse slug="skatteprocent" locale={locale} /></p>
        </div>

        <SkatteprocentBeregner
          standardAar={locale === "da" ? AKTIVT_AAR : 2026}
          valgbareAar={locale === "da" ? valgbareAar() : []}
        />
        <AdSlot />

        {locale === "da" && <AarIndhold>{(aar) => <Brodtekst aar={aar} />}</AarIndhold>}

        <section className="mt-12">
          <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 not-prose rounded">
            <p className="font-medium text-blue-800 dark:text-blue-300">Relaterede beregninger</p>
            <p className="text-blue-700 dark:text-blue-400">
              Se også{" "}
              <Link href="/kirkeskat" className="underline font-medium">
                kirkeskat-beregneren
              </Link>
              ,{" "}
              <Link href="/brutto-netto" className="underline font-medium">
                brutto-netto-beregneren
              </Link>{" "}
              og{" "}
              <Link href="/topskat" className="underline font-medium">
                topskat-beregneren
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="mt-12">
          <AarFaq slug="skatteprocent" locale={locale} title="Ofte stillede spørgsmål om skatteprocent" />
        </section>

        <section className="mt-12">
          <RelatedCalculators current="/skatteprocent" />
        </section>
      </div>

      <Sidebar currentHref="/skatteprocent" />
    </div>
  );
}
