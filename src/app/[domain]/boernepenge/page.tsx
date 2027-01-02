import { AdSlot } from "@/components/ads/AdBanner";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import BoernepengBeregner from "@/components/BoernepengBeregner";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { satserFor, valgbareAar } from "@/lib/satser";
import NaesteUdbetalingsdato from "@/components/NaesteUdbetalingsdato";
import Boernepenge2027 from "@/components/Boernepenge2027";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "next/link";
import { formatNumber } from "@/lib/format";
import { boerneSatserFor, aarligBelob } from "@/lib/borneungeydelse";
import {
  AFTRAPNING_EKSEMPEL_HOEJ,
  boerneBelob,
  boerneBelobI,
  boernepengeFor,
} from "@/lib/boernepenge-eksempler";
import { BARNETILSKUD_2026_KILDE, barnetilskudSats } from "@/lib/barnetilskud";
import { iDagPaSiden, parseIsoDato } from "@/lib/lokal-dato";
import { AarTitel, AarBeskrivelse, AarFaq } from "@/components/AarSide";
import { AarIndhold } from "@/components/AarIndhold";

// The answer follows today's date: rebuilt in the background at most five
// minutes after it goes stale (ISR) instead of rendered per request.
export const revalidate = 300;

const datoTekst = (iso: string) =>
  parseIsoDato(iso)!.toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" });

