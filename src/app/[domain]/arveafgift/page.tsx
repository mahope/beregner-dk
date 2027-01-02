import Link from "next/link";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { arveSatserFor, eksempelBarnFor, EKSEMPLER_GUIDE } from "@/lib/arveafgift";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { valgbareAar } from "@/lib/satser";
import ArveafgiftBeregner from "@/components/ArveafgiftBeregner";
import RelatedCalculators from "@/components/RelatedCalculators";
import {
  CalculatorSchema,
  FAQSchema,
} from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import { TestamenteAffiliate } from "@/components/AffiliateBox";
import { AarTitel, AarBeskrivelse, AarFaq } from "@/components/AarSide";
import { AarIndhold } from "@/components/AarIndhold";

const pct = (sats: number) => (sats * 100).toLocaleString("da-DK", { maximumFractionDigits: 2 });

/** Copy for one rate year. */
function Brodtekst({ aar }: { aar: number }) {
  const satser = arveSatserFor(aar);
  const EKSEMPEL_BARN = eksempelBarnFor(aar);
  /** The allowance as written in the copy, e.g. "392.300". */
  const BUND_TEKST = satser.bundfradrag.toLocaleString("da-DK");
  /** The effective marginal rate for heirs who pay the supplementary tax. */
  const EFFEKTIV_PCT = pct(satser.effektivMarginalSats);
  const BOAFGIFT_PCT = pct(satser.boafgift);
  const TILLAEG_PCT = pct(satser.tillaegsboafgift);

  return (
    <div className="mt-12 prose max-w-none">
      <h2>Arveafgift i Danmark</h2>
      <p>
        <strong>Arveafgift</strong> (også kaldet <strong>boafgift</strong>) er en skat, der betales af arvinger
        efter en persons død. Reglerne varierer afhængigt af din <strong>relation til afdøde</strong>.
      </p>

      <h2>Bundfradrag og satser ({aar})</h2>
      <table>
        <thead>
          <tr>
            <th>Relation</th>
            <th>Boafgift</th>
            <th>Tillægsafgift</th>
            <th>Bundfradrag</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Ægtefælle</td>
            <td>0 % (fritaget)</td>
            <td>0 %</td>
            <td>Ubegrænset</td>
          </tr>
          <tr>
            <td>Børn, børnebørn, forældre</td>
            <td>{BOAFGIFT_PCT} %</td>
            <td>0 %</td>
            <td>{BUND_TEKST} kr</td>
          </tr>
          <tr>
            <td>Søskende</td>
            <td>{BOAFGIFT_PCT} %</td>
            <td>{satser.soeskendeNaerKreds ? "0 %" : `${TILLAEG_PCT} % af arv efter boafgift`}</td>
            <td>{BUND_TEKST} kr</td>
          </tr>
          <tr>
            <td>Andre (venner, fjern familie)</td>
            <td>{BOAFGIFT_PCT} %</td>
            <td>{TILLAEG_PCT} % af arv efter boafgift</td>
            <td>{BUND_TEKST} kr</td>
          </tr>
        </tbody>
      </table>

      <h2>Hvem betaler arveafgift?</h2>

      <h3>Ægtefælle</h3>
      <p>
        Ægtefæller er <strong>helt fritaget</strong> for arveafgift i Danmark.
        Dette gælder uanset størrelsen af arven. Ægtefællen arver alt boet
        afgiftsfrit.
      </p>

      <h3>Børn, børnebørn og forældre</h3>
      <p>
        Nærmeste familie betaler <strong>{BOAFGIFT_PCT} % i boafgift</strong> af beløbet over bundfradraget
        på <strong>{BUND_TEKST} kr</strong>. Der er ingen <strong>tillægsafgift</strong> for denne gruppe.
      </p>
      <ul>
        <li><strong>Børn:</strong> Arv fra forældre</li>
        <li><strong>Børnebarn:</strong> Arv fra bedsteforældre</li>
        <li><strong>Forældre:</strong> Arv fra voksne børn (hvis der ikke er ægtefælle eller børn)</li>
      </ul>

      <h3>Søskende</h3>
      {satser.soeskendeNaerKreds ? (
        <p>
          Fra 1. januar 2027 hører søskende til den nærmeste familie. De betaler kun{" "}
          <strong>{BOAFGIFT_PCT} % boafgift</strong> af beløbet over bundfradraget og ingen tillægsafgift.
          Til og med 2026 betalte søskende også <strong>{TILLAEG_PCT} % tillægsafgift</strong> af arven efter
          boafgift, og den effektive marginale sats var for store arvebeløb <strong>{EFFEKTIV_PCT} %</strong>.
        </p>
      ) : (
        <p>
          I 2026 betaler søskende <strong>{BOAFGIFT_PCT} % boafgift</strong> plus <strong>{TILLAEG_PCT} % tillægsafgift</strong> af arven efter
          boafgift. Den <strong>effektive marginale sats</strong> er for store arvebeløb <strong>{EFFEKTIV_PCT} %</strong>.{" "}
          <strong>Bemærk:</strong> Fra 1. januar 2027 er tillægsafgiften for
          søskende afskaffet, så de kun betaler {BOAFGIFT_PCT} % boafgift.
        </p>
      )}

      <h3>Andre arvinger</h3>
      <p>
        Venner, fjern familie og andre uden direkte familiemæssig tilknytning
        betaler <strong>{BOAFGIFT_PCT} % boafgift + {TILLAEG_PCT} % tillægsafgift</strong> af arven efter boafgift.
        Der er <strong>intet bundfradrag</strong> for tillægsafgiften.
      </p>

      <h2>Bundfradraget</h2>
      <p>
        <strong>Bundfradraget</strong> på <strong>{BUND_TEKST} kr</strong> ({aar}) gælder for alle arvinger undtagen
        ægtefæller. Det betyder, at de første {BUND_TEKST} kr af arven er
        <strong>afgiftsfri</strong> — uanset hvem der arver.
      </p>
      <p>
        <strong>Eksempel:</strong> Et barn arver {EKSEMPEL_BARN.arv.toLocaleString("da-DK")} kr.
        Arveafgiften beregnes således:{" "}
        ({EKSEMPEL_BARN.arv.toLocaleString("da-DK")} − {BUND_TEKST}) × {BOAFGIFT_PCT} % ={" "}
        {EKSEMPEL_BARN.boafgift.toLocaleString("da-DK")} kr i afgift.
      </p>

      <h2>Hvornår skal arveafgift betales?</h2>
      <p>
        Arveafgiften skal betales til <strong>Skattestyrelsen</strong> inden <strong>1 år efter dødsfaldet</strong>.
        Boet afvikles typisk gennem en <strong>bobestyrer</strong> eller <strong>advokat</strong>, som sørger
        for at beregne og afregne afgifterne.
      </p>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 dark:border-yellow-500 p-4 my-6 not-prose">
        <p className="font-medium text-yellow-800">Vigtigt</p>
        <p className="text-yellow-700">
          Denne beregner giver et estimat baseret på {aar}-satserne.
          De faktiske afgifter kan variere afhængigt af boets specifikke
          forhold. Vi anbefaler at kontakte en bobestyrer eller advokat
          for præcis beregning.
        </p>
      </div>
    </div>
  );
}

