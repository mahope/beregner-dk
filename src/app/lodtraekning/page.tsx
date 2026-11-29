import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import LodtraekningBeregner from "@/components/tilfaeldig/LodtraekningBeregner";
import { otherTools, TILFAELDIG_SOURCES, TilfaeldighedForklaring } from "@/components/tilfaeldig/content";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { pct } from "@/lib/page-data-tilfaeldig";
import { generatePageMetadata } from "@/lib/page-helpers";
import { TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";

export async function generateMetadata() {
  return generatePageMetadata("lodtraekning");
}

export default async function LodtraekningPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("lodtraekning", "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/lodtraekning`}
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
              { name: pageData.title, href: "/lodtraekning" },
            ]}
          />
        }
        title={pageData.title}
        intro="Skriv navnene, vælg antal vindere og træk. Længere nede kan du trække et tilfældigt tal."
        next={otherTools("/lodtraekning")}
        content={
          <>
            <ContentSection title="Sådan er lodtrækningen fair" defaultOpen>
              <p>
                Første vinder trækkes blandt alle navne, anden blandt dem der er tilbage, og så videre. Med 20 deltagere og
                3 vindere har hver deltager {pct(3 / 20)} chance for at være blandt vinderne. Står et navn to gange, har det
                navn dobbelt chance.
              </p>
              <p>
                Til en konkurrence kan du tage et skærmbillede af resultatet. Vinderne står i den rækkefølge, de blev trukket,
                så nummer 2 og 3 kan bruges som reserver.
              </p>
            </ContentSection>

            <ContentSection title="Tilfældigt tal mellem 1 og 100 og andre intervaller">
              <ul>
                <li>Begge grænser kan komme ud: 1 til 6 giver det samme som en <Link href="/terning">terning</Link>.</li>
                <li>Negative tal og meget store intervaller virker også.</li>
                <li>
                  Med <strong>Uden gentagelser</strong> kommer hvert tal højst én gang, som ved kugler i lotto. Du kan trække
                  op til {TILFAELDIG_FAKTA.maksTal} tal ad gangen.
                </li>
              </ul>
            </ContentSection>

            <TilfaeldighedForklaring outcomes={100} noun="tal (1 til 100)" />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/lodtraekning" />
          </>
        }
        sources={{ verifiedAt: TILFAELDIG_FAKTA.verifiedAt, items: TILFAELDIG_SOURCES }}
      >
        <LodtraekningBeregner />
      </CalculatorShell>
    </>
  );
}
