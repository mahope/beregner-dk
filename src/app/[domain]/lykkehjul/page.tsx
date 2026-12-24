import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import LykkehjulBeregner from "@/components/tilfaeldig/LykkehjulBeregner";
import { otherTools, TILFAELDIG_SOURCES, TilfaeldighedForklaring } from "@/components/tilfaeldig/content";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { pct } from "@/lib/page-data-tilfaeldig";
import { generatePageMetadata } from "@/lib/page-helpers";
import { TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";

export async function generateMetadata() {
  return generatePageMetadata("lykkehjul");
}

const n = (value: number) => value.toLocaleString("da-DK");

export default async function LykkehjulPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("lykkehjul", "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/lykkehjul`}
        category={pageData.schemaCategory}
        siteName={domainConfig.siteName}
        currency={domainConfig.currency}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: pageData.title, href: "/lykkehjul" },
            ]}
          />
        }
        title={pageData.title}
        intro="Skriv dine egne felter i listen, og tryk på Drej hjulet. Alle felter har samme chance."
        next={otherTools("/lykkehjul")}
        content={
          <>
            <ContentSection title="Sådan laver du dit eget lykkehjul" defaultOpen>
              <ol>
                <li>Skriv ét felt pr. linje i listen, eller indsæt en liste adskilt med kommaer.</li>
                <li>Tryk på <strong>Drej hjulet</strong>. Vinderen står under hjulet og bliver læst op af skærmlæsere.</li>
                <li>Tryk på <strong>Fjern … fra hjulet</strong> for at trække igen blandt resten, fx til en rækkefølge.</li>
                <li>Tryk på <strong>Del hjulet</strong> for at sende det samme hjul til andre.</li>
              </ol>
              <p>
                Hjulet kan have op til {n(TILFAELDIG_FAKTA.maksNavne)} felter. Med 10 felter har hvert felt{" "}
                {pct(1 / 10)} chance, med 30 felter {pct(1 / 30)}.
              </p>
            </ContentSection>

            <ContentSection title="Idéer til lykkehjulet">
              <ul>
                <li>I klassen: hvem skal læse op, eller hvilken gruppe skal fremlægge først?</li>
                <li>Derhjemme: hvad skal vi have til aftensmad, og hvem skal tømme opvaskemaskinen?</li>
                <li>Til fest og julefrokost: pakkeleg, quiz-kategorier eller hvem der holder tale.</li>
                <li>På arbejdet: rækkefølgen på morgenmødet eller hvem der tager referat.</li>
              </ul>
              <p>
                Skal du trække flere vindere på én gang, er <Link href="/lodtraekning">lodtrækningen</Link> hurtigere. Skal der
                kun vælges mellem to, kan du kaste <Link href="/plat-eller-krone">plat eller krone</Link>.
              </p>
            </ContentSection>

            <ContentSection title="Del hjulet uden at dele data med os">
              <p>
                Når du trykker på Del hjulet, bliver felterne lagt i linket efter tegnet #. Den del af et link bliver ikke
                sendt til serveren, når linket åbnes. Siden fjerner den også fra adresselinjen, før vores besøgsstatistik
                indlæses, så den ikke kommer med dér. Navnene findes altså kun i linket og i browseren hos dem, du sender
                det til.
              </p>
            </ContentSection>

            <TilfaeldighedForklaring outcomes={6} noun="felter (med standardlisten)" />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/lykkehjul" />
          </>
        }
        sources={{ verifiedAt: TILFAELDIG_FAKTA.verifiedAt, items: TILFAELDIG_SOURCES }}
      >
        <LykkehjulBeregner />
      </CalculatorShell>
    </>
  );
}
