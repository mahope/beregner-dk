import Link from "next/link";
import ValutaBeregner from "@/components/ValutaBeregner";
import ValutaOmregner from "@/components/ValutaOmregner";
import { DagensKurser } from "@/components/valuta/ValutaTabeller";
import { generatePageMetadata } from "@/lib/page-helpers";
import FAQ from "@/components/FAQ";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import {
  CalculatorSchema,
  FAQSchema,
} from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import Sidebar from "@/components/Sidebar";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { hentKurser } from "@/lib/valutakurser-server";
import {
  ECB_KILDE_URL,
  findValuta,
  formatBeloeb,
  formatKurs,
  formatKursDato,
  KURS_FAKTA,
  kursMellem,
  VALUTA_PAR,
} from "@/lib/valuta";
import { kildeKort } from "@/lib/valuta-indhold";

/** Example amounts for the "regn selv" paragraph. */
const EKS_EUR = 50;
const EKS_DKK = 1000;

export async function generateMetadata() {
  return generatePageMetadata("valuta");
}

export default async function ValutaPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("valuta", locale) || getPageData("valuta", "da")!;

  // Danish site: Nationalbanken, then ECB, then the static rates, so never an empty page.
  const kursData = locale === "da" ? await hentKurser() : null;
  const eur = kursData ? kursMellem("EUR", "DKK", kursData.kurser) : null;
  const dato = kursData ? formatKursDato(kursData.dato) : "";

  return (
    <>
      {locale === "da" && kursData && (
      <>
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/valuta`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <CalculatorShell
          breadcrumbs={<Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/valuta" }]} />}
          title={pageData.title}
          intro={
            <>
              {eur !== null && <>1 euro koster {formatKurs(eur)} kr. </>}
              ({kildeKort(kursData.kilde)}, {dato}).
            </>
          }
          next={[
            { href: "/rejsebudget", title: "Rejsebudget", description: "Læg en plan for, hvad ferien koster i alt" },
            { href: "/moms", title: "Momsberegner", description: "Læg moms til eller træk den fra en pris" },
            { href: "/procent", title: "Procentberegner", description: "Regn ud, hvor mange procent kursen har flyttet sig" },
          ]}
          content={
            <>
              <ContentSection title={`Dagens valutakurser (${dato})`} defaultOpen>
                <p>
                  Her er kursen på de valutaer, danskerne veksler mest. Klik på en valuta for at se en tabel over typiske beløb og kursen de seneste 30 dage.
                </p>
                <DagensKurser kursData={kursData} />
              </ContentSection>
              <ContentSection title="Valutapar: tabel og kurshistorik" defaultOpen>
                <ul className="grid gap-x-6 sm:grid-cols-2">
                  {VALUTA_PAR.map((p) => (
                    <li key={p.slug}>
                      <Link href={`/valuta/${p.slug}`} className="font-medium text-accent underline underline-offset-2">
                        {p.fra} til {p.til}
                      </Link>{" "}
                      <span className="text-ink-3">
                        ({findValuta(p.fra)?.kortNavn} til {findValuta(p.til)?.kortNavn})
                      </span>
                    </li>
                  ))}
                </ul>
              </ContentSection>
              <ContentSection title="Hvor kommer kurserne fra?">
                <p>
                  Vi bruger <strong>Danmarks Nationalbanks officielle valutakurser</strong>. Nationalbanken fastsætter {KURS_FAKTA.antalKurser} kurser hver bankdag på en telekonference med Den Europæiske Centralbank kl. {KURS_FAKTA.fastsaettesKl}, og kurserne offentliggøres omkring kl. {KURS_FAKTA.offentliggoeresKl}. Kursen er midtpunktet mellem købs- og salgsprisen på interbankmarkedet.
                </p>
                <p>
                  Kurserne opdateres derfor én gang om dagen på hverdage. I weekender og på helligdage gælder den seneste bankdags kurs, og datoen står altid ved resultatet. Svarer Nationalbanken ikke, bruger vi ECB's referencekurser, og svarer ingen af dem, viser vi de seneste kurser, vi har gemt, og skriver det tydeligt.
                </p>
              </ContentSection>
              <ContentSection title="Kronen og euroen: fastkurspolitikken">
                <p>
                  Danmark fører fastkurspolitik over for euroen. Nationalbanken holder kronen tæt på <strong>centralkursen på {formatKurs(KURS_FAKTA.centralkursEur)} kr. pr. euro</strong>, så kursen mellem DKK og EUR kun flytter sig i små decimaler.
                  {eur !== null && <> I dag er kursen {formatKurs(eur)} kr.</>}
                </p>
                <p>
                  Alle andre valutaer, for eksempel dollar, pund, svenske og norske kroner, flyder frit og kan flytte sig flere procent på en måned. Skal du veksle mange penge til en rejse, kan det betale sig at følge kursen et par uger.
                </p>
              </ContentSection>
              <ContentSection title="Hvad koster det at veksle?">
                <p>
                  Kurserne her er <strong>midtkurser</strong>. Den kurs, du får i banken, i en vekselautomat eller på kortet, er lidt dårligere, fordi banken lægger en kursmargin og ofte et gebyr oveni.
                </p>
                <ul>
                  <li>Betal altid i den lokale valuta, når kortterminalen spørger. Vælger du kroner, regner butikkens bank om med sin egen, dyrere kurs.</li>
                  <li>Hæv eller veksl et større beløb én gang frem for mange små, hvis der er et fast gebyr pr. gang.</li>
                  <li>Vekselkontorer i lufthavne har ofte den største margin.</li>
                  <li>Tjek dit korts gebyr for betaling i udlandet. Det står i bankens prisliste.</li>
                </ul>
              </ContentSection>
              <ContentSection title="Sådan regner du valuta om i hånden">
                <p>
                  Kursen fortæller, hvor mange kroner én enhed af valutaen koster. Fra valuta til kroner ganger du med kursen, og fra kroner til valuta dividerer du.
                  {eur !== null && (
                    <>
                      {" "}Med dagens eurokurs er {EKS_EUR} euro altså {EKS_EUR} × {formatKurs(eur)} = {formatBeloeb(EKS_EUR * eur)} kr., og {EKS_DKK.toLocaleString("da-DK")} kr. er {EKS_DKK.toLocaleString("da-DK")} ÷ {formatKurs(eur)} = {formatBeloeb(EKS_DKK / eur)} euro.
                    </>
                  )}
                </p>
                <p>
                  Mellem to fremmede valutaer går omregningen via kronen: først til kroner, så til den anden valuta. Det gør omregneren automatisk.
                </p>
              </ContentSection>
              <FaqSection items={pageData.faqItems} />
              <RelatedCalculators current="/valuta" />
            </>
          }
          sources={{
            verifiedAt: KURS_FAKTA.verifiedAt,
            note: <>Kurserne på siden er fra {dato} ({kildeKort(kursData.kilde)}).</>,
            items: [
              { label: "Danmarks Nationalbank: valutakurser og fastkurspolitik", url: KURS_FAKTA.source },
              { label: "Den Europæiske Centralbank: referencekurser", url: ECB_KILDE_URL },
            ],
          }}
        >
          <ValutaOmregner kursData={kursData} />
        </CalculatorShell>
      </>
      )}
      {locale !== "da" && <LegacyValutaPage locale={locale} baseUrl={domainConfig.baseUrl} pageData={pageData} />}
    </>
  );
}

/** The frozen non-Danish page, exactly as before the redesign. */
function LegacyValutaPage({
  locale,
  baseUrl,
  pageData,
}: {
  locale: string;
  baseUrl: string;
  pageData: NonNullable<ReturnType<typeof getPageData>>;
}) {
  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${baseUrl}/valuta`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/valuta" }]} />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          {pageData.title}
        </h1>
        <p className="text-lg text-gray-600">
          {pageData.description}
        </p>
      </div>

      {/* Calculator */}
      <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 mb-8">
        <ValutaBeregner officielleKurser={null} />
      </div>

      {locale === "se" && (
      <div className="prose max-w-none mb-8">
        <h2>Om valutaomvandling</h2>
        <p>
          <strong>Växelkurser</strong> anger hur mycket en <strong>valuta</strong> är värd i förhållande till en annan.
          Kurserna ändras hela tiden beroende på utbud och efterfrågan, räntor och det ekonomiska läget
          i respektive land.
        </p>

        <h3>Populära valutor</h3>
        <ul>
          <li><strong>EUR (Euro)</strong> - Används i 20 EU-länder</li>
          <li><strong>USD (US-dollar)</strong> - Världens mest handlade valuta</li>
          <li><strong>GBP (Brittiska pund)</strong> - Storbritanniens valuta</li>
          <li><strong>SEK (Svenska kronor)</strong> - Sveriges valuta</li>
          <li><strong>NOK (Norska kronor)</strong> - Vårt grannlands valuta</li>
        </ul>

        <h3>Tänk på avgifterna vid växling</h3>
        <p>
          Den <strong>växelkurs</strong> du ser är sällan den du faktiskt betalar. Banker och växelkontor
          lägger på ett <strong>påslag</strong> och tar ofta ut en <strong>växlingsavgift</strong>. Även vid
          kortbetalning utomlands kan det tillkomma avgifter, så jämför alltid den totala kostnaden.
        </p>

        <h3>Tips vid valutaväxling</h3>
        <ul>
          <li>Jämför kurser mellan banker och växelkontor</li>
          <li>Undvik att växla på flygplatser - kurserna är ofta sämre</li>
          <li>Överväg onlinetjänster som Wise för bättre kurser</li>
          <li>Använd kort med bra villkor för utlandsbetalningar</li>
          <li>Växla aldrig mer än nödvändigt - du förlorar på båda hållen</li>
        </ul>
      </div>
      )}

      {/* FAQ */}
      <div className="mb-8">
        <FAQ items={pageData.faqItems} />
      </div>

      {/* Related Calculators */}
      <RelatedCalculators current="/valuta" />
      </div>
      <Sidebar currentHref="/valuta" />
    </div>
  );
}
