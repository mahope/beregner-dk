import { AdSlot } from "@/components/ads/AdBanner";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import dynamic from "next/dynamic";
import Link from "next/link";
const PensionBeregner = dynamic(() => import("@/components/PensionBeregner"));
const FolkepensionsalderBeregner = dynamic(() => import("@/components/FolkepensionsalderBeregner"));
import FAQ from "@/components/FAQ";
import {
  CalculatorSchema,
  FAQSchema,
} from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import { folkepensionMedFormel, folkepensionsalderRækker } from "@/lib/folkepension";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { satserFor, valgbareAar } from "@/lib/satser";
import { parseIsoDato } from "@/lib/lokal-dato";
import { formatNumber } from "@/lib/format";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";

export async function generateMetadata() {
  return generatePageMetadata("pension");
}

export default async function PensionPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("pension", locale) || getPageData("pension", "da")!;
  const satserVist = satserFor(AKTIVT_AAR);
  const folk = satserVist.folkepension;
  const verificeret = (parseIsoDato(folk.verifiedAt) ?? new Date()).toLocaleDateString("da-DK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const alderRaekker = folkepensionsalderRækker();
  const eksempelIndkomst = 110000;
  const eksempel = { indkomst: eksempelIndkomst, ...folkepensionMedFormel("enlig", eksempelIndkomst, false, folk) };
  /** Arbejdsmarkedspension-eksemplet fra afsnittet ovenfor: 40.000 kr i løn, 15 %. */
  const ampLon = 40000;
  const ampSats = 0.15;
  const ampPrMaaned = ampLon * ampSats;
  /** Hele kroner, som `formatKr` i PensionBeregner gør det, så formel og værktøj viser samme tal. */
  const kr = (vaerdi: number) => formatNumber(Math.round(vaerdi), "da");
  /** "30,9" — procentsats med dansk komma, som den står i formlen. */
  const pct = (vaerdi: number) => formatNumber(vaerdi * 100, "da", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  /** "0,15" — decimaltal med dansk komma, som Excel kræver. */
  const dec = (vaerdi: number) => formatNumber(vaerdi, "da", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

  return (
    <div>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/pension`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/pension" }]} />
      <h1 className="text-3xl font-bold mb-2">{pageData.title}</h1>
      <p className="text-gray-600 mb-8">
        {pageData.description}
      </p>

      <PensionBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
      <AdSlot />

      {locale === "da" && (
      <div className="mt-12 prose max-w-none">
        <h2>Pension i Danmark - et overblik</h2>
        <p>
          Det danske <strong>pensionssystem</strong> består af <strong>tre søjler</strong>:
        </p>
        <ol>
          <li><strong>Folkepension + ATP:</strong> Staten betaler til alle ({folk.iAlt.samlevende.toLocaleString("da-DK")} kr til {folk.iAlt.enlig.toLocaleString("da-DK")} kr pr. måned før skat, før ATP)</li>
          <li><strong>Arbejdsmarkedspension:</strong> Indbetalt via din arbejdsgiver (typisk 12-17% af løn)</li>
          <li><strong>Privat pension:</strong> Din egen opsparing (ratepension, aldersopsparing, frie midler)</li>
        </ol>

        <h2 id="folkepension-2026">Folkepension {AKTIVT_AAR}</h2>
        <p>
          Alle danske statsborgere med fast bopæl i Danmark har ret til <strong>folkepension</strong> fra
          folkepensionsalderen, hvis de har boet i Danmark i mindst tre år fra de fyldte 15 år.
          Folkepensionen består for de fleste af et <strong>grundbeløb</strong> og et
          <strong>pensionstillæg</strong>. Beløbene er pr. måned før skat:
        </p>
        <table>
          <thead>
            <tr>
              <th>Type</th>
              <th>Enlige</th>
              <th>Gifte/samlevende</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Grundbeløb</td>
              <td>{folk.grundbeloeb.toLocaleString("da-DK")} kr</td>
              <td>{folk.grundbeloeb.toLocaleString("da-DK")} kr</td>
            </tr>
            <tr>
              <td>Pensionstillæg</td>
              <td>{folk.tillaeg.enlig.toLocaleString("da-DK")} kr</td>
              <td>{folk.tillaeg.samlevende.toLocaleString("da-DK")} kr</td>
            </tr>
            <tr>
              <td><strong>I alt</strong></td>
              <td><strong>{folk.iAlt.enlig.toLocaleString("da-DK")} kr</strong></td>
              <td><strong>{folk.iAlt.samlevende.toLocaleString("da-DK")} kr</strong></td>
            </tr>
          </tbody>
        </table>
        <p>
          <strong>Grundbeløbet påvirkes ikke af andre indkomster</strong> — du kan arbejde så meget,
          du vil, uden at det påvirker grundbeløbet. <strong>Pensionstillægget sættes derimod ned</strong>,
          hvis du eller din samlever har indkomster ud over arbejdsindkomst, fx arbejdsmarkedspension,
          ATP, rateudbetalinger, nettokapitalindkomst og aktieindkomst. Grænserne for {AKTIVT_AAR}:
        </p>
        <table>
          <thead>
            <tr>
              <th>Situation</th>
              <th>Sættes ned over</th>
              <th>Bortfalder over</th>
              <th>Nedsættelse</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Enlig</td>
              <td>{folk.indkomstgraenser.enlig.nedsaetningOver.toLocaleString("da-DK")} kr</td>
              <td>{folk.indkomstgraenser.enlig.bortfaldOver.toLocaleString("da-DK")} kr</td>
              <td>{folk.indkomstgraenser.enlig.pct * 100} %</td>
            </tr>
            <tr>
              <td>Samlevende med pensionist</td>
              <td>{folk.indkomstgraenser.samlevendeMedPensionist.nedsaetningOver.toLocaleString("da-DK")} kr</td>
              <td>{folk.indkomstgraenser.samlevendeMedPensionist.bortfaldOver.toLocaleString("da-DK")} kr</td>
              <td>{folk.indkomstgraenser.samlevendeMedPensionist.pct * 100} %</td>
            </tr>
            <tr>
              <td>Samlevende uden pensionist</td>
              <td>{folk.indkomstgraenser.samlevendeUdenPensionist.nedsaetningOver.toLocaleString("da-DK")} kr</td>
              <td>{folk.indkomstgraenser.samlevendeUdenPensionist.bortfaldOver.toLocaleString("da-DK")} kr</td>
              <td>{folk.indkomstgraenser.samlevendeUdenPensionist.pct * 100} %</td>
            </tr>
          </tbody>
        </table>
        <p>
          Er din samlever ikke pensionist, ser Udbetaling Danmark bort fra de første
          54 % af samleverens indkomst — kun 46 % tæller med. Beregneren ovenfor bruger
          præcis disse grænser: vælg om du er enlig eller gift/samlevende, markér om din
          samlever er pensionist, og opgiv indkomsten ud over arbejdsindkomsten — så regner
          den pensionstillægget ned og viser, hvor meget du får. Ligesom grundbeløbet betales
          folkepensionen bagud og udbetales på NemKonto den sidste bankdag i måneden. Se
          grænserne og din egen beregning i
          {" "}<a href="https://www.borger.dk/pension-og-efterloen/folkepension/foer-du-gaar-paa-folkepension" target="_blank" rel="noreferrer noopener">Udbetaling Danmarks folkepensionsside</a>
          {" "}eller se alle dine ordninger samlet på
          {" "}<a href="https://www.pensionsinfo.dk" target="_blank" rel="noreferrer noopener">PensionsInfo.dk</a>.
          {" "}Vil du kun se folkepensionen med ældrecheck, så brug{" "}
          <a href="/folkepension">folkepensionsberegneren</a> eller{" "}
          <a href="/aeldrecheck">ældrecheck-beregneren</a>.
        </p>
        <p className="text-sm text-gray-500">
          Kilde: borger.dk, verificeret {verificeret}. Folkepensionsalderen kan hæves,
          fordi den løbende tilpasses den gennemsnitlige levealder.
        </p>

        <h2 id="folkepensionsalder">Hvornår kan du gå på folkepension?</h2>
        <p>
          Folkepensionsalderen afhænger af dit fødselsår. Du kan søge om folkepension
          6 måneder inden, du har ret til den, og du skal selv søge — den udbetales ikke automatisk.
          Se også <Link href="/pensionsalder">pensionsalder-beregneren</Link>.
        </p>
        <FolkepensionsalderBeregner />
        <table>
          <thead>
            <tr>
              <th>Født</th>
              <th>Folkepensionsalder</th>
            </tr>
          </thead>
          <tbody>
            {alderRaekker.map((raekke) => (
              <tr key={raekke.foedselsdato}>
                <td>{raekke.foedselsdato}</td>
                <td>{raekke.alderTekst}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2>Arbejdsmarkedspension</h2>
        <p>
          De fleste danskere har <strong>arbejdsmarkedspension</strong> via deres ansættelse. Typiske satser:
        </p>
        <ul>
          <li><strong>Arbejdsgiver:</strong> 8-12% af din løn</li>
          <li><strong>Din egen andel:</strong> 4-5% af din løn</li>
          <li><strong>Total:</strong> 12-17% af din bruttoløn</li>
        </ul>
        <p>
          <strong>Eksempel:</strong> Med <strong>40.000 kr/måned</strong> i løn og <strong>15% pension</strong> indbetales <strong>6.000 kr/måned</strong>.
        </p>

        <h2 id="pension-i-excel">Beregn din pension i Excel</h2>
        <p>
          Vil du regne folkepensionen, arbejdsmarkedspensionen eller nedsættelsen
          på pensionstillægget i Excel? Her er formlerne — samme regel som vores
          egen beregner bruger, så du får <strong>det samme tal</strong> begge
          steder. I eksemplerne nedenfor er <strong>B1</strong> din årlige
          indkomst ud over arbejdsindkomst, og der regnes med enlig på
          folkepension.
        </p>
        <table>
          <thead>
            <tr>
              <th>Det du vil beregne</th>
              <th>Formel i Excel</th>
              <th>Resultat</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Folkepension uden nedsættelse</td>
              <td><code>={kr(folk.grundbeloeb)}+{kr(folk.iAlt.enlig - folk.grundbeloeb)}</code></td>
              <td><strong>{kr(folk.iAlt.enlig)} kr/md</strong></td>
            </tr>
            <tr>
              <td>Arbejdsmarkedspension fra løn</td>
              <td><code>=B2*{dec(ampSats)}</code></td>
              <td><strong>{kr(ampPrMaaned)} kr/md</strong></td>
            </tr>
            <tr>
              <td>Pensionstillæg efter nedsættelse</td>
              <td><code>={kr(folk.iAlt.enlig - folk.grundbeloeb)}-MIN({kr(folk.iAlt.enlig - folk.grundbeloeb)};MAKS(0;(B1-{kr(folk.indkomstgraenser.enlig.nedsaetningOver)})*{formatNumber(folk.indkomstgraenser.enlig.pct, "da", { maximumFractionDigits: 3 })}/12))</code></td>
              <td><strong>{kr(eksempel.tillaeg)} kr/md</strong></td>
            </tr>
            <tr>
              <td>Folkepension incl. nedsættelse</td>
              <td><code>={kr(folk.grundbeloeb)}+C3</code></td>
              <td><strong>{kr(eksempel.iAlt)} kr/md</strong></td>
            </tr>
          </tbody>
        </table>
        <p>
          <strong>Regnestykket bag formlen, med en årlig indkomst på {kr(eksempel.indkomst)} kr.</strong>{" "}
          Grundbeløbet er altid {kr(folk.grundbeloeb)} kr — det påvirkes ikke af
          andre indkomster. Pensionstillægget er {kr(eksempel.tillaegFuld)} kr for
          enlige om måneden. For hver krone, din årlige indkomst er over{" "}
          {kr(folk.indkomstgraenser.enlig.nedsaetningOver)} kr, nedsættes det årlige
          tillæg med {pct(folk.indkomstgraenser.enlig.pct)} øre, og derfor deler formlen
          med 12. Ved {kr(eksempel.indkomst)} kr er der{" "}
          {kr(eksempel.indkomst - folk.indkomstgraenser.enlig.nedsaetningOver)} kr over grænsen, som
          nedsætter {kr(eksempel.tillaegFuld - eksempel.tillaeg)} kr om måneden. Så får du{" "}
          {kr(folk.grundbeloeb)} + {kr(eksempel.tillaeg)} ={" "}
          <strong>{kr(eksempel.iAlt)} kr/md</strong> — præcis det samme som vores
          beregner giver.
        </p>
        <p>
          <strong>De tre fælder, der giver de fleste forkerte tal:</strong>{" "}
          <strong>1)</strong> <code>MAKS(0;…)</code> skal sidde <em>inde</em> i
          parentesen om nedsættelsen. Uden den får du et <em>større</em> beløb,
          når indkomsten er under grænsen, fordi Excel trækker et negativt tal
          fra. <strong>2)</strong> <code>MIN</code> skal med, ellers kan
          nedsættelsen blive negativ og løbe over i et forkert pensionstilæg, når
          indkomsten er høj nok. <strong>3)</strong> Excel bruger{" "}
          <strong>semiklon</strong> mellem argumenterne på dansk og svensk Excel —
          komma på engelsk.
        </p>
        <p>
          Vil du se pensionen efter skat, tager du bruttobeløbet her videre i vores{" "}
          <a href="/loen-efter-skat">lønberegner</a>. Og er du født i 1963-1966, så
          er folkepensionsalderen 68 år — se{" "}
          <a href="#folkepensionsalder">tabellen ovenfor</a>.
        </p>

        <h2>Pensionstyper</h2>

        <h3>Ratepension</h3>
        <ul>
          <li>Udbetales over 10-30 år</li>
          <li>Beskattes som almindelig indkomst ved udbetaling</li>
          <li>Fradrag for indbetalinger (op til {formatNumber(satserVist.skat.ratepensionMax, "da")} kr/år i {AKTIVT_AAR})</li>
        </ul>

        <h3>Aldersopsparing</h3>
        <ul>
          <li>Udbetales skattefrit</li>
          <li>Ingen fradrag for indbetalinger</li>
          <li>Max {formatNumber(satserVist.skat.aldersopsparingMax, "da")} kr/år ({AKTIVT_AAR})</li>
        </ul>

        <h3>Livrente</h3>
        <ul>
          <li>Livslang udbetaling</li>
          <li>Beskytter mod at &quot;løbe tør&quot;</li>
          <li>Beskattes som almindelig indkomst</li>
        </ul>

        <h2>Hvornår kan du gå på pension?</h2>
        <p>
          <strong>Tidlig pension</strong> (opsparingsbaseret) kan typisk købes fra
          5 år før folkepensionsalderen, men <strong>folkepensionen</strong> starter først ved den
          officielle alder. Se <a href="#folkepensionsalder">folkepensionsalderen ovenfor</a> og
          vores <a href="/efterloen">efterlønberegner</a>.
        </p>

        <h2>Tips til pensionsplanlægning</h2>
        <ul>
          <li><strong>Start tidligt:</strong> Renters rente virker bedst over mange år</li>
          <li><strong>Udnyt fradrag:</strong> Ratepension giver skattefradrag nu</li>
          <li><strong>Diversificer:</strong> Bland aktier og obligationer efter alder</li>
          <li><strong>Tjek dine pensioner:</strong> <a href="https://www.pensionsinfo.dk" target="_blank" rel="noreferrer noopener">PensionsInfo.dk</a></li>
          <li><strong>Overvej tidlig pension:</strong> Kræver ekstra opsparing</li>
        </ul>

        <h2>Tommelfingerregler</h2>
        <ul>
          <li><strong>Hvor meget skal du spare?</strong> Ca. 12-17% af din løn</li>
          <li><strong>Hvad kan du leve af?</strong> De fleste har brug for 60-80% af deres arbejdsindkomst</li>
          <li><strong>Aktieandel:</strong> 100 minus din alder (30-årig = 70% aktier)</li>
        </ul>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-500 p-4 my-6">
          <p className="font-medium text-yellow-800">Vigtigt</p>
          <p className="text-yellow-700">
            Denne beregner giver et estimat til orientering. Pensionsregler ændres løbende, og
            individuelle forhold varierer. Kontakt din pensionskasse eller en rådgiver for
            personlig vejledning.
          </p>
        </div>

        <h2>Nyttige links</h2>
        <ul>
          <li><a href="https://www.pensionsinfo.dk" target="_blank" rel="noreferrer noopener">PensionsInfo.dk</a> - Se alle dine pensioner samlet</li>
          <li><a href="https://www.borger.dk/pension-og-efterloen" target="_blank" rel="noreferrer noopener">Borger.dk</a> - Officiel info om pension</li>
          <li><a href="https://www.atp.dk" target="_blank" rel="noreferrer noopener">ATP.dk</a> - Din ATP-pension</li>
        </ul>
      </div>
      )}

      <section className="mt-12">
        <FAQ items={pageData.faqItems} title="Ofte stillede spørgsmål om pension" />
      </section>

      <section className="mt-12">
        <RelatedCalculators current="/pension" />
      </section>

      <RelateredeArtikler current="/pension" locale={locale} />
    </div>
  );
}
