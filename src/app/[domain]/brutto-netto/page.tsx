import { AdSlot } from "@/components/ads/AdBanner";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { kommunerFor } from "@/lib/kommuner";
import { satserFor, valgbareAar } from "@/lib/satser";
import BruttoNettoBeregner from "@/components/BruttoNettoBeregner";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import Sidebar from "@/components/Sidebar";
import { ForeloebigSats } from "@/components/ui";
import { AarTitel, AarBeskrivelse, AarFaq } from "@/components/AarSide";
import { AarIndhold } from "@/components/AarIndhold";

const procent = (n: number, dec = 2) => n.toLocaleString("da-DK", { maximumFractionDigits: dec });
/** Copy for one rate year. */
function Brodtekst({ aar }: { aar: number }) {
  const SATSER_VIST = satserFor(aar).skat;
  const KOMMUNER = kommunerFor(aar);
  const KOMMUNESKAT_MIN = Math.min(...KOMMUNER.map((k) => k.kommuneskat));
  const KOMMUNESKAT_MAX = Math.max(...KOMMUNER.map((k) => k.kommuneskat));

  return (
    <div className="mt-12 prose dark:prose-invert max-w-none">
      <h2>Fra netto til brutto — den omvendte skatteberegning</h2>
      <p>
        Denne beregner gør det modsatte af en normal skatteberegning. I stedet for at taste din bruttoløn ind og se hvad du får udbetalt, taster du din <strong>ønskede udbetaling</strong> ind og ser hvad du skal tjene brutto.
      </p>

      <h2>Perfekt til lønforhandling</h2>
      <p>
        Når du forhandler løn, er det nyttigt at vide præcis hvad en <strong>lønforhøjelse</strong> betyder for din udbetaling — og omvendt. Hvis du fx ønsker 2.000 kr. mere udbetalt om måneden, skal du typisk forhandle dig til <strong>3.500-4.000 kr. mere i bruttoløn</strong> (afhængigt af din skatteprocent).
      </p>

      <h2>Hvad trækkes fra din løn i {aar}?</h2>
      <ForeloebigSats aar={aar} felter={["skat.mellemskatGraense", "skat.bundskat"]} />
      <ul>
        <li><strong>AM-bidrag ({procent(SATSER_VIST.amBidrag * 100)} %):</strong> Trækkes af bruttolønnen før skat</li>
        <li><strong>Bundskat ({procent(SATSER_VIST.bundskat * 100)} %):</strong> Af indkomsten efter AM-bidrag minus personfradraget</li>
        <li><strong>Kommuneskat (ca. 25 %):</strong> Varierer fra {procent(KOMMUNESKAT_MIN)} % til {procent(KOMMUNESKAT_MAX)} % afhængigt af kommune</li>
        <li><strong>Kirkeskat (ca. {procent(SATSER_VIST.kirkeskatSnitMedlemmer * 100, 1)} %):</strong> Valgfri — kun for medlemmer af folkekirken</li>
        <li><strong>Mellemskat ({procent(SATSER_VIST.mellemskat * 100)} %):</strong> Over {SATSER_VIST.mellemskatGraense.toLocaleString("da-DK")} kr./år efter AM-bidrag</li>
        <li><strong>Topskat ({procent(SATSER_VIST.topskat * 100)} %):</strong> Over {SATSER_VIST.topskatGraense.toLocaleString("da-DK")} kr./år efter AM-bidrag</li>
      </ul>
    </div>
  );
}

export async function generateMetadata() {
  return generatePageMetadata("brutto-netto");
}

export default async function BruttoNettoPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("brutto-netto", locale) || getPageData("brutto-netto", "da")!;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/brutto-netto`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, label: <AarTitel slug="brutto-netto" locale={locale} />, href: "/brutto-netto" }]} />

        <h1 className="text-3xl font-bold mb-2 dark:text-white"><AarTitel slug="brutto-netto" locale={locale} /></h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          <AarBeskrivelse slug="brutto-netto" locale={locale} />
        </p>

        <BruttoNettoBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
        <AdSlot />

        {locale === "da" && <AarIndhold>{(aar) => <Brodtekst aar={aar} />}</AarIndhold>}

        <AarFaq slug="brutto-netto" locale={locale} />
        <RelatedCalculators current="/brutto-netto" />
      </div>

      <Sidebar currentHref="/brutto-netto" />
    </div>
  );
}
