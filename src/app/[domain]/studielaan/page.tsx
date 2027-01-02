import { AdSlot } from "@/components/ads/AdBanner";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import StudielaanBeregner from "@/components/StudielaanBeregner";
import FAQ from "@/components/FAQ";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import Sidebar from "@/components/Sidebar";
import { ForeloebigSats } from "@/components/ui";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { satserFor } from "@/lib/satser";

const SU = satserFor(AKTIVT_AAR).su;

export async function generateMetadata() {
  return generatePageMetadata("studielaan");
}

export default async function StudielaanPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("studielaan", locale) || getPageData("studielaan", "da")!;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/studielaan`}
          category={pageData.schemaCategory}
          siteName={domainConfig.siteName}
          currency={domainConfig.currency}
        />
        <FAQSchema items={pageData.faqItems} />
        <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/studielaan" }]} />

        <h1 className="text-3xl font-bold mb-2 dark:text-white">{pageData.title}</h1>
        <p className="text-gray-600 dark:text-gray-300 mb-8">
          {pageData.description}
        </p>

        <StudielaanBeregner />
        <AdSlot />

        {locale === "da" && (
        <div className="mt-12 prose dark:prose-invert max-w-none">
          <h2>Tilbagebetaling af SU-lån</h2>
          <p>
            Tilbagebetalingen starter 1. januar året efter det år, hvor uddannelsen slutter.
            Almindelig SU-gæld betales typisk hver {SU.loan.repaymentFrequencyMonths}. måned.
            Den officielle løbetid følger lånets størrelse: {SU.loan.repaymentMinYears} år
            op til {SU.loan.repaymentFirstBandMaxDebt.toLocaleString("da-DK")} kr. og op til{" "}
            {SU.loan.repaymentMaxYears} år fra{" "}
            {SU.loan.repaymentLastBandMinDebt.toLocaleString("da-DK")} kr. Se{" "}
            <a href={SU.sources.loanRepayment} target="_blank" rel="noopener noreferrer" className="underline">Udbetaling Danmarks oversigt over løn, løbetid og betalinger</a>.
          </p>
          <p>
            Værktøjet viser et <strong>hypotetisk månedsscenario</strong> med annuity og
            brugerflere valgfri løbetid på {SU.loan.repaymentMinYears}-{SU.loan.repaymentMaxYears}
            år. Det er ikke Udbetaling Danmarks endelige afdragsplan, som betales hver anden måned
            og afhænger af den oprindelige gæld.
          </p>
          <ForeloebigSats aar={AKTIVT_AAR} felter={["su.loan.afterGraduationRate"]} />
          <p>
            Pr. {SU.loan.afterGraduationRateVerifiedAt} er renten {(SU.loan.duringStudyRate * 100).toLocaleString("da-DK")} % under studiet og {(SU.loan.afterGraduationRate * 100).toLocaleString("da-DK")} % fra {SU.loan.afterGraduationRateFrom} efter uddannelsen. Se{" "}
            <a href={SU.sources.loanInterest} target="_blank" rel="noopener noreferrer" className="underline">de officielle rentesatser</a> og{" "}
            <a href={SU.sources.loan} target="_blank" rel="noopener noreferrer" className="underline">SU-lånssatserne</a>.
          </p>

          <h2>Fordele ved ekstra afdrag</h2>
          <p>
            Selvom renten på SU-lån er lav, kan <strong>ekstra afdrag</strong> stadig spare dig penge. Jo hurtigere du betaler ned, jo mindre <strong>rente</strong> betaler du samlet. Brug beregneren til at se den præcise effekt.
          </p>

          <h2>Tips til studielån</h2>
          <ul>
            <li><strong>Betal mindst minimumsydelsen:</strong> Undgå rykkere og ekstra gebyrer</li>
            <li><strong>Overvej ekstra afdrag:</strong> Selv 500 kr./md. ekstra gør en forskel</li>
            <li><strong>Prioriter dyr gæld først:</strong> Har du forbrugslån, betal dem først — de har højere rente</li>
            <li><strong>Se den aktuelle rente:</strong> SU-lånerenten er variabel og fastsættes løbende af Udbetaling Danmark</li>
            <li><strong>Søg nedsat ydelse:</strong> Ved lav indkomst kan du få reduceret din ydelse</li>
          </ul>
        </div>
        )}

        <FAQ items={pageData.faqItems} />
        <RelatedCalculators current="/studielaan" />
      </div>

      <Sidebar currentHref="/studielaan" />
    </div>
  );
}
