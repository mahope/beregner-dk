import { generatePageMetadata } from "@/lib/page-helpers";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import EnhederBeregner from "@/components/EnhederBeregner";
import FAQ from "@/components/FAQ";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import Sidebar from "@/components/Sidebar";
import Link from "next/link";
import { PopularRail } from "@/components/shell/PopularRail";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { OMREGN_VERIFIED_AT, DEFINITIONER, findPar, formatOmregnet, kortSvar, omregnSti, parPrDimension } from "@/lib/omregn";

export async function generateMetadata() {
  return generatePageMetadata("enheder");
}

export default async function EnhederPage() {
  const domainConfig = await getCurrentDomainConfig();
  const locale = domainConfig.locale;
  const pageData = getPageData("enheder", locale) || getPageData("enheder", "da")!;

  const grupper = parPrDimension();

  // Danish: the shell and the hub for /omregn. Other locales: the old layout,
  // unchanged (the Swedish site is frozen).
  return (
    <>
      {locale === "da" && (
        <>
          <CalculatorSchema
            name={pageData.schemaName}
            description={pageData.schemaDescription}
            url={`${domainConfig.baseUrl}/enheder`}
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
                  { name: pageData.title, href: "/enheder" },
                ]}
              />
            }
            title={pageData.title}
            intro="Vælg en kategori og skriv en værdi, eller gå direkte til en af omregnerne herunder."
            rail={<PopularRail locale="da" currentHref="/enheder" />}
            next={[
              { href: omregnSti("tommer-til-cm"), title: "Tommer til cm", description: kortSvar(findPar("tommer-til-cm")!) },
              { href: "/gram-til-dl", title: "Gram til dl", description: "Mel, sukker og gryn fra vægt til rumfang" },
              { href: "/temperatur", title: "Temperatur", description: "Celsius, fahrenheit og kelvin på én gang" },
            ]}
            content={
              <>
                <ContentSection title="Alle omregnere" defaultOpen>
                  <p>Hver omregner har sin egen side med en tabel over almindelige værdier, formlen og eksempler fra hverdagen.</p>
                  {grupper.map((g) => (
                    <div key={g.dimension}>
                      <h3>{g.navn}</h3>
                      <ul>
                        {g.par.map((p) => (
                          <li key={p.slug}>
                            <Link href={omregnSti(p.slug)}>{p.navn}</Link>: {kortSvar(p)}
                          </li>
                        ))}
                        {g.dimension === "volumen" && (
                          <li>
                            <Link href="/gram-til-dl">Gram til dl</Link>: mel, sukker og gryn fra vægt til rumfang
                          </li>
                        )}
                        {g.dimension === "temperatur" && (
                          <li>
                            <Link href="/temperatur">Temperaturomregner</Link>: celsius, fahrenheit og kelvin
                          </li>
                        )}
                        {g.dimension === "areal" && (
                          <li>
                            <Link href="/areal">Arealomregner</Link>: også tønder land og kvadratalen
                          </li>
                        )}
                      </ul>
                    </div>
                  ))}
                </ContentSection>
                <ContentSection title="Omregn mellem enheder for længde, vægt og volumen">
                  <p>
                    Omregn hurtigt mellem <strong>metriske og angelsaksiske enheder</strong>: kilometer og
                    engelske mil, meter og fod, centimeter og tommer, kilogram og pund, liter og gallon.
                    Vælg en kategori, indtast en værdi og vælg de enheder, du vil regne mellem.
                  </p>
                </ContentSection>
                <ContentSection title="Pas på ordet »mil«">
                  <p>
                    En <strong>engelsk mil</strong> er {formatOmregnet(DEFINITIONER.mile.faktor)} meter, mens en{" "}
                    <strong>skandinavisk mil</strong> er 10 kilometer. Denne beregner bruger den engelske mil, som
                    er den, du møder i amerikanske opskrifter, film og rejseinfo. 1 tomme er præcis{" "}
                    {formatOmregnet(DEFINITIONER.tomme.faktor * 100)} cm, og 1 kg er cirka{" "}
                    {formatOmregnet(1 / DEFINITIONER.pund.faktor)} pund.
                  </p>
                </ContentSection>
                <FaqSection items={pageData.faqItems} />
                <RelatedCalculators current="/enheder" />
              </>
            }
            sources={{
              verifiedAt: OMREGN_VERIFIED_AT,
              items: [
                { label: DEFINITIONER.tomme.kilde, url: DEFINITIONER.tomme.kildeUrl },
                { label: DEFINITIONER.hektar.kilde, url: DEFINITIONER.hektar.kildeUrl },
              ],
            }}
          >
            <EnhederBeregner />
          </CalculatorShell>
        </>
      )}
      {locale !== "da" && (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/enheder`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <Breadcrumbs
          items={[
            { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
            { name: pageData.title, href: "/enheder" },
          ]}
        />

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{pageData.title}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{pageData.description}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 md:p-8 mb-8">
          <EnhederBeregner />
        </div>

        {locale === "se" && (
          <div className="prose dark:prose-invert max-w-none mb-8">
            <h2>Omvandla mellan enheter för längd, vikt och volym</h2>
            <p>
              Omvandla snabbt mellan <strong>metriska och angloamerikanska enheter</strong>: kilometer
              och engelska mil, meter och fot, centimeter och tum, kilogram och pund, liter och
              gallon. Välj en kategori, ange ett värde och välj de enheter du vill räkna mellan.
            </p>
            <h2>Se upp med ordet »mil«</h2>
            <p>
              En <strong>engelsk mil</strong> är 1 609 meter, medan en <strong>skandinavisk mil</strong>{" "}
              är 10 kilometer. Den här kalkylatorn använder engelsk mil, som är den du möter i
              amerikanska recept, filmer och reseinfo. 1 tum är exakt 2,54 cm, och 1 kg är cirka 2,2
              pund.
            </p>
          </div>
        )}

        <div className="mb-8">
          <FAQ items={pageData.faqItems} />
        </div>

        <RelatedCalculators current="/enheder" />
      </div>
      <Sidebar currentHref="/enheder" />
    </div>
      )}
    </>
  );
}
