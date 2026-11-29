import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { TILFAELDIG_SOURCES, TILFAELDIG_TOOLS, TilfaeldighedForklaring } from "@/components/tilfaeldig/content";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CalcIcon } from "@/components/ui/icons";

export async function generateMetadata() {
  return generatePageMetadata("tilfaeldig");
}

export default async function TilfaeldigPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("tilfaeldig", "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/tilfaeldig`}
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
              { name: pageData.title, href: "/tilfaeldig" },
            ]}
          />
        }
        title={pageData.title}
        intro="Vælg et værktøj. Alle trækker med ægte tilfældighed fra din browser, og intet bliver gemt."
        next={[
          { href: "/lommeregner", title: "Lommeregner", description: "Regn hurtigt med procent og parenteser" },
          { href: "/del-regning", title: "Del regningen", description: "Fordel en regning ligeligt mellem flere" },
          { href: "/dato", title: "Datoberegner", description: "Dage mellem datoer og nedtælling" },
        ]}
        content={
          <>
            <ContentSection title="Hvilket værktøj skal jeg vælge?" defaultOpen>
              <ul>
                <li><strong>To muligheder:</strong> <Link href="/plat-eller-krone">plat eller krone</Link>.</li>
                <li><strong>Et tal fra 1 til 6, eller en sum til et spil:</strong> <Link href="/terning">terning</Link>.</li>
                <li><strong>Mange navne eller valg, og det skal være sjovt at se på:</strong> <Link href="/lykkehjul">lykkehjul</Link>.</li>
                <li><strong>En eller flere vindere ad gangen:</strong> <Link href="/lodtraekning">lodtrækning</Link>.</li>
                <li><strong>Et tal i et bestemt interval:</strong> <Link href="/lodtraekning#tal">tilfældigt tal</Link>.</li>
              </ul>
            </ContentSection>
            <TilfaeldighedForklaring outcomes={6} noun="udfald (fx en terning)" />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/tilfaeldig" />
          </>
        }
        sources={{ verifiedAt: TILFAELDIG_FAKTA.verifiedAt, items: TILFAELDIG_SOURCES }}
      >
        <nav aria-label="Tilfældige værktøjer">
          <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
            {TILFAELDIG_TOOLS.map((tool) => (
              <li key={tool.href}>
                <Link
                  href={tool.href}
                  className="group flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2"
                >
                  <CalcIcon href={tool.href.split("#")[0]} className="size-6 shrink-0 text-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-semibold text-ink group-hover:underline">{tool.title}</span>
                    <span className="block text-[0.9375rem] text-ink-3">{tool.description}</span>
                  </span>
                  <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-ink-3" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </CalculatorShell>
    </>
  );
}
