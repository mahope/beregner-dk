import Link from "next/link";
import { AdSlot } from "@/components/ads/AdBanner";
import { generatePageMetadata } from "@/lib/page-helpers";
import Elberegner from "@/components/Elberegner";
import FAQ from "@/components/FAQ";
import RelatedCalculators from "@/components/RelatedCalculators";
import {
  CalculatorSchema,
  FAQSchema,
} from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { getElprisData } from "@/lib/energi/server";
import { dkNu } from "@/lib/energi/elpriser";
import { STANDARD_ELPRIS, apparatForbrug, apparatTabel } from "@/lib/elforbrug";
import { formatBelob, formatNumber } from "@/lib/format";

// Spot prices change by the hour and are cached for 15 minutes in
// `energi/server.ts`; the page is rebuilt on the same cadence (ISR).
export const revalidate = 900;

const tal = (n: number) => formatBelob(n, "da");
const kr = (n: number) => `${formatBelob(n, "da")} kr.`;
const krOere = (n: number) => `${formatNumber(n, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr.`;
const enTime = apparatForbrug(1000, 1, STANDARD_ELPRIS);
const doegnet = apparatForbrug(100, 24, STANDARD_ELPRIS);
const standby = apparatForbrug(10, 24, STANDARD_ELPRIS);

export async function generateMetadata() {
  return generatePageMetadata("elberegner");
}