/** Copy for one rate year. */
function Brodtekst({ aar }: { aar: number }) {
  const satser = satserFor(aar);
  const BOERNE_SATSER = boerneSatserFor(aar);
  const VERIFICERET = datoTekst(satser.boerneydelse.verifiedAt);
  const TILSKUD_VERIFICERET = satser.barnetilskud.verifiedAt;
  const tilskud = (type: Parameters<typeof barnetilskudSats>[0]) => barnetilskudSats(type, aar);
  const { AFTRAPNING_GRAENSE, AFTRAPNING_PCT, belobOverGraensen, boerneNedaettelse } = boernepengeFor(aar);

  return (
    <div className="mt-12 prose max-w-none dark:prose-invert">
      {aar === 2027 && <Boernepenge2027 />}

      <h2>Om børne- og ungeydelse</h2>
      <p>
        Børne- og ungeydelsen (ofte kaldet &quot;børnepenge&quot; eller
        &quot;børnecheck&quot;) er en skattefri ydelse, som{" "}
        <strong>Udbetaling Danmark</strong> udbetaler til forældre med børn
        under 18 år. Ydelsen udbetales automatisk og kræver ingen ansøgning.
      </p>
      <p>
        Siden <strong>januar 2022</strong> deles ydelsen som standard <strong>ligeligt mellem forældre</strong>
        med <strong>fælles forældremyndighed</strong> — hver forælder modtager halvdelen.
      </p>

      <h3>Børnepenge satser {aar} (officielle)</h3>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Alder</th>
              <th>Årligt</th>
              <th>Udbetaling</th>
            </tr>
          </thead>
          <tbody>
            {BOERNE_SATSER.map((sats) => (
              <tr key={sats.alder}>
                <td>{sats.alder}</td>
                <td>{formatNumber(aarligBelob(sats), "da")} kr</td>
                <td>
                  {formatNumber(sats.hel, "da")} kr/{sats.intervalNavn}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm">
        <strong>Børneydelsen</strong> (under 15 år) udbetales <strong>kvartalsvis</strong> forud den 20. i januar, april, juli og oktober.
        <strong>Ungeydelsen</strong> (15-17 år) udbetales <strong>månedligt</strong> den 20., som udgangspunkt til forældrene.
      </p>
      <p>
        Læs vores <Link href={`/blog/boernepenge-${aar}-${aar === 2026 ? "satser-og-regler" : "satser-og-udbetalingsdatoer"}`} className="text-blue-600 hover:underline">guide til børnepenge {aar}</Link> for en gennemgang af satser, udbetaling og ekstra tilskud til enlige forsørgere.
      </p>

      <h2>Aftrapning for høje indkomster</h2>
      <p>
        Hvis din indkomst overstiger <strong>{boerneBelob(AFTRAPNING_GRAENSE)}</strong> i {aar},
        nedsættes ydelsen med {AFTRAPNING_PCT} af beløbet over grænsen.
      </p>
      <p>
        <strong>Eksempel:</strong> Tjener du {boerneBelobI(AFTRAPNING_EKSEMPEL_HOEJ)}, er du {boerneBelob(belobOverGraensen(AFTRAPNING_EKSEMPEL_HOEJ))} over grænsen.
        Aftrapningen bliver {AFTRAPNING_PCT} × {boerneBelob(belobOverGraensen(AFTRAPNING_EKSEMPEL_HOEJ))} = {boerneBelob(boerneNedaettelse(AFTRAPNING_EKSEMPEL_HOEJ))} årligt.
      </p>

      <h2>Deling mellem forældre</h2>
      <p>
        Siden <strong>januar 2022</strong> deles ydelsen automatisk mellem forældre med <strong>fælles
        forældremyndighed</strong>. Det betyder:
      </p>
      <ul>
        <li>Hver forælder modtager halvdelen af ydelsen</li>
        <li>Gælder uanset barnets bopæl</li>
        <li>Bor barnet kun hos én forælder, kan man søge om fuld ydelse via borger.dk</li>
      </ul>

      <h2>Ekstra ydelser til enlige forsørgere</h2>
      <p>
        Enlige forsørgere kan derudover være berettiget til børnetilskud. Det er en{" "}
        <strong>egen ydelse</strong> — den udbetales ikke sammen med børne- og
        ungeydelsen, og beløbene står på en egen side hos{" "}
        <a
          href={BARNETILSKUD_2026_KILDE.source}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          borger.dk
        </a>
        . Satserne for {aar} er:
      </p>
      <ul>
        <li>
          <strong>Ordinært børnetilskud:</strong>{" "}
          {formatNumber(tilskud("ordinært").belob, "da")} kr. pr. kvartal pr. barn,
          gives automatisk til enlige forsørgere
        </li>
        <li>
          <strong>Ekstra børnetilskud:</strong>{" "}
          {formatNumber(tilskud("ekstra").belob, "da")} kr. pr. kvartal, gives
          automatisk og kun én gang uanset antal børn
        </li>
        <li>
          <strong>Særligt børnetilskud ved adoption:</strong>{" "}
          {formatNumber(tilskud("særligt-adoption").belob, "da")} kr. pr. kvartal til
          enlige adoptivforældre
        </li>
        <li>
          <strong>Flerlinger:</strong>{" "}
          {formatNumber(tilskud("flerlinger").belob, "da")} kr. pr. kvartal pr. barn
          ud over det første, til og med det kvartal børnene fylder 7 år
        </li>
        <li>
          <strong>Som pensionist:</strong>{" "}
          {formatNumber(tilskud("pensionist-begge").belob, "da")} kr. pr. barn og{" "}
          {formatNumber(tilskud("særligt-adoption").belob, "da")} kr. særligt, hvis I
          begge er pensionister — eller{" "}
          {formatNumber(tilskud("pensionist-en").belob, "da")} kr. særligt hvis kun én
          af jer er pensionist
        </li>
      </ul>
      <p className="text-sm text-gray-600 dark:text-gray-400">
        Børnetilskuddene til enlige er skattefrie, og din indkomst påvirker dem ikke.
        Pensionistbeløbene nedsættes med 3 % af indkomsten over grænsen for
        pensionstillæg. Kilde: {BARNETILSKUD_2026_KILDE.source}, verificeret{" "}
        {TILSKUD_VERIFICERET}.
      </p>

      <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 dark:border-blue-500 p-4 my-6 not-prose">
        <p className="font-medium text-blue-800 dark:text-blue-300">Ansøg og administrer</p>
        <p className="text-blue-700 dark:text-blue-400">
          Du kan administrere din børneydelse på{" "}
          <a
            href="https://www.borger.dk/familie-og-boern/Familieydelser-oversigt/Boerne-ungeydelse"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            borger.dk
          </a>
        </p>
      </div>

      <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-400 dark:border-green-500 p-4 my-6 not-prose">
        <p className="font-medium text-green-800 dark:text-green-300">Opdateret med {aar}-satser</p>
        <p className="text-green-700 dark:text-green-400">
          Satserne i denne beregner er de officielle {aar}-satser fra
          borger.dk. Sidst verificeret {VERIFICERET}.
        </p>
      </div>
    </div>
  );
}

export async function generateMetadata() {
  return generatePageMetadata("boernepenge");
}

export default async function BoernepengePage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("boernepenge", locale) || getPageData("boernepenge", "da")!;
  // Dagens kalenderdato i sidens egen tidszone. `getLocale()` læser `headers()`,
  // så siden er dynamisk og tallene er et rigtigt serverkald — ikke en værdi
  // frosset ved build. `iDagPaSiden` er samme funktion som `page-data.ts` og
  // `/alder` bruger, så dagen kun findes ét sted. Udbetalingsdatoerne læses fra
  // `borneungeydelse.ts` — samme modul som satsen og samme kalenderregel som
  // blogindlægget — så dato og sats ikke kan komme fra to kilder.
  const iDag = iDagPaSiden(new Date(), locale);

  return (
    <div>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/boernepenge`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, label: <AarTitel slug="boernepenge" locale={locale} />, href: "/boernepenge" }]} />

      <h1 className="text-3xl font-bold mb-2"><AarTitel slug="boernepenge" locale={locale} /></h1>
      <p className="text-gray-600 mb-8">
        <AarBeskrivelse slug="boernepenge" locale={locale} />
      </p>

      <BoernepengBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
      <AdSlot />

      <NaesteUdbetalingsdato iDag={iDag} />

      {locale === "da" && <AarIndhold>{(aar) => <Brodtekst aar={aar} />}</AarIndhold>}

      <AarFaq slug="boernepenge" locale={locale} />


      <RelatedCalculators current="/boernepenge" />
      <RelateredeArtikler current="/boernepenge" locale={locale} />
    </div>
  );
}
