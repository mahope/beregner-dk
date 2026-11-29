import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { PopularRail } from "@/components/shell/PopularRail";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import TimerVaerktoej from "@/components/tid/TimerVaerktoej";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { TID_KILDER, TID_KILDER_VERIFIED_AT, TIMER_GENVALG } from "@/lib/tidsvaerktoej";

export async function generateMetadata() {
  return generatePageMetadata("timer");
}

/** What people time with the quick picks: a few everyday uses per length. */
const BRUG: Record<number, string> = {
  1: "Tandbørstning på tid, en planke, en kort vejrtrækningsøvelse",
  3: "Te, opvarmning, en hurtig oprydning",
  5: "En kort pause, børnenes oprydning, en tur på motionscyklen",
  10: "Pasta, en kort lur, en hurtig opgave",
  15: "Parkering, et kvarters læsning, en pause fra skærmen",
  20: "En powernap, en rolig gåtur, ris",
  30: "Kage i ovnen, en træningsrunde, en halv times fokus",
  45: "En skolelektion, et afsnit af en serie, brød i ovnen",
  60: "Langtidsstegning, en øveeksamen, en times fokus",
};

export default async function TimerPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("timer", "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/timer`}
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
              { name: pageData.title, href: "/timer" },
            ]}
          />
        }
        title={pageData.title}
        intro="Vælg en tid og tryk Start. Du får lyd og en notifikation, når tiden er gået, også hvis du skifter fane."
        rail={<PopularRail locale="da" currentHref="/timer" />}
        next={[
          { href: "/stopur", title: "Stopur", description: "Tag tid op i stedet for ned, med omgange" },
          { href: "/pomodoro", title: "Pomodoro-timer", description: "Skift selv mellem fokus og pauser" },
          { href: "/nedtaelling", title: "Nedtælling til en dato", description: "Se dage, timer og minutter til nytår eller ferien" },
        ]}
        content={
          <>
            <ContentSection title="Sådan virker timeren" defaultOpen>
              <p>
                Vælg en tid med hurtigvalget eller skriv timer, minutter og sekunder. <strong>Start</strong> (eller
                mellemrum) sætter nedtællingen i gang, og samme knap sætter den på pause. <strong>+1 min.</strong>{" "}
                lægger et minut til undervejs, og <strong>Nulstil</strong> stiller den tilbage til den valgte tid.
              </p>
              <p>
                Når tiden er gået, spiller siden en alarm og skriver &quot;Tiden er gået&quot;. Den resterende tid
                står også i fanens titel, så du kan se den fra en anden fane.
              </p>
            </ContentSection>
            <ContentSection title="Timeren virker også i baggrunden">
              <p>
                Browsere sænker farten på faner, du ikke kigger på. En timer, der tæller ét sekund ned pr. tik, går
                derfor for langsomt, og alarmen kommer for sent. Denne timer gemmer det tidspunkt, hvor tiden løber ud,
                og sammenligner med uret. Alarmen sættes til præcis det tidspunkt, så den kommer til tiden, selv om
                fanen ligger i baggrunden.
              </p>
              <p>
                Siger du ja til notifikationer, får du også en besked fra browseren, når tiden er gået. Den virker på
                computer og Android. På iPhone kræver notifikationer fra en hjemmeside, at siden er lagt på
                hjemmeskærmen, og Safari sætter sider i baggrunden på pause. Lad derfor siden være åben på
                skærmen, så lyden kan spille, når tiden er gået.
              </p>
            </ContentSection>
            <ContentSection title="Hvad bruger folk de forskellige tider til?">
              <ResponsiveTable
                caption="Hurtigvalg i timeren og typisk brug"
                columns={[
                  { key: "tid", header: "Tid" },
                  { key: "brug", header: "Typisk brug" },
                ]}
                rows={TIMER_GENVALG.map((min) => ({
                  tid: min === 60 ? "1 time" : `${min} minutter`,
                  brug: BRUG[min],
                }))}
              />
              <p className="mt-4">
                Skal du tælle ned til en bestemt dato og et klokkeslæt i stedet, fx nytår, så brug{" "}
                <Link href="/nedtaelling">nedtællingen</Link>.
              </p>
            </ContentSection>
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/timer" />
          </>
        }
        sources={{ verifiedAt: TID_KILDER_VERIFIED_AT, items: TID_KILDER }}
      >
        <TimerVaerktoej />
      </CalculatorShell>
    </>
  );
}