export default async function ElberegnerPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("elberegner", locale) || getPageData("elberegner", "da")!;
  // Live Danish spot prices are only relevant on the Danish site.
  const elprisData = locale === "da" ? await getElprisData() : null;

  return (
    <div>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/elberegner`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/elberegner" }]} />

      <h1 className="text-3xl font-bold mb-2">{pageData.title}</h1>
      <p className="text-gray-600 mb-8">
        {pageData.description}
      </p>

      <Elberegner elprisData={elprisData} nu={dkNu()} />
      <AdSlot />

      {locale === "da" && (
      <div className="mt-12 prose max-w-none">
        <h2>Sådan bruger du elberegneren</h2>
        <p>
          Med vores <strong>elberegner</strong> kan du nemt beregne, hvad dine elektriske
          apparater <strong>koster i strøm</strong>. Sådan gør du:
        </p>
        <ol>
          <li>
            <strong>Vælg et apparat</strong> fra dropdown-listen, eller skriv
            navnet selv
          </li>
          <li>
            <strong>Angiv watt</strong> - du kan finde det på apparatets
            mærkeplade
          </li>
          <li>
            <strong>Angiv timer per dag</strong> - hvor længe bruger du
            apparatet?
          </li>
          <li>
            <strong>Tilføj flere apparater</strong> for at se dit samlede
            forbrug
          </li>
        </ol>

        <h2>Hvor meget strøm bruger et apparat?</h2>
        <p>
          Gang apparatets watt med antal timer, og del med {tal(1000)}. Så har du forbruget i kWh. Gang
          det med din elpris, og du har prisen. Eksemplerne her er regnet med {krOere(STANDARD_ELPRIS)} pr.
          kWh. Det er en eksempelpris, ikke dagens pris.
        </p>
        <ul>
          <li>
            <strong>{tal(1000)} watt i én time</strong> er {tal(enTime.dagligKwh)} kWh og koster{" "}
            {krOere(enTime.dagligKwh * STANDARD_ELPRIS)}
          </li>
          <li>
            <strong>100 watt døgnet rundt i et år</strong> er {tal(doegnet.aarligKwh)} kWh og koster{" "}
            {kr(doegnet.aarligPris)}
          </li>
          <li>
            <strong>10 watt på standby hele året</strong> er {tal(standby.aarligKwh)} kWh og koster{" "}
            {kr(standby.aarligPris)}
          </li>
        </ul>

        <h2>Typiske apparaters strømforbrug</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Apparat</th>
                <th>Pris pr. år*</th>
                <th>kWh pr. år</th>
                <th>Watt</th>
                <th>Timer pr. dag</th>
              </tr>
            </thead>
            <tbody>
              {apparatTabel().map((a) => (
                <tr key={a.id}>
                  <td>{a.navn}</td>
                  <td>{kr(a.aarligPris)}</td>
                  <td>{tal(a.aarligKwh)}</td>
                  <td>{tal(a.watt)}</td>
                  <td>{formatBelob(a.timerPerDag, "da", 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-gray-500">
          *Regnet med samme formel og de samme watt og timer, som beregneren foreslår, og en
          eksempelpris på {krOere(STANDARD_ELPRIS)} pr. kWh. Dit eget forbrug afhænger af apparatet, og
          hvor meget du bruger det, så ret tallene i beregneren.
        </p>

        <h2>Tips til at spare på strømmen</h2>
        <ul>
          <li>
            <strong>Sluk for standby</strong> - apparater på standby bruger
            stadig strøm (typisk 5-15W)
          </li>
          <li>
            <strong>Vælg energieffektive apparater</strong> - kig efter en god
            energiklasse på EU&apos;s A-G-mærkning
          </li>
          <li>
            <strong>LED-pærer</strong> - bruger op til 80% mindre strøm end
            glødepærer
          </li>
          <li>
            <strong>Vask på 30°</strong> - de fleste tøjtyper bliver rene ved
            lavere temperaturer
          </li>
          <li>
            <strong>Fyld maskinen</strong> - kør opvaskemaskine og vaskemaskine
            kun når de er fulde
          </li>
          <li>
            <strong>Brug timer</strong> - kør apparater når strømmen er billigst
            (typisk nat)
          </li>
        </ul>

        <h2>Om elpriser i Danmark</h2>
        <p>
          <strong>Elpriser i Danmark</strong> varierer afhængigt af tidspunkt, årstid og din
          elaftale. Den <strong>samlede pris</strong> du betaler inkluderer:
        </p>
        <ul>
          <li>
            <strong>Spotpris</strong> - varierer time for time baseret på udbud
            og efterspørgsel
          </li>
          <li>
            <strong>Nettarif</strong> - betaling for transport af strøm
          </li>
          <li>
            <strong>Elafgift</strong> - statsafgift på elektricitet
          </li>
          <li>
            <strong>Moms</strong> - 25% af den samlede pris
          </li>
          <li>
            <strong>Elselskabets tillæg</strong> - varierer mellem selskaber
          </li>
        </ul>
        <p>
          Se dagens og morgendagens priser time for time og de billigste timer til opvask, vask og
          elbil på <Link href="/elpris-i-dag">elpris i dag</Link>.
        </p>

        <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-400 dark:border-green-500 p-4 my-6 not-prose">
          <p className="font-medium text-green-800">Tip til lavere elregning</p>
          <p className="text-green-700">
            Overvej en variabel elaftale og brug strøm når spotprisen er lav.
            Apps som Watts og Barry viser realtidspriser og kan hjælpe dig med
            at spare.
          </p>
        </div>
      </div>
      )}

      {locale === "se" && (
      <div className="mt-12 prose max-w-none">
        <h2>Så här använder du elberäknaren</h2>
        <p>
          Med vår <strong>elberäknare</strong> kan du enkelt räkna ut vad dina elektriska
          apparater <strong>kostar i el</strong>. Så här gör du:
        </p>
        <ol>
          <li>
            <strong>Välj en apparat</strong> från listan, eller skriv namnet
            själv
          </li>
          <li>
            <strong>Ange watt</strong> - du hittar det på apparatens
            märkskylt
          </li>
          <li>
            <strong>Ange timmar per dag</strong> - hur länge använder du
            apparaten?
          </li>
          <li>
            <strong>Lägg till fler apparater</strong> för att se din totala
            förbrukning
          </li>
        </ol>

        <h2>Vanliga apparaters elförbrukning</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Apparat</th>
                <th>Typisk watt</th>
                <th>Årlig kostnad*</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Kylskåp</td>
                <td>40W (går 24/7)</td>
                <td>~875 kr</td>
              </tr>
              <tr>
                <td>Dator</td>
                <td>150W</td>
                <td>~550 kr (4h/dag)</td>
              </tr>
              <tr>
                <td>TV</td>
                <td>100W</td>
                <td>~365 kr (4h/dag)</td>
              </tr>
              <tr>
                <td>Torktumlare</td>
                <td>3000W</td>
                <td>~10 950 kr (4h/dag)</td>
              </tr>
              <tr>
                <td>Gaming-dator</td>
                <td>500W</td>
                <td>~1825 kr (4h/dag)</td>
              </tr>
              <tr>
                <td>LED-lampa</td>
                <td>10W</td>
                <td>~45 kr (5h/dag)</td>
              </tr>
              <tr>
                <td>Glödlampa</td>
                <td>60W</td>
                <td>~275 kr (5h/dag)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-gray-500">
          *Beräknat med ett elpris på 2,5 kr/kWh
        </p>

        <h2>Tips för att spara på elen</h2>
        <ul>
          <li>
            <strong>Stäng av standby</strong> - apparater i standby-läge drar
            fortfarande el (typiskt 5-15W)
          </li>
          <li>
            <strong>Välj energieffektiva apparater</strong> - titta efter en bra
            energiklass på EU:s A-G-märkning
          </li>
          <li>
            <strong>LED-lampor</strong> - drar upp till 80% mindre el än
            glödlampor
          </li>
          <li>
            <strong>Tvätta på 30°</strong> - de flesta tvättar blir rena vid
            lägre temperaturer
          </li>
          <li>
            <strong>Fyll maskinen</strong> - kör disk- och tvättmaskin
            bara när de är fulla
          </li>
          <li>
            <strong>Använd timer</strong> - kör apparater när elen är billigast
            (ofta på natten)
          </li>
        </ul>

        <h2>Om elpriser i Sverige</h2>
        <p>
          <strong>Elpriser i Sverige</strong> varierar beroende på tidpunkt, årstid, elområde och ditt
          elavtal. Det <strong>totala priset</strong> du betalar består av:
        </p>
        <ul>
          <li>
            <strong>Elpris (spotpris)</strong> - varierar timme för timme på
            Nord Pool utifrån utbud och efterfrågan
          </li>
          <li>
            <strong>Elnätsavgift</strong> - betalning till nätbolaget för
            transport av elen
          </li>
          <li>
            <strong>Energiskatt på el</strong> - statlig skatt på elektricitet
          </li>
          <li>
            <strong>Moms</strong> - 25% på hela summan
          </li>
          <li>
            <strong>Elhandlarens påslag</strong> - varierar mellan bolag
          </li>
        </ul>
        <p>
          Sverige är indelat i fyra <strong>elområden</strong>, SE1–SE4, där priset ofta är lägre i
          norr (SE1–SE2) och högre i söder (SE3–SE4). Inklusive alla avgifter och moms landar priset
          ofta på ca <strong>1,5–3 kr/kWh</strong>.
        </p>

        <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-400 dark:border-green-500 p-4 my-6 not-prose">
          <p className="font-medium text-green-800">Tips för lägre elräkning</p>
          <p className="text-green-700">
            Överväg ett rörligt elavtal och använd el när spotpriset är lågt.
            Appar som Tibber och Greppa visar priser i realtid och kan hjälpa
            dig att spara.
          </p>
        </div>
      </div>
      )}

      <FAQ items={pageData.faqItems} />

      <AdSlot position="bottom" />

      <RelatedCalculators current="/elberegner" />
    </div>
  );
}
