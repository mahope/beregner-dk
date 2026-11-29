import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import PlatEllerKroneBeregner from "@/components/tilfaeldig/PlatEllerKroneBeregner";
import { otherTools, TILFAELDIG_SOURCES, TilfaeldighedForklaring } from "@/components/tilfaeldig/content";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { pct } from "@/lib/page-data-tilfaeldig";
import { generatePageMetadata } from "@/lib/page-helpers";
import { sameSideStreakProbability, TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";

export async function generateMetadata() {
  return generatePageMetadata("plat-eller-krone");
}

const n = (value: number) => value.toLocaleString("da-DK");
const MOENT = TILFAELDIG_FAKTA.moentStudie;
const STIMER = [2, 3, 4, 5, 6, 8, 10].map((laengde) => ({
  laengde: `${laengde} ens i træk`,
  chance: pct(sameSideStreakProbability(laengde), 2),
  hver: `1 ud af ${n(1 / sameSideStreakProbability(laengde))}`,
}));

export default async function PlatEllerKronePage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("plat-eller-krone", "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/plat-eller-krone`}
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
              { name: pageData.title, href: "/plat-eller-krone" },
            ]}
          />
        }
        title={pageData.title}
        intro="Tryk på knappen for at kaste mønten. Plat og krone har præcis samme chance."
        next={otherTools("/plat-eller-krone")}
        content={
          <>
            <ContentSection title="Er plat eller krone fair?" defaultOpen>
              <p>
                Ja, her er det præcis 50/50. Hvert kast bruger browserens kryptografiske generator, og mønten husker ikke
                de forrige kast. Har der været plat fem gange, er chancen for krone i næste kast stadig {pct(0.5)}.
              </p>
              <p>
                En rigtig mønt er en anelse skæv. I et forsøg med {n(MOENT.kast)} kast landede mønten på
                samme side, som den lå med op, i {pct(MOENT.sammeSide)} af kastene. Plat og krone kom lige ofte, når
                startsiden var tilfældig. Vil du kaste en rigtig mønt helt fair, så lad en anden vælge, hvilken side der
                skal ligge op.
              </p>
            </ContentSection>

            <ContentSection title="Hvor tit kommer mange ens i træk?">
              <p>
                Chancen for, at de næste kast alle bliver den side, du har valgt på forhånd, halveres for hvert kast. Kaster
                du mange gange, kommer lange stimer alligevel oftere, end de fleste tror.
              </p>
              <ResponsiveTable
                caption="Chancen for ens kast i træk"
                hideCaption
                columns={[
                  { key: "laengde", header: "Stime" },
                  { key: "chance", header: "Chance", align: "right" },
                  { key: "hver", header: "Svarer til", align: "right" },
                ]}
                rows={STIMER}
              />
            </ContentSection>

            <ContentSection title="Når I skal afgøre noget med plat eller krone">
              <ul>
                <li>Aftal, hvem der har plat, og hvem der har krone, før nogen trykker.</li>
                <li>Aftal, om det er bedst af ét eller bedst af tre, før første kast.</li>
                <li>Skal flere end to vælges imellem, er <Link href="/lykkehjul">lykkehjulet</Link> eller{" "}
                  <Link href="/lodtraekning">lodtrækningen</Link> bedre end at kaste mange gange.</li>
              </ul>
            </ContentSection>

            <TilfaeldighedForklaring outcomes={2} noun="sider" />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/plat-eller-krone" />
          </>
        }
        sources={{
          verifiedAt: TILFAELDIG_FAKTA.verifiedAt,
          items: [{ label: MOENT.label, url: MOENT.url }, ...TILFAELDIG_SOURCES],
        }}
      >
        <PlatEllerKroneBeregner />
      </CalculatorShell>
    </>
  );
}
