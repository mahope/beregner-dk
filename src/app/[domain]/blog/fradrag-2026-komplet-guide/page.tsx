import { FAQSchema } from "@/components/StructuredData";
import BlogArticleSchema from "@/components/BlogArticleSchema";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { formatNumber } from "@/lib/format";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { blogArtikel, blogSynligDato, formatBlogDato } from "@/lib/blog-artikler";
import type { Metadata } from "next";
import Link from "next/link";
import { shareImage } from "@/lib/share-image/url";
import { satserFor } from "@/lib/satser";

const AAR = 2027;
const FOER = 2026;
const NYE = satserFor(AAR);
const GAMLE = satserFor(FOER);
const OPDATERET = blogSynligDato(blogArtikel("fradrag-2026-komplet-guide"));

const kr = (amount: number) => `${formatNumber(amount, "da")} kr`;
const krPerKm = (amount: number) =>
  `${formatNumber(amount, "da", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr.`;
const pct = (rate: number) => `${formatNumber(rate * 100, "da", { maximumFractionDigits: 1 })} %`;

export async function generateMetadata(): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const baseUrl = dc.baseUrl;

  return {
    title: { absolute: "Fradrag 2027: Komplet guide til skattefradrag i Danmark" },
    description:
      "Overblik over alle skattefradrag i 2027: Rentefradrag, kørselsfradrag, håndværkerfradrag, fagforening og mere. Se hvad du kan trække fra.",
    keywords: [
      "skattefradrag 2027",
      "fradrag 2027",
      "rentefradrag 2027",
      "kørselsfradrag 2027",
      "håndværkerfradrag 2027",
      "befordringsfradrag",
      "fagforening fradrag",
    ],
    openGraph: {
      images: shareImage("Fradrag 2027: Komplet guide til skattefradrag i Danmark", "/blog/fradrag-2026-komplet-guide"),
      title: "Fradrag 2027: Komplet guide til skattefradrag i Danmark",
      description: "Alle skattefradrag i 2027: rentefradrag, kørsel, håndværker og mere.",
      url: `${baseUrl}/blog/fradrag-2026-komplet-guide`,
      type: "article",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: {
      canonical: `${baseUrl}/blog/fradrag-2026-komplet-guide`,
    },
  };
}

const faqItems = [
  {
    question: "Hvilke fradrag kan man få i 2027?",
    answer:
      "De vigtigste fradrag i 2027 er: rentefradrag (boliglån), befordringsfradrag (over 24 km), fagforeningskontingent, A-kasse, servicefradrag (rengøring, havearbejde) og pensionsindbetaling.",
  },
  {
    question: "Hvad er servicefradraget i 2027?",
    answer: `Servicefradraget for rengøring, havearbejde og børnepasning i hjemmet er ${kr(
      NYE.skattefradrag.servicefradragMax
    )} pr. person i 2027. Håndværkerfradraget er et separat fradrag på ${kr(
      NYE.skattefradrag.haandvaerkerMax
    )} for grønne og energibesparende arbejder.`,
  },
  {
    question: "Hvor meget sparer jeg på rentefradraget?",
    answer: `De første ${kr(
      NYE.rentefradrag.highRateLimitSingle
    )} i renteudgifter (${kr(
      NYE.rentefradrag.highRateLimitCouple
    )} for par) har en fradragsværdi på ${pct(
      NYE.rentefradrag.highRate
    )}, og beløbet over grænsen ${pct(NYE.rentefradrag.lowRate)}. Satserne er gennemsnit: værdien er din kommune- og kirkeskat plus 8 % af beløbet under grænsen, så den afhænger også af din kommune.`,
  },
];

