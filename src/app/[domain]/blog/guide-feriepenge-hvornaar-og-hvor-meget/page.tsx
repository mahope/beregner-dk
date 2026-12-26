import type { Metadata } from "next";
import Link from "next/link";
import { FAQSchema } from "@/components/StructuredData";
import BlogArticleSchema from "@/components/BlogArticleSchema";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { shareImage } from "@/lib/share-image/url";
import { formatNumber } from "@/lib/format";
import { Calendar, Sun, Lightbulb } from "lucide-react";
import { SatsAarNote } from "@/components/SatsAarNote";
import { AffiliateBox } from "@/components/AffiliateBox";
import { adtractionLink } from "@/lib/adtraction";

/** The rules in this guide, read on borger.dk and in the holiday act (LBK 152 of 20/02/2024) on 2026-12-22. */
const BORGER_FERIE = "https://www.borger.dk/arbejde-dagpenge-ferie/Oversigt-ferie";
const KILDER = {
  bestil: "https://www.borger.dk/feriepenge",
  loenmodtager: `${BORGER_FERIE}/loenmodtager-og-ferie`,
  ikkeHoldt: `${BORGER_FERIE}/loenmodtager-og-ferie/Ferie-du-ikke-har-holdt`,
  jobskifte: `${BORGER_FERIE}/jobskifte-og-ferie`,
  sygdom: `${BORGER_FERIE}/sygdom-og-ferie`,
  barsel: `${BORGER_FERIE}/barsel--adoption-og-ferie`,
  feriekonto: `${BORGER_FERIE}/loenmodtager-og-ferie/Feriekonto-kontakt`,
  ferieloven: "https://www.retsinformation.dk/eli/lta/2024/152",
};
/** FerieKonto pays out this much or less (after tax) by itself once the holiday period is over. */
const AUTOMATISK_GRAENSE = `${formatNumber(3000, "da")} kr.`;

export async function generateMetadata(): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const baseUrl = dc.baseUrl;

  return {
    title: { absolute: "Feriepenge: hvornår udbetales de, og hvor meget får du?" },
    description:
      "Hvornår får du feriepenge udbetalt, og hvor meget? Ferieår, FerieKonto, jobskifte og fratræden med regneeksempel.",
    keywords: [
      "feriepenge",
      "hvornår får man feriepenge",
      "hvor meget feriepenge",
      "feriepenge udbetaling",
      "ferieår",
      "samtidighedsferie",
      "12,5 procent feriepenge",
      "feriepenge beregning",
      "ferieloven",
      "feriefridage",
    ],
    openGraph: {
      images: shareImage("Feriepenge: hvornår udbetales de, og hvor meget får du?", "/blog/guide-feriepenge-hvornaar-og-hvor-meget"),
      title: "Feriepenge: hvornår udbetales de, og hvor meget får du?",
      description: "Alt du skal vide om feriepenge i 2026: beregning, udbetaling og dine rettigheder.",
      url: `${baseUrl}/blog/guide-feriepenge-hvornaar-og-hvor-meget`,
      type: "article",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: {
      canonical: `${baseUrl}/blog/guide-feriepenge-hvornaar-og-hvor-meget`,
    },
  };
}

