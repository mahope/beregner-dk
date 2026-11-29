import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { PopularRail } from "@/components/shell/PopularRail";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import StopurVaerktoej from "@/components/tid/StopurVaerktoej";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { TID_KILDER, TID_KILDER_VERIFIED_AT } from "@/lib/tidsvaerktoej";

export async function generateMetadata() {
  return generatePageMetadata("stopur");
}

export default async function StopurPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("stopur", "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/stopur`}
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
              { name: pageData.title, href: "/stopur" },
            ]}
          />
        }
        title={pageData.title}
        intro="Tryk Start eller mellemrumstasten. Tag omgange undervejs og se, hvilken der var hurtigst."
        rail={<PopularRail locale="da" currentHref="/stopur" />}
        next={[
          { href: "/timer", title: "Timer", description: "Tæl ned fra en tid og få en alarm, når den er gået" },
          { href: "/pomodoro", title: "Pomodoro-timer", description: "Arbejd i fokusblokke med pauser imellem" },
          { href: "/pace", title: "Pace-beregner", description: "Regn din løbetid om til tempo pr. km" },
        ]}
        content={
          <>
            <ContentSection title="Sådan bruger du stopuret" defaultOpen>
              <p>
                <strong>Start</strong> sætter uret i gang, og <strong>Stop</strong> fryser tiden. Trykker du Fortsæt,
                fortsætter det fra samme tid. <strong>Omgang</strong> gemmer en mellemtid, mens uret kører, og
                <strong> Nulstil</strong> sletter tiden og omgangene, når uret står stille.
              </p>
              <ResponsiveTable
                caption="Tastaturgenveje i stopuret"
                columns={[
                  { key: "tast", header: "Tast" },
                  { key: "hvad", header: "Hvad den gør" },
                ]}
                rows={[
                  { tast: "Mellemrum", hvad: "Start og stop" },
                  { tast: "O", hvad: "Ny omgang, mens uret kører" },
                  { tast: "N", hvad: "Nulstil, når uret står stille" },
                ]}
              />
            </ContentSection>
            <ContentSection title="Omgangstid og mellemtid">
              <p>
                Hver gang du trykker Omgang, gemmer stopuret to tal. <strong>Omgangstiden</strong> er tiden for den
                ene omgang, fra sidste tryk. <strong>Mellemtiden</strong> (samlet) er tiden fra start. Har du mindst
                to forskellige omgange, markeres den hurtigste og den langsomste, så du kan se, om du holdt tempoet.
              </p>
              <p>
                Til løb på bane eller intervaltræning er omgangstiden det vigtige tal. Vil du regne en sluttid om til
                tempo pr. kilometer, så brug <Link href="/pace">pace-beregneren</Link>. Skal du lægge flere tider
                sammen, fx en uges træning, så brug <Link href="/tidsberegner">tidsberegneren</Link>.
              </p>
            </ContentSection>
            <ContentSection title="Hvorfor går stopuret rigtigt i en baggrundsfane?">
              <p>
                Mange stopure på nettet lægger et sekund til for hvert tik. Browseren sænker farten på faner, du ikke
                kigger på, og så går den slags ure bagud. Dette stopur gemmer i stedet det tidspunkt, du trykkede
                Start, og trækker det fra uret, hver gang tiden vises. Skifter du fane og kommer tilbage, står den
                rigtige tid der med det samme.
              </p>
              <p>
                Mens uret kører, beder siden browseren om at holde skærmen tændt (Wake Lock). Det virker i de fleste
                nyere browsere og slipper igen, når du stopper uret.
              </p>
            </ContentSection>
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/stopur" />
          </>
        }
        sources={{ verifiedAt: TID_KILDER_VERIFIED_AT, items: TID_KILDER }}
      >
        <StopurVaerktoej />
      </CalculatorShell>
    </>
  );
}