export default function FradragGuidePage() {
  return (
    <div className="max-w-3xl mx-auto">
      <BlogArticleSchema
        slug="fradrag-2026-komplet-guide"
        title="Fradrag 2027: Komplet guide til skattefradrag i Danmark"
        description="Overblik over alle skattefradrag i 2027: Rentefradrag, kørselsfradrag, håndværkerfradrag, fagforening og mere. Se hvad du kan trække fra."
      />
      <FAQSchema items={faqItems} />

      <nav className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        <Link href="/" className="hover:text-blue-600">Forside</Link>
        <span className="mx-2">/</span>
        <Link href="/blog" className="hover:text-blue-600">Blog</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900 dark:text-white">Fradrag 2027</span>
      </nav>

      <article className="prose dark:prose-invert max-w-none">
        <header className="mb-8 not-prose">
          <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Økonomi & Skat</span>
          <h1 className="text-3xl md:text-4xl font-bold mt-2 text-gray-900 dark:text-white">
            Fradrag 2027: Komplet guide til skattefradrag i Danmark
          </h1>
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-4">
            <span>
              Opdateret <time dateTime={OPDATERET}>{formatBlogDato(OPDATERET)}</time>
            </span>
            <span>•</span>
            <span>8 min læsetid</span>
          </div>
        </header>

        <p className="text-lg">
          Skattefradrag kan spare dig tusindvis af kroner hvert år — men mange danskere udnytter
          ikke alle de fradrag, de har ret til. Her er din komplette guide til de vigtigste
          skattefradrag i 2027. Årsopgørelsen, der kommer i foråret 2027, handler om indkomståret
          2026 og bruger tallene for 2026.
        </p>

        <h2>Oversigt: fradrag i 2026 og 2027</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Fradrag</th>
                <th>Maks. 2026</th>
                <th>Maks. 2027</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Beskæftigelsesfradrag</td>
                <td>{kr(GAMLE.skat.beskaeftigelsesfradragMax)}</td>
                <td>{kr(NYE.skat.beskaeftigelsesfradragMax)}</td>
                <td>Automatisk</td>
              </tr>
              <tr>
                <td>Personfradrag</td>
                <td>{kr(GAMLE.skat.personfradrag)}</td>
                <td>{kr(NYE.skat.personfradrag)}</td>
                <td>Automatisk</td>
              </tr>
              <tr>
                <td>Rentefradrag</td>
                <td>Ingen grænse</td>
                <td>Ingen grænse</td>
                <td>Automatisk*</td>
              </tr>
              <tr>
                <td>Befordringsfradrag</td>
                <td>Variabelt</td>
                <td>Variabelt</td>
                <td>Selvoplyst</td>
              </tr>
              <tr>
                <td>Fagforening</td>
                <td>{kr(GAMLE.skattefradrag.fagforeningMax)}</td>
                <td>{kr(NYE.skattefradrag.fagforeningMax)}</td>
                <td>Automatisk*</td>
              </tr>
              <tr>
                <td>A-kasse</td>
                <td>Fuldt beløb</td>
                <td>Fuldt beløb</td>
                <td>Automatisk*</td>
              </tr>
              <tr>
                <td>Servicefradrag (rengøring, havearbejde)</td>
                <td>{kr(GAMLE.skattefradrag.servicefradragMax)}</td>
                <td>{kr(NYE.skattefradrag.servicefradragMax)}</td>
                <td>Selvoplyst</td>
              </tr>
              <tr>
                <td>Håndværkerfradrag (grønne arbejder)</td>
                <td>{kr(GAMLE.skattefradrag.haandvaerkerMax)}</td>
                <td>{kr(NYE.skattefradrag.haandvaerkerMax)}</td>
                <td>Selvoplyst</td>
              </tr>
              <tr>
                <td>Ratepension</td>
                <td>{kr(GAMLE.skat.ratepensionMax)}</td>
                <td>{kr(NYE.skat.ratepensionMax)}</td>
                <td>Automatisk</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          * Indberettes typisk automatisk af bank, fagforening eller A-kasse, men tjek altid din forskudsopgørelse.
        </p>

        <h2>1. Rentefradrag</h2>
        <p>
          Rentefradraget er for mange boligejere det mest værdifulde fradrag. Du kan trække renter
          fra på alle lån — boliglån, billån, forbrugslån og SU-lån. Skattebesparelsen er:
        </p>
        <ul>
          <li>
            <strong>
              De første {kr(NYE.rentefradrag.highRateLimitSingle)} (
              {kr(NYE.rentefradrag.highRateLimitCouple)} for par):
            </strong>{" "}
            {pct(NYE.rentefradrag.highRate)} fradragsværdi
          </li>
          <li>
            <strong>Beløbet over grænsen:</strong> {pct(NYE.rentefradrag.lowRate)}{" "}
            fradragsværdi
          </li>
        </ul>
        <p>
          Renterne indberettes automatisk af din bank. Fradragsværdien er din kommune- og
          kirkeskat plus et nedslag på 8 % af beløbet under grænsen, så den afhænger lidt af
          din kommune, men ikke af om du betaler topskat, fordi rentefradraget er et
          kapitalindkomstfradrag. Beregn din besparelse med vores{" "}
          <Link href="/rentefradrag" className="text-blue-600 hover:underline">rentefradrag-beregner</Link>.
        </p>

        <h2>2. Befordringsfradrag (kørselsfradrag)</h2>
        <p>
          Kører du mere end <strong>{NYE.skat.koerselBundgraense} km om dagen</strong> tur-retur mellem din bopæl og
          arbejdsplads, altså mere end {NYE.skat.koerselBundgraense / 2} km hver vej, kan du få befordringsfradrag.
          Du får kun fradrag for de kilometer, der ligger over grænsen. Satsen pr. km:
        </p>
        <table>
          <thead>
            <tr>
              <th>Km pr. dag</th>
              <th>{FOER}</th>
              <th>{AAR}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                {NYE.skat.koerselBundgraense}-{NYE.skat.koerselHoejGraense} km
              </td>
              <td>{krPerKm(GAMLE.skat.koerselSatsLav)}</td>
              <td>{krPerKm(NYE.skat.koerselSatsLav)}</td>
            </tr>
            <tr>
              <td>Over {NYE.skat.koerselHoejGraense} km</td>
              <td>{krPerKm(GAMLE.skat.koerselSatsHoej)}</td>
              <td>{krPerKm(NYE.skat.koerselSatsHoej)}</td>
            </tr>
          </tbody>
        </table>
        <p>
          Fradraget beregnes for den normale transportvej mellem hjem og arbejde (Ligningsloven
          § 9 C), uanset om du kører bil, cykler eller tager bus og tog. Du skal selv oplyse det
          på din forskudsopgørelse. Beregn dit fradrag med
          vores{" "}
          <Link href="/befordringsfradrag" className="text-blue-600 hover:underline">
            befordringsfradrag-beregner
          </Link>
          .
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Satserne for 2026 var midlertidigt forhøjet, og derfor falder satsen i 2027.
        </p>

        <h2>3. Servicefradrag og håndværkerfradrag</h2>
        <p>
          De to ordninger er lette at blande sammen, fordi de begge hører til
          Boligjobordningen — men de har hver sit loft og hvert sit formål.
        </p>
        <ul>
          <li>
            <strong>Servicefradrag ({kr(NYE.skattefradrag.servicefradragMax)} pr. person):</strong>{" "}
            rengøring, vinduespudsning, havearbejde (plæneklipning, hækklipning) og
            børnepasning i hjemmet
          </li>
          <li>
            <strong>
              Håndværkerfradrag ({kr(NYE.skattefradrag.haandvaerkerMax)} pr. person):
            </strong>{" "}
            grønne og energibesparende forbedringer af din bolig, fx isolering, energirigtige
            vinduer og døre, varmepumpe, solceller og ladestander
          </li>
        </ul>
        <p>
          <strong>Vigtigt:</strong> Kun arbejdslønnen kan fradrages — ikke materialer. Betalingen
          skal ske elektronisk og via en momsregistreret virksomhed (aldrig kontant), og
          fradraget indberettes selv i TastSelv på skat.dk.
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Et fradrag på 1.000 kr. sænker din skat med ca. {kr(NYE.skattefradrag.boligfradragSkattevaerdi * 1000)}. Det er et skøn fra 2026.
        </p>

        <h2>4. Fagforening og A-kasse</h2>
        <p>
          Kontingent til fagforening kan fradrages med op til{" "}
          {kr(NYE.skattefradrag.fagforeningMax)} om året. A-kasse-kontingent er fuldt
          fradragsberettiget. Begge indberettes typisk automatisk, men tjek at beløbene er
          korrekte på din forskudsopgørelse.
        </p>

        <h2>5. Pension</h2>
        <p>
          Indbetalinger til ratepension er fradragsberettigede med op til{" "}
          {kr(NYE.skat.ratepensionMax)} i 2027. Indbetalinger til livrente har ingen loft.
          Aldersopsparing giver ikke fradrag, men udbetalingen er skattefri. Du kan indbetale op til {kr(NYE.skat.aldersopsparingMax)} i 2027.
        </p>
        <p>
          Beregn din pension med vores{" "}
          <Link href="/pension" className="text-blue-600 hover:underline">pensionsberegner</Link>.
        </p>

        <h2>6. Gaver til velgørenhed</h2>

        <p>
          Du kan trække gaver til godkendte velgørende organisationer fra med op til <strong>{kr(NYE.skattefradrag.velgoerenhedMax)}</strong> i
          2027. Gaverne indberettes automatisk af organisationen.
        </p>

        <h2>Sådan tjekker du dine fradrag</h2>
        <ol>
          <li>Log ind på <strong>skat.dk</strong> med MitID</li>
          <li>Gå til din forskudsopgørelse for 2027</li>
          <li>Tjek at alle fradrag er korrekte (renter, kørsel, fagforening)</li>
          <li>Tilføj eventuelle manglende fradrag (befordring, håndværker)</li>
          <li>Gem og få en ny trækprocent</li>
        </ol>

        <h2>De mest glemte fradrag</h2>
        <p>
          Mange danskere går glip af fradrag, de har ret til:
        </p>
        <ul>
          <li><strong>Befordringsfradrag:</strong> Mange glemmer at oplyse kørsel over 24 km</li>
          <li><strong>Dobbelt husførelse:</strong> Har du arbejde langt fra bopæl og en midlertidig bolig?</li>
          <li><strong>Rejsefradrag:</strong> Ved midlertidig arbejdsplads over 24 km fra bopæl</li>
          <li><strong>Underholdsbidrag:</strong> Betaler du ægtefællebidrag?</li>
          <li><strong>Studielånsrenter:</strong> Glemmes ofte af nyuddannede</li>
        </ul>

        <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 my-6 not-prose">
          <p className="font-medium text-blue-800 dark:text-blue-300">Beregn dine fradrag</p>
          <p className="text-blue-700 dark:text-blue-400">
            Start med vores <Link href="/rentefradrag" className="underline font-medium">rentefradrag-beregner</Link> for
            at se din besparelse. Brug også{" "}
            <Link href="/loen-efter-skat" className="underline font-medium">løn efter skat-beregneren</Link> for
            at se det samlede billede, eller{" "}
            <Link href="/pension" className="underline font-medium">pensionsberegneren</Link> for at planlægge din opsparing.
          </p>
        </div>

        <h2>Ofte stillede spørgsmål</h2>
        {faqItems.map((item, index) => (
          <div key={index}>
            <h3>{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </article>

      <NaesteSkridt
        href="/rentefradrag"
        handling="Beregn dit rentefradrag"
        beskrivelse="Se hvor mange renter du kan trække fra på dit lån i 2027, og hvad fradraget er værd."
        sekundaer={{
          href: "/befordringsfradrag",
          handling: "Beregn dit befordringsfradrag",
        }}
      />

      <div className="mt-12 pt-8 border-t">
        <h2 className="text-xl font-bold mb-4">Relaterede artikler</h2>
        <div className="grid gap-4">
          <Link href="/blog/skat-2027-personfradrag-og-graenser" className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <span className="font-medium">Skat 2027: personfradrag og grænser →</span>
          </Link>
          <Link href="/blog/guide-til-laan-og-renter" className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <span className="font-medium">Guide til lån og renter →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