const faqItems = [
  {
    question: "Hvornår får jeg mine feriepenge udbetalt?",
    answer: "Du får feriepenge udbetalt, når du holder ferie, og du skal selv bestille dem på borger.dk. FerieKonto udbetaler tidligst en måned før din første feriedag. Er du stoppet i jobbet uden at holde ferien, kan du i mange tilfælde få pengene fra midten af januar, efter at ferieperioden er slut den 31. december.",
  },
  {
    question: "Hvor meget får jeg i feriepenge?",
    answer: "Feriepenge udgør 12,5% af din ferieberettigede løn. Ved 40.000 kr/måned i bruttoløn får du ca. 60.000 kr i årlige feriepenge før skat, svarende til ca. 34.200 kr netto for 25 feriedage ved 38 % skat.",
  },
  {
    question: "Hvad er forskellen på ferie med løn og feriepenge?",
    answer: "Funktionærer og mange overenskomstansatte får typisk 'ferie med løn' - du får din normale løn under ferie plus et ferietillæg på 1%. Timelønnede og andre får 'feriepenge' - 12,5% af lønnen opsparet separat.",
  },
  {
    question: "Kan jeg få udbetalt feriepenge uden at holde ferie?",
    answer: "Ja, i visse situationer. Den 5. ferieuge kan udbetales fra 1. september, hvis du og din arbejdsgiver aftaler det skriftligt, og efter 31. december uden aftale. Feriepenge fra et job, du er stoppet i, kan du bestille fra midten af januar til 30. september. Har du fået offentlige ydelser i perioden, kan det begrænse udbetalingen.",
  },
  {
    question: "Hvor mange feriedage har jeg ret til?",
    answer: "Alle lønmodtagere har ret til 5 ugers ferie (25 dage) om året. Du optjener 2,08 feriedag per måned. Ved deltid har du samme antal dage, men feriepengene er lavere.",
  },
  {
    question: "Hvad sker der med mine feriepenge hvis jeg skifter job?",
    answer: "Du tager den optjente ferie med dig. Når du holder ferie i det nye job, bestiller du feriepengene fra det gamle job på borger.dk og aftaler ferie uden løn med din nye arbejdsgiver.",
  },
];

