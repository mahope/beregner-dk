import { AdSlot } from "@/components/ads/AdBanner";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { decimalTilBrok, forkortBrok } from "@/lib/brok";
import { formatNumber } from "@/lib/format";
import BrokBeregner from "@/components/BrokBeregner";
import FAQ from "@/components/FAQ";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import Sidebar from "@/components/Sidebar";

/**
 * Worked examples for the prose block. The numbers are always derived from
 * `forkortBrok`, so a printed value can never contradict the calculator above
 * it (C84's failure class).
 */
const OMREGNINGEKSEMPLER: [number, number][] = [
  [1, 2],
  [1, 4],
  [3, 4],
  [1, 8],
  [2, 3],
  [5, 6],
  [7, 10],
];

// Decimals and percentages to fractions; every cell comes from the same
// functions as the calculator.
const DECIMAL_TIL_BROK = [0.25, 0.5, 0.75, 0.125, 0.2, 0.6];
const PROCENT_TIL_BROK = [10, 25, 40, 60, 80];

function brokTekst(r: { taeller: number; naevner: number }): string {
  return `${r.taeller}/${r.naevner}`;
}

function decimaltal(taeller: number, naevner: number): string {
  return formatNumber(forkortBrok(taeller, naevner)!.decimal, "da", { maximumFractionDigits: 3 });
}

function procent(taeller: number, naevner: number): string {
  return formatNumber(forkortBrok(taeller, naevner)!.procent, "da", { maximumFractionDigits: 1 });
}

export async function generateMetadata() {
  return generatePageMetadata("brok");
}

