import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import TerningBeregner from "@/components/tilfaeldig/TerningBeregner";
import { otherTools, TILFAELDIG_SOURCES, TilfaeldighedForklaring } from "@/components/tilfaeldig/content";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { DICE_FACTS, pct } from "@/lib/page-data-tilfaeldig";
import { generatePageMetadata } from "@/lib/page-helpers";
import { atLeastOneFaceProbability, diceSumTable, TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";

export async function generateMetadata() {
  return generatePageMetadata("terning");
}

const TO = diceSumTable(2).map((row) => ({
  sum: String(row.sum),
  maader: `${row.ways} af ${DICE_FACTS.TO_UDFALD}`,
  chance: pct(row.probability),
}));

const SEKSER = [1, 2, 3, 4, 6, 10].map((slag) => ({
  slag: slag === 1 ? "1 slag" : `${slag} slag`,
  chance: pct(atLeastOneFaceProbability(slag)),
}));

export default async function TerningPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("terning", "da")!;
  const { TO_MEST, TRE_MEST } = DICE_FACTS;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/terning`}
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
              { name: pageData.title, href: "/terning" },
            ]}
          />
        }
        title={pageData.title}
        intro={`Vælg 1 til ${TILFAELDIG_FAKTA.maksTerninger} terninger og slå. Summen står under terningerne.`}
        next={otherTools("/terning")}
        content={
          <>
            <ContentSection title="Hvilken sum er mest sandsynlig?" defaultOpen>
              <p>
                Med to terninger er {TO_MEST.sum} den hyppigste sum: den kan slås på {TO_MEST.ways} af {DICE_FACTS.TO_UDFALD} måder, så chancen
                er {pct(TO_MEST.probability)}. Med tre terninger er det {TRE_MEST.map((r) => r.sum).join(" og ")}, med{" "}
                {pct(TRE_MEST[0].probability)} hver.
              </p>
              <ResponsiveTable
                caption="Summen af to terninger: antal måder og chance"
                hideCaption
                columns={[
                  { key: "sum", header: "Sum" },
                  { key: "maader", header: "Måder", align: "right" },
                  { key: "chance", header: "Chance", align: "right" },
                ]}
                rows={TO}
              />
            </ContentSection>

            <ContentSection title="Chancen for mindst én sekser">
              <p>
                Chancen for ingen sekser i ét slag er 5/6. For flere slag ganges den med sig selv, og resten er chancen for
                mindst én sekser. Allerede ved fire slag er det mere sandsynligt end ikke.
              </p>
              <ResponsiveTable
                caption="Chancen for mindst én sekser"
                hideCaption
                columns={[
                  { key: "slag", header: "Antal slag" },
                  { key: "chance", header: "Mindst én sekser", align: "right" },
                ]}
                rows={SEKSER}
              />
            </ContentSection>

            <ContentSection title="Til brætspil og Yatzy">
              <ul>
                <li>Mangler en terning til Ludo, Matador eller Yatzy, kan du slå med op til {TILFAELDIG_FAKTA.maksTerninger} her.</li>
                <li>Seneste slag står under resultatet, så I kan se, hvad der blev slået.</li>
                <li>Skal der vælges en tilfældig spiller, der starter, er <Link href="/lykkehjul">lykkehjulet</Link> nemmere.</li>
              </ul>
            </ContentSection>

            <TilfaeldighedForklaring outcomes={6} noun="sider" />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/terning" />
          </>
        }
        sources={{ verifiedAt: TILFAELDIG_FAKTA.verifiedAt, items: TILFAELDIG_SOURCES }}
      >
        <TerningBeregner />
      </CalculatorShell>
    </>
  );
}