export default function FeriepengeGuidePage() {
  return (
    <div className="max-w-3xl mx-auto">
      <BlogArticleSchema
        slug="guide-feriepenge-hvornaar-og-hvor-meget"
        title="Feriepenge: hvornår udbetales de, og hvor meget får du?"
        description="Hvornår får du feriepenge udbetalt, og hvor meget? Ferieår, FerieKonto, jobskifte og fratræden med regneeksempel."
      />
      <FAQSchema items={faqItems} />

      <nav className="text-sm mb-6">
        <Link href="/blog" className="text-blue-600 dark:text-blue-400 hover:underline">Blog</Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-600 dark:text-gray-400">Feriepenge guide</span>
      </nav>

      <article className="prose prose-lg dark:prose-invert max-w-none">
        <header className="mb-8 not-prose">
          <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Løn & Ferie</span>
          <h1 className="text-3xl md:text-4xl font-bold mt-2 mb-4 text-gray-900 dark:text-white">
            Feriepenge: hvornår udbetales de, og hvor meget får du?
          </h1>
          <SatsAarNote />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400">
            <span>13. februar 2026</span>
            <span>•</span>
            <time dateTime="2026-12-22">Opdateret 22. december 2026</time>
            <span>•</span>
            <span>8 min læsetid</span>
          </div>
        </header>

        <p className="lead">
          Du får feriepenge udbetalt, når du holder ferie, og beløbet er 12,5 % af din løn før skat.
          Du skal selv bestille pengene på borger.dk, og FerieKonto udbetaler dem tidligst en måned
          før din første feriedag. Har du ferie til gode, når ferieperioden slutter 31. december,
          gælder der særlige frister. Dem finder du i tabellen herunder.
        </p>

        <h2>Hvornår kan du få pengene?</h2>
        <div className="not-prose my-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2 pr-3">Din situation</th>
                <th className="text-left py-2 pr-3">Hvornår</th>
                <th className="text-left py-2">Det gør du</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-700 align-top">
                <td className="py-2 pr-3 font-medium">Du skal holde ferie</td>
                <td className="py-2 pr-3">Tidligst en måned før første feriedag</td>
                <td className="py-2">Bestil på borger.dk</td>
              </tr>
              <tr className="border-b dark:border-gray-700 align-top">
                <td className="py-2 pr-3 font-medium">5. ferieuge, før årsskiftet</td>
                <td className="py-2 pr-3">1. september til 31. december</td>
                <td className="py-2">Lav først en skriftlig aftale med din arbejdsgiver</td>
              </tr>
              <tr className="border-b dark:border-gray-700 align-top">
                <td className="py-2 pr-3 font-medium">5. ferieuge, efter årsskiftet</td>
                <td className="py-2 pr-3">Efter 31. december</td>
                <td className="py-2">
                  Bestil selv, uden aftale. Var du på fuld tid samme sted i hele ferieperioden,
                  kommer pengene automatisk senest 31. marts
                </td>
              </tr>
              <tr className="border-b dark:border-gray-700 align-top">
                <td className="py-2 pr-3 font-medium">Ferie fra et job, du er stoppet i</td>
                <td className="py-2 pr-3">Midten af januar til 30. september</td>
                <td className="py-2">Bestil på borger.dk, hvis du stoppede senest 31. december</td>
              </tr>
            </tbody>
          </table>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Kilde: <a href={KILDER.ikkeHoldt} className="underline" target="_blank" rel="noopener noreferrer">borger.dk om ferie, du ikke har holdt</a>,{" "}
            <a href={KILDER.jobskifte} className="underline" target="_blank" rel="noopener noreferrer">jobskifte og ferie</a> og{" "}
            <a href={KILDER.feriekonto} className="underline" target="_blank" rel="noopener noreferrer">FerieKonto</a>, læst
            22. december 2026. Har du ferie med løn, er det din arbejdsgiver, der udbetaler den 5. ferieuge.
          </p>
        </div>
        <p>
          <strong>Eksempel:</strong> Du stoppede i et job i marts 2026 og holdt ikke al den ferie, du
          havde optjent siden 1. september 2025. Ferieperioden slutter 31. december 2026, og du kan
          bestille pengene fra midten af januar 2027 til 30. september 2027.
        </p>

        <h2>Sådan fungerer feriepenge i Danmark</h2>
        <p>
          Siden september 2020 har Danmark haft <strong>samtidighedsferie</strong>. 
          Det betyder, at du optjener og kan afholde ferie i samme periode - ferieåret, 
          der løber fra 1. september til 31. august året efter.
        </p>
        <p>
          For hver måned du arbejder, optjener du 2,08 feriedag. Over 12 måneder giver det 
          25 feriedage - svarende til 5 ugers ferie.
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/30 p-6 rounded-lg not-prose my-6">
          <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-white">Ferieåret 2026/2027</h3>
          <ul className="space-y-1 text-gray-700 dark:text-gray-300">
            <li className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-500 shrink-0" aria-hidden="true" />
              <span><strong>Optjeningsperiode:</strong> 1. sept. 2026 til 31. aug. 2027</span>
            </li>
            <li className="flex items-center gap-2">
              <Sun className="h-5 w-5 text-yellow-500 shrink-0" aria-hidden="true" />
              <strong>Ferieafholdelse:</strong> 1. sept. 2026 til 31. dec. 2027
            </li>
          </ul>
        </div>

        <h2>Hvor meget får du i feriepenge?</h2>
        <p>
          Feriepenge beregnes som <strong>12,5% af din ferieberettigede løn</strong>. 
          Det er løn før AM-bidrag og skat, også faste tillæg, overarbejde, værdien af fri bil og
          telefon og dit eget pensionsbidrag. Diæter og løn under ferie tæller ikke med.
        </p>

        <h3>Eksempel: Beregning af feriepenge</h3>
        <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 p-4 rounded-lg not-prose my-6 overflow-x-auto">
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">Månedlig bruttoløn</td>
                <td className="text-right">40.000 kr</td>
              </tr>
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">Årlig bruttoløn</td>
                <td className="text-right">480.000 kr</td>
              </tr>
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">Feriepenge (12,5%)</td>
                <td className="text-right">60.000 kr</td>
              </tr>
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">- AM-bidrag (8%)</td>
                <td className="text-right">4.800 kr</td>
              </tr>
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">- Skat (~38%)</td>
                <td className="text-right">20.976 kr</td>
              </tr>
              <tr className="font-bold">
                <td className="py-2">Netto feriepenge (25 dage)</td>
                <td className="text-right text-green-700 dark:text-green-400">34.224 kr</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
            Per feriedag: ca. 1.369 kr netto
          </p>
        </div>

        <p>
          Vil du beregne dine egne feriepenge? Brug vores{" "}
          <Link href="/feriepenge">feriepenge-beregner</Link> - den tager højde for 
          AM-bidrag og estimeret skat.
        </p>

        <h2>Ferie med løn vs. feriepenge</h2>
        <p>
          Der er to måder at få betaling under ferie på i Danmark:
        </p>

        <h3>1. Ferie med løn (+ ferietillæg)</h3>
        <p>
          Funktionærer og mange overenskomstansatte får deres normale løn under ferie, 
          plus et <strong>ferietillæg på 1%</strong> af årslønnen. Ferietillægget udbetales enten,
          når ferien begynder, eller i to dele: med majlønnen for september til maj og med
          augustlønnen for resten af ferieåret.
        </p>
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg not-prose mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            <strong>Eksempel:</strong> 40.000 kr/måned × 12 × 1% = 4.800 kr i ferietillæg
          </p>
        </div>

        <h3>2. Feriepenge (12,5%)</h3>
        <p>
          Timelønnede, løsarbejdere og nogle ansatte får i stedet feriepenge - 12,5% af 
          lønnen, som indbetales til FerieKonto eller udbetales direkte af arbejdsgiver.
        </p>

        <h2>Sådan får du feriepengene udbetalt</h2>
        <p>
          Det afhænger af, om du har ferie med løn eller feriepenge, og om du stadig er i jobbet:
        </p>

        <h3>Når du er i job</h3>
        <ul>
          <li><strong>Ferie med løn:</strong> Du får din normale løn under ferien</li>
          <li><strong>FerieKonto:</strong> Du bestiller pengene på borger.dk og får dem tidligst en måned før første feriedag</li>
          <li><strong>Arbejdsgiver eller feriekasse:</strong> De kan være længere om at udbetale end FerieKonto. Du kan se på borger.dk, hvem der udbetaler dine</li>
          <li>
            <strong>Nye feriepenge:</strong> Slutter din lønperiode senest den 15., kan du se dem omkring
            den 5. i næste måned. Slutter den senere, er det omkring den 20.
          </li>
        </ul>

        <h3>Når du skifter eller stopper job</h3>
        <p>
          Du får ikke automatisk alle pengene med det samme. Ferien følger dig, og du har to muligheder:
        </p>
        <ul>
          <li>
            <strong>Hold ferien i det nye job:</strong> Bestil feriepengene fra det gamle job på
            borger.dk, og aftal ferie uden løn med din nye arbejdsgiver
          </li>
          <li>
            <strong>Få den udbetalt uden at holde ferie:</strong> Vent, til ferieperioden er slut
            31. december, og bestil pengene fra midten af januar til 30. september
          </li>
        </ul>
        <p>
          Har du fået dagpenge eller andre offentlige ydelser i ferieperioden, kan det påvirke, om
          du kan få pengene uden at holde ferie. Se, hvad du kan få som ledig, i{" "}
          <Link href="/dagpenge">dagpengeberegneren</Link>.
        </p>

        <div className="not-prose my-6">
          <AffiliateBox
            placement="akasse"
            title="Er du medlem af en a-kasse?"
            subtitle="Dagpenge kræver som hovedregel mindst 1 års medlemskab, så du skal være medlem, før du mister jobbet."
            links={[
              { name: "Ase A-kasse", description: "A-kasse for alle, uanset job, med online tilmelding", url: adtractionLink("1666137874", "https://www.ase.dk"), cta: "Se priser og bliv medlem", highlight: true },
              { name: "Min A-kasse", description: "Tværfaglig a-kasse med fokus på god service", url: adtractionLink("1667704482", "https://min-a-kasse.dk"), cta: "Bliv medlem" },
            ]}
          />
        </div>

        <h3>Uhævede feriepenge</h3>
        <p>
          Har du højst {AUTOMATISK_GRAENSE} tilbage efter skat, når ferieperioden slutter 31. december,
          udbetaler FerieKonto pengene automatisk, hvis du har ret til dem. Er beløbet større, skal
          du selv bestille dem. Penge, der hverken kan udbetales eller er overført, går til
          Arbejdsmarkedets Feriefond, så lad dem ikke stå.
        </p>

        <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg not-prose my-6">
          <p className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500 shrink-0" aria-hidden="true" />
            Husk den 5. ferieuge
          </p>
          <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
            Du kan få den 5. ferieuge udbetalt eller overført til næste ferieperiode. En overførsel
            skal du aftale skriftligt med din arbejdsgiver senest 31. december.
          </p>
        </div>

        <h2>Vigtige datoer i ferieåret</h2>
        <p>
          Vil du vide hvor mange dage der er tilbage til en af dem, kan du tælle det med{" "}
          <Link href="/dato" className="font-medium text-blue-600 dark:text-blue-400 hover:underline">
            datoberegneren
          </Link>
          .
        </p>
        <div className="not-prose my-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2">Dato</th>
                <th className="text-left py-2">Hvad sker der?</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2 font-medium">1. september</td>
                <td>Nyt ferieår starter - nye feriedage klar til brug</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2 font-medium">Maj og august</td>
                <td>Ferietillæg (1%) udbetales, hvis det ikke følger ferien</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2 font-medium">31. august</td>
                <td>Ferieåret slutter, og du optjener ikke mere til den ferieperiode</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2 font-medium">31. december</td>
                <td>Sidste dag at holde eller overføre ferie fra forrige ferieår</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2 font-medium">30. september</td>
                <td>Sidste dag at bestille feriepenge på borger.dk fra et job, du er stoppet i</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Særlige situationer</h2>

        <h3>Barsel og feriepenge</h3>
        <p>
          Under barsel med løn optjener du ferie som normalt. Får du kun barselsdagpenge,
          optjener du <em>ikke</em> ferie med løn eller feriepenge, men du kan have ret til
          feriedagpenge eller ferieydelse bagefter. Brug vores{" "}
          <Link href="/barselsdagpenge">barselsdagpenge-beregner</Link> for at se 
          hvad du får under barsel.
        </p>

        <h3>Sygdom og ferie</h3>
        <p>
          Bliver du syg før ferien, kan du udskyde ferien. Bliver du syg under ferien, 
          har du ret til erstatningsferie efter 5 sygedage, hvis du har været ansat hele ferieåret.
          Du skal melde dig syg med det samme og selv betale for en lægeerklæring.
        </p>

        <h3>Deltid og feriepenge</h3>
        <p>
          Du har ret til samme antal feriedage (25) som fuldtidsansatte. Men dine feriepenge 
          er lavere, da de beregnes af din faktiske løn.
        </p>
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg not-prose mb-4">
          <p className="text-sm text-gray-600 dark:text-gray-300">
            <strong>Eksempel deltid (20 timer/uge):</strong> 20.000 kr/måned × 12 × 12,5% = 
            30.000 kr i årlige feriepenge (før skat)
          </p>
        </div>

        <h3>Nyt job midt i ferieåret</h3>
        <p>
          Starter du nyt job f.eks. 1. marts, har du kun optjent ferie for de måneder du 
          har arbejdet. Fra 1. marts til 31. august = 6 måneder = 12,5 feriedage.
        </p>

        <h2>Feriefridage vs. feriedage</h2>
        <p>
          Mange forveksler de to - men de er forskellige:
        </p>
        <ul>
          <li>
            <strong>Feriedage (25):</strong> Lovpligtige, finansieret af 12,5% feriepenge
          </li>
          <li>
            <strong>Feriefridage (typisk 5):</strong> Aftalebaserede fridage (overenskomst eller kontrakt), 
            ofte med fuld løn
          </li>
        </ul>
        <p>
          Feriefridage er <em>ikke</em> omfattet af ferieloven - de er et personalegode. 
          Tjek din kontrakt eller overenskomst.
        </p>

        <h2>Sådan får du mest ud af dine feriepenge</h2>
        <ol>
          <li>
            <strong>Planlæg ferien tidligt:</strong> Book ferien i god tid, så du når at 
            bruge alle dage inden 31. december.
          </li>
          <li>
            <strong>Tjek FerieKonto:</strong> Log ind på{" "}
            <a href={KILDER.bestil}
               target="_blank" 
               rel="noopener noreferrer">
              borger.dk
            </a> for at se dine feriepenge.
          </li>
          <li>
            <strong>Husk den 5. ferieuge:</strong> Får du ikke brugt alle dage, kan du få
            den udbetalt eller overført.
          </li>
          <li>
            <strong>Kombiner med helligdage:</strong> Hold ferie omkring påske, pinse eller 
            jul for at få flere sammenhængende fridage.
          </li>
        </ol>

        <h2>Beregn dine feriepenge</h2>
        <p>
          Vil du vide præcis hvor meget du får? Brug vores gratis beregner:
        </p>

        <div className="not-prose my-8 flex flex-col sm:flex-row gap-4">
          <Link 
            href="/feriepenge"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center"
          >
            Beregn feriepenge →
          </Link>
          <Link 
            href="/loen-efter-skat"
            className="inline-block px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-center"
          >
            Løn efter skat →
          </Link>
        </div>

        <h2>Kilder</h2>
        <p>Reglerne er læst 22. december 2026:</p>
        <ul>
          <li><a href={KILDER.loenmodtager} target="_blank" rel="noopener noreferrer">Lønmodtager og ferie, borger.dk</a> (12,5 %, 2,08 dage, ferietillæg)</li>
          <li><a href={KILDER.ikkeHoldt} target="_blank" rel="noopener noreferrer">Ferie, du ikke har holdt, borger.dk</a> (5. ferieuge og små beløb)</li>
          <li><a href={KILDER.jobskifte} target="_blank" rel="noopener noreferrer">Jobskifte og ferie, borger.dk</a></li>
          <li><a href={KILDER.sygdom} target="_blank" rel="noopener noreferrer">Sygdom og ferie, borger.dk</a></li>
          <li><a href={KILDER.barsel} target="_blank" rel="noopener noreferrer">Barsel, adoption og ferie, borger.dk</a></li>
          <li><a href={KILDER.ferieloven} target="_blank" rel="noopener noreferrer">Ferieloven, retsinformation.dk</a> (§ 34 om Arbejdsmarkedets Feriefond)</li>
        </ul>

        <h2>Ofte stillede spørgsmål</h2>
        {faqItems.map((item, index) => (
          <div key={index} className="mb-4">
            <h3 className="text-lg">{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </article>

      <NaesteSkridt
        href="/dato"
        handling="Tæl dagene til din ferie"
        beskrivelse="Find datoen for din ferie, og se hvor mange dage der er til den."
        sekundaer={{
          href: "/feriepenge",
          handling: "Beregn hvor meget du får i feriepenge",
        }}
      />

      <div className="mt-12 pt-8 border-t dark:border-gray-700">
        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Relaterede beregnere</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Link 
            href="/feriepenge"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Feriepenge-beregner →</span>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Beregn dine feriepenge før og efter skat</p>
          </Link>
          <Link 
            href="/loen-efter-skat"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Løn efter skat →</span>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Se hvad du får udbetalt af din løn</p>
          </Link>
          <Link 
            href="/dagpenge"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Dagpenge-beregner →</span>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Beregn dagpenge ved ledighed</p>
          </Link>
          <Link 
            href="/barselsdagpenge"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Barselsdagpenge →</span>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Se hvad du får under barsel</p>
          </Link>
        </div>
      </div>

      <div className="mt-8 pt-8 border-t dark:border-gray-700">
        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Relaterede artikler</h2>
        <div className="grid gap-4">
          <Link 
            href="/blog/saadan-beregner-du-din-reelle-timeloen"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Sådan beregner du din reelle timeløn →</span>
          </Link>
          <Link 
            href="/blog/saadan-finder-du-din-timepris-som-freelancer"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Sådan finder du din timepris som freelancer →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
