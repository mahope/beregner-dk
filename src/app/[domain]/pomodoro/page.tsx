import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { PopularRail } from "@/components/shell/PopularRail";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import PomodoroVaerktoej from "@/components/tid/PomodoroVaerktoej";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import {
  MS_PR_MINUT,
  POMODORO_STANDARD,
  TID_KILDER,
  pomodoroFase,
  pomodoroSaetArbejde,
  pomodoroSaetVarighed,
} from "@/lib/tidsvaerktoej";

export async function generateMetadata() {
  return generatePageMetadata("pomodoro");
}

const P = POMODORO_STANDARD;

/** One full set with the default lengths, phase by phase. */
function saetRaekker() {
  const raekker = [];
  let start = 0;
  for (let i = 0; i < P.runderFoerLangPause * 2; i++) {
    const f = pomodoroFase(i);
    const min = f.varighed / MS_PR_MINUT;
    raekker.push({
      fase: f.type === "arbejde" ? `Pomodoro ${f.pomodoro}` : f.type === "lang-pause" ? "Lang pause" : "Kort pause",
      varighed: `${min} min.`,
      start: `${start} min.`,
    });
    start += min;
  }
  return raekker;
}

export default async function PomodoroPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("pomodoro", "da")!;
  const saetMin = pomodoroSaetVarighed() / MS_PR_MINUT;
  const fokusMin = pomodoroSaetArbejde() / MS_PR_MINUT;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/pomodoro`}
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
              { name: pageData.title, href: "/pomodoro" },
            ]}
          />
        }
        title={pageData.title}
        intro={`Tryk Start og arbejd i ${P.arbejdMin} minutter. Timeren skifter selv til pause og siger til med lyd.`}
        rail={<PopularRail locale="da" currentHref="/pomodoro" />}
        next={[
          { href: "/timer", title: "Timer", description: "En enkelt nedtælling med alarm" },
          { href: "/stopur", title: "Stopur", description: "Tag tid på en opgave, med omgange" },
          { href: "/timepris", title: "Timepris", description: "Regn ud, hvad en times arbejde skal koste" },
        ]}
        content={
          <>
            <ContentSection title="Sådan virker pomodoro-teknikken" defaultOpen>
              <p>
                Du vælger én opgave og arbejder på den i <strong>{P.arbejdMin} minutter</strong> uden afbrydelser. Så
                holder du en <strong>kort pause på {P.kortPauseMinMin}-{P.kortPauseMin} minutter</strong>. Efter{" "}
                {P.runderFoerLangPause} pomodoros holder du en <strong>lang pause på {P.langPauseMin}-{P.langPauseMaxMin} minutter</strong>.
              </p>
              <p>
                Et helt sæt tager {saetMin} minutter med standardtiderne, og {fokusMin} af dem er fokus. Timeren her
                bruger {P.kortPauseMin} minutters korte pause og {P.langPauseMin} minutters lange pause, men du kan
                rette alle tider under Dine intervaller.
              </p>
            </ContentSection>
            <ContentSection title="Et sæt minut for minut">
              <ResponsiveTable
                caption="Et pomodoro-sæt med standardtiderne"
                columns={[
                  { key: "fase", header: "Fase" },
                  { key: "start", header: "Starter efter", align: "right" },
                  { key: "varighed", header: "Varighed", align: "right" },
                ]}
                rows={saetRaekker()}
              />
            </ContentSection>
            <ContentSection title="Råd, der får teknikken til at virke">
              <ul>
                <li>
                  <strong>Skriv opgaven ned, før du starter.</strong> Én konkret ting pr. pomodoro gør det let at se,
                  hvornår du er færdig.
                </li>
                <li>
                  <strong>Skriv forstyrrelser ned i stedet for at gøre dem.</strong> Mails og idéer venter til pausen.
                </li>
                <li>
                  <strong>Rejs dig i pausen.</strong> Pausen er til at komme væk fra skærmen, ikke til at læse
                  nyheder.
                </li>
                <li>
                  <strong>Ret længden til opgaven.</strong> Til programmering eller skrivning foretrækker mange
                  længere blokke. Til lektier og oprydning passer de korte bedre.
                </li>
              </ul>
            </ContentSection>
            <ContentSection title="Timeren virker også i baggrunden">
              <p>
                Timeren regner ud fra tidspunktet, hvor fasen slutter, og ikke ved at tælle sekunder. Derfor skifter
                den fase til tiden, selv om du arbejder i et andet program, og fanens titel viser hele tiden, hvor
                meget der er tilbage. Mens en fase kører, holder siden skærmen tændt, hvor browseren tillader det.
              </p>
            </ContentSection>
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/pomodoro" />
          </>
        }
        sources={{
          verifiedAt: P.verifiedAt,
          items: [{ label: P.sourceLabel, url: P.source }, ...TID_KILDER],
        }}
      >
        <PomodoroVaerktoej />
      </CalculatorShell>
    </>
  );
}