export async function generateMetadata() {
  return generatePageMetadata("arveafgift");
}

export default async function ArveafgiftPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("arveafgift", locale) || getPageData("arveafgift", "da")!;
  return (
    <div>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/arveafgift`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, label: <AarTitel slug="arveafgift" locale={locale} />, href: "/arveafgift" }]} />
      <h1 className="text-3xl font-bold mb-2"><AarTitel slug="arveafgift" locale={locale} /></h1>
      <p className="text-gray-600 mb-8">
        <AarBeskrivelse slug="arveafgift" locale={locale} />
      </p>

      <ArveafgiftBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />

      <TestamenteAffiliate className="mt-8" />

      {locale === "da" && <AarIndhold>{(aar) => <Brodtekst aar={aar} />}</AarIndhold>}

      <section className="mt-12">
        <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 not-prose">
          <p className="font-medium text-blue-800 dark:text-blue-300">
            Læs guiden om regler og satser
          </p>
          <p className="text-blue-700 dark:text-blue-400">
            Vores{" "}
            <Link
              href="/blog/arveafgift-regler-og-satser"
              className="underline font-medium"
            >
              guide til arveafgift
            </Link>{" "}
            gennemgår bundfradraget, kredsene, tillægsafgiften og to fulde regneeksempler
            på {EKSEMPLER_GUIDE.barn.arv.toLocaleString("da-DK")} kr til børn og{" "}
            {EKSEMPLER_GUIDE.soeskende.arv.toLocaleString("da-DK")} kr til en søskende.
          </p>
        </div>
      </section>

      <section className="mt-12">
        <AarFaq slug="arveafgift" locale={locale} title="Ofte stillede spørgsmål om arveafgift" />
      </section>

      <section className="mt-12">
        <RelatedCalculators current="/arveafgift" />
      </section>
    </div>
  );
}