export default async function BrokPage() {
  const domainConfig = await getCurrentDomainConfig();
  const locale = domainConfig.locale;
  const pageData = getPageData("brok", locale) || getPageData("brok", "da")!;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/brok`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <Breadcrumbs
          items={[
            { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
            { name: pageData.title, href: "/brok" },
          ]}
        />

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{pageData.title}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{pageData.description}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 md:p-8 mb-8">
          <BrokBeregner />
        </div>
        <AdSlot />

        {locale === "da" && (
          <div className="prose dark:prose-invert max-w-none mb-8">
            <h2>Forkort en brøk</h2>
            <p>
              At <strong>forkorte en brøk</strong> vil sige at gøre tæller og nævner så små som
              muligt uden at ændre værdien. Det gør man ved at dividere begge tal med deres{" "}
              <strong>største fælles divisor</strong>. Fx bliver 6/8 til 3/4, fordi begge tal kan
              divideres med 2.
            </p>
            <h2>Brøk, decimaltal og procent</h2>
            <p>
              Beregneren viser samtidig brøken som <strong>decimaltal</strong>               (3/4 = 0,75) og{" "}
              <strong>procent</strong> (75 %). Det er praktisk i skolen, i køkkenet og alle andre
              steder, hvor du skal skifte mellem de tre måder at skrive et forhold på. Indtast hele
              tal i tæller og nævner.
            </p>
            <h2>Brøkregning: de fire regneregler</h2>
            <p>
              Den første beregner forkorter én brøk, og den anden regner med to brøker efter de fire
              regler — lægge dem sammen, trække dem fra, gange og dele dem. Tryk på den regel du
              vil se, så får du svaret i samme brøk, i decimaltal og i procent:
            </p>
            <ul>
              <li>
                <strong>Plus:</strong> nævnerne skal være ens. 1/2 + 1/3 = 3/6 + 2/6 ={" "}
                <strong>5/6</strong> = {decimaltal(5, 6)} = {procent(5, 6)} %.
              </li>
              <li>
                <strong>Minus:</strong> nævnerne skal være ens, og så forkorter du. 3/4 − 1/4 = 2/4 ={" "}
                <strong>1/2</strong> = {decimaltal(1, 2)} = {procent(1, 2)} %.
              </li>
              <li>
                <strong>Gange:</strong> tæller ganges med tæller, nævner med nævner, og så forkorter
                du. 1/2 × 2/3 = (1 × 2)/(2 × 3) = 2/6 = <strong>1/3</strong> = {decimaltal(1, 3)} ={" "}
                {procent(1, 3)} %.
              </li>
              <li>
                <strong>Dele:</strong> byt om, og vend den nævner, du flytter op. 1/2 ÷ 2/3 = 1/2 × 3/2
                = 3/4 = <strong>{decimaltal(3, 4)}</strong> = {procent(3, 4)} %.
              </li>
            </ul>
            <p>
              Den fælde, der driller flest, er <strong>plus og minus</strong>: de er de eneste to af de
              fire, hvor nævnerne skal være ens inden regningen. Kan du ikke få dem til at blive ens,
              kan du ikke regne — og det er derfor de to regler tager længst tid.
            </p>
            <h3>Sådan omregner du en brøk til procent og decimaltal</h3>
            <p>
              Formlen er én linje: <strong>procent = brøk × 100</strong>. Decimaltallet får du ved at
              dividere tæller med nævner. Samme brøk kan altså skrives på tre måder, og alle tre er
              i tabellen:
            </p>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Brøk</th>
                    <th>Decimaltal</th>
                    <th>Procent</th>
                  </tr>
                </thead>
                <tbody>
                  {OMREGNINGEKSEMPLER.map(([t, n]) => (
                    <tr key={`${t}/${n}`}>
                      <td>
                        {t}/{n}
                      </td>
                      <td>{decimaltal(t, n)}</td>
                      <td>{procent(t, n)} %</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3>Sådan laver du et decimaltal eller procent til en brøk</h3>
            <p>
              Den anden vej er lige så enkel. Skriv decimaltallet som en brøk med 10, 100 eller
              1000 i nævneren, og forkort. <strong>0,25 i brøk</strong> er 25/100, som forkortes
              med 25 til <strong>1/4</strong>. <strong>0,125 i brøk</strong> er 125/1000, som
              forkortes med 125 til <strong>1/8</strong>. En procent er allerede en brøk med 100
              i nævneren, så 60 % er 60/100 = <strong>3/5</strong>. Tast tallene ind som tæller og
              nævner i beregneren ovenfor, så forkorter den for dig.
            </p>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Decimaltal</th>
                    <th>Som brøk</th>
                    <th>Procent</th>
                    <th>Som brøk</th>
                  </tr>
                </thead>
                <tbody>
                  {DECIMAL_TIL_BROK.map((d, i) => {
                    const fraDecimal = decimalTilBrok(d)!;
                    const p = PROCENT_TIL_BROK[i];
                    const fraProcent = p === undefined ? null : forkortBrok(p, 100)!;
                    return (
                      <tr key={d}>
                        <td>{formatNumber(d, "da", { maximumFractionDigits: 3 })}</td>
                        <td>{brokTekst(fraDecimal)}</td>
                        <td>{fraProcent ? `${p} %` : ""}</td>
                        <td>{fraProcent ? brokTekst(fraProcent) : ""}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p>
              En brøk, hvor nævneren efter forkortning har andre primfaktorer end 2 og 5, kan ikke
              skrives som et afsluttet decimaltal. 1/3 bliver ved med at give 0,333…, så beregneren
              viser den afrundet. 3/6 kan derimod forkortes til 1/2 og er præcis 0,5.
            </p>
            <h3>Sådan regner du en brøkdel af et tal</h3>
            <p>
              Det er det, de fleste egentlig bruger brøker til. <strong>3/4 af 200 kr.</strong> betyder
              at tage tælleren gange med beløbet og dividere med nævneren: (3 × 200) ÷ 4 ={" "}
              <strong>150 kr.</strong> Tilsvarende er 1/4 af 1.000 kr. = 1.000 ÷ 4 = 250 kr., og 2/5
              af 250 kr. = (2 × 250) ÷ 5 = 100 kr. Skriv brøkdelen som procent, og du får det samme
              svar: 3/4 er 75 %, og 75 % af 200 er 150.
            </p>
            <p>
              <a href="/procent" className="underline hover:no-underline">
                Procentberegneren
              </a>{" "}
              tager den anden vej: den regner procent af et beløb, som er det samme tal. Skal du
              bruge en brøk til at finde en rabat, kan du prøve{" "}
              <a href="/rabat" className="underline hover:no-underline">
                rabatberegneren
              </a>
              .
            </p>
          </div>
        )}

        {locale === "se" && (
          <div className="prose dark:prose-invert max-w-none mb-8">
            <h2>Förkorta ett bråk</h2>
            <p>
              Att <strong>förkorta ett bråk</strong> innebär att göra täljare och nämnare så små som
              möjligt utan att ändra värdet. Det gör man genom att dela båda talen med deras{" "}
              <strong>största gemensamma delare</strong>. T.ex. blir 6/8 till 3/4, eftersom båda talen
              kan delas med 2.
            </p>
            <h2>Bråk, decimaltal och procent</h2>
            <p>
              Kalkylatorn visar samtidigt bråket som <strong>decimaltal</strong> (3/4 = 0,75) och{" "}
              <strong>procent</strong> (75 %). Det är praktiskt i skolan, i köket och överallt annars
              där du behöver växla mellan de tre sätten att skriva ett förhållande. Ange heltal i
              täljare och nämnare.
            </p>
          </div>
        )}

        <div className="mb-8">
          <FAQ items={pageData.faqItems} />
        </div>

        <AdSlot position="bottom" />

        <RelatedCalculators current="/brok" />

        {/* Returlink til indlægget om emnet (kun danske domæner) */}
        <RelateredeArtikler current="/brok" locale={locale} />
      </div>
      <Sidebar currentHref="/brok" />
    </div>
  );
}
