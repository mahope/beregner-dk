import type { Metadata } from "next";
import Link from "next/link";
import { FAQSchema } from "@/components/StructuredData";
import BlogArticleSchema from "@/components/BlogArticleSchema";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { shareImage } from "@/lib/share-image/url";
import { EJENDOMSVAERDISKAT } from "@/lib/ejendomsvaerdiskat";
import {
  oprundTil100,
  TINGLYSNING_PANTEBREVBELOB,
  TINGLYSNING_PANTEBREVLAANEDEL,
  TINGLYSNING_PANTEBREVPROCENT,
  TINGLYSNING_SKOEDEBELOB,
  TINGLYSNING_SKOEDEPROCENT,
} from "@/lib/boligsalg";
import { formatNumber } from "@/lib/format";
import { blogArtikel, blogSynligDato, formatBlogDato } from "@/lib/blog-artikler";

const PROGRESSIONSGRAENSE = EJENDOMSVAERDISKAT.progressionsgraense.toLocaleString("da-DK");

const kr = (n: number) => `${formatNumber(Math.round(n), "da")} kr`;
const pct = (brok: number) => `${formatNumber(brok * 100, "da", { maximumFractionDigits: 2 })} %`;
const interval = (lav: number, hoej: number) => `${formatNumber(Math.round(lav), "da")}-${kr(hoej)}`;

const PRIS = 3_000_000;
const UDBETALING = PRIS * 0.05;
const SKOEDE = oprundTil100(TINGLYSNING_SKOEDEPROCENT * PRIS) + TINGLYSNING_SKOEDEBELOB;
const PANT =
  oprundTil100(TINGLYSNING_PANTEBREVPROCENT * PRIS * TINGLYSNING_PANTEBREVLAANEDEL) + TINGLYSNING_PANTEBREVBELOB;
/** The bank loan from 80 to 95 %. The duty covers every mortgage deed, but not all banks require a new one. */
const PANT_BANK = oprundTil100(TINGLYSNING_PANTEBREVPROCENT * PRIS * 0.15) + TINGLYSNING_PANTEBREVBELOB;
/** Estimates from 2026: adviser, change-of-ownership insurance and bank fees, low and high. */
const SKOEN = { advokat: [5_000, 15_000], ejerskifte: [5_000, 15_000], bank: [5_000, 20_000] } as const;
const ekstra = (i: 0 | 1) => SKOEDE + PANT + i * PANT_BANK + SKOEN.advokat[i] + SKOEN.ejerskifte[i] + SKOEN.bank[i];
const OPDATERET = blogSynligDato(blogArtikel("koeb-af-bolig-2026-omkostninger"));
const BESKRIVELSE =
  "Komplet guide til boligkøb i 2027: Tinglysningsafgift, advokat, udbetaling, ejendomsværdiskat og alle skjulte omkostninger. Se det fulde billede.";

export async function generateMetadata(): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const baseUrl = dc.baseUrl;

  return {
    title: { absolute: "Køb af bolig 2027: Alle omkostninger du skal kende" },
    description: BESKRIVELSE,
    keywords: [
      "køb af bolig 2027",
      "boligkøb omkostninger",
      "tinglysningsafgift",
      "udbetaling bolig",
      "ejendomsværdiskat 2027",
      "advokat boligkøb",
      "købers omkostninger",
    ],
    openGraph: {
      images: shareImage("Køb af bolig 2027: Alle omkostninger du skal kende", "/blog/koeb-af-bolig-2026-omkostninger"),
      title: "Køb af bolig 2027: Alle omkostninger du skal kende",
      description: "Alle omkostninger ved boligkøb i 2027, fra udbetaling til tinglysning.",
      url: `${baseUrl}/blog/koeb-af-bolig-2026-omkostninger`,
      type: "article",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: {
      canonical: `${baseUrl}/blog/koeb-af-bolig-2026-omkostninger`,
    },
  };
}

const faqItems = [
  {
    question: "Hvad koster det at købe bolig ud over købsprisen?",
    answer:
      "Efter vores skøn fra 2026 skal du ud over købsprisen typisk betale 2-4 % af boligens pris i omkostninger: tinglysningsafgift (skøde + pant), advokat/rådgiver, bankgebyrer, ejerskifteforsikring og evt. tilstandsrapport.",
  },
  {
    question: "Hvor meget skal man have i udbetaling?",
    answer:
      "Du skal have minimum 5 % af boligens pris i udbetaling. Ved en bolig til 3 mio. kr er det 150.000 kr. Derudover skal du have penge til tinglysning og andre handelsomkostninger.",
  },
  {
    question: "Hvad er ejendomsværdiskatten i 2027?",
    answer:
      `Ejendomsværdiskatten i 2027 er 0,51 % (5,1 promille) af beskatningsgrundlaget op til ${PROGRESSIONSGRAENSE} kr og 1,4 % (14 promille) af grundlaget derover. Beskatningsgrundlaget er vurderingen fratrukket et forsigtighedsfradrag på 20 %.`,
  },
];

export default function BoligkoebGuidePage() {
  return (
    <div className="max-w-3xl mx-auto">
      <BlogArticleSchema
        slug="koeb-af-bolig-2026-omkostninger"
        title="Køb af bolig 2027: Alle omkostninger du skal kende"
        description={BESKRIVELSE}
      />
      <FAQSchema items={faqItems} />

      <nav className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        <Link href="/" className="hover:text-blue-600">Forside</Link>
        <span className="mx-2">/</span>
        <Link href="/blog" className="hover:text-blue-600">Blog</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900 dark:text-white">Køb af bolig 2027</span>
      </nav>

      <article className="prose dark:prose-invert max-w-none">
        <header className="mb-8 not-prose">
          <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Bolig & Økonomi</span>
          <h1 className="text-3xl md:text-4xl font-bold mt-2 text-gray-900 dark:text-white">
            Køb af bolig 2027: Alle omkostninger du skal kende
          </h1>
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-4">
            <span>
              Opdateret <time dateTime={OPDATERET}>{formatBlogDato(OPDATERET)}</time>
            </span>
            <span>•</span>
            <span>9 min læsetid</span>
          </div>
        </header>

        <p className="text-lg">
          At købe bolig handler om mere end bare købsprisen. Der er en lang række omkostninger,
          som mange førstegangskøbere overser. I denne guide gennemgår vi alle udgifter, du
          skal kende, når du køber bolig i 2027.
        </p>

        <h2>Oversigt: Omkostninger ved boligkøb</h2>
        <p>
          Her er en typisk omkostningsoversigt for køb af en bolig til 3.000.000 kr:
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Omkostning</th>
                <th>Beløb (ca.), skøn 2026</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Udbetaling (5 %)</td>
                <td>{kr(UDBETALING)}</td>
              </tr>
              <tr>
                <td>
                  Tinglysning skøde ({pct(TINGLYSNING_SKOEDEPROCENT)} + {kr(TINGLYSNING_SKOEDEBELOB)})
                </td>
                <td>{kr(SKOEDE)}</td>
              </tr>
              <tr>
                <td>
                  Tinglysning pant på realkreditlån ({pct(TINGLYSNING_PANTEBREVPROCENT)} +{" "}
                  {kr(TINGLYSNING_PANTEBREVBELOB)})
                </td>
                <td>{kr(PANT)}</td>
              </tr>
              <tr>
                <td>Tinglysning pant på banklån (15 %), hvis banken kræver et nyt pantebrev</td>
                <td>op til {kr(PANT_BANK)}</td>
              </tr>
              <tr>
                <td>Advokat/køberrådgiver</td>
                <td>{interval(...SKOEN.advokat)}</td>
              </tr>
              <tr>
                <td>Ejerskifteforsikring</td>
                <td>{interval(...SKOEN.ejerskifte)}</td>
              </tr>
              <tr>
                <td>Bankgebyr (kurtage, etablering)</td>
                <td>{interval(...SKOEN.bank)}</td>
              </tr>
              <tr>
                <td><strong>Samlet ekstra omkostning</strong></td>
                <td><strong>{interval(ekstra(0), ekstra(1))}</strong></td>
              </tr>
              <tr>
                <td><strong>Total kontant behov</strong></td>
                <td><strong>{interval(UDBETALING + ekstra(0), UDBETALING + ekstra(1))}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>1. Udbetalingen</h2>
        <p>
          Du skal have minimum <strong>5 % af boligens pris</strong> som udbetaling. Det er
          et krav fra realkreditinstitutterne. Beløbet kan ikke lånes — det skal komme fra
          din opsparing, gaver eller salg af eksisterende bolig.
        </p>
        <p>
          Jo mere du lægger i udbetaling, desto billigere bliver dit banklån (da du låner
          mindre til den høje rente over 80 % belåning).
        </p>

        <h2>2. Tinglysningsafgift</h2>
        <p>
          Tinglysningsafgiften er en statslig afgift, der betales når dit skøde og pantebrev
          registreres:
        </p>
        <ul>
          <li>
            <strong>Skøde:</strong> {pct(TINGLYSNING_SKOEDEPROCENT)} af købsprisen + fast afgift{" "}
            {kr(TINGLYSNING_SKOEDEBELOB)} 
          </li>
          <li>
            <strong>Pantebrev:</strong> {pct(TINGLYSNING_PANTEBREVPROCENT)} af lånebeløbet + fast afgift{" "}
            {kr(TINGLYSNING_PANTEBREVBELOB)} (satsen blev sat ned fra 1,45 % 1. januar 2026)
          </li>
        </ul>
        <p>
          <strong>Tip:</strong> Har du et eksisterende pantebrev, kan du overføre stempel
          fra det gamle til det nye og spare tinglysningsafgift.
        </p>

        <h2>3. Advokat og køberrådgiver</h2>
        <p>
          En advokat eller køberrådgiver sikrer, at handlen forløber korrekt. Prisen er
          efter vores skøn fra 2026 typisk <strong>5.000-15.000 kr</strong> afhængigt af handliens kompleksitet.
          En advokat kan hjælpe med:
        </p>
        <ul>
          <li>Gennemgang af købsaftalen</li>
          <li>Forbehold (finansiering, tilstandsrapport)</li>
          <li>Tinglysning af skøde</li>
          <li>Refusionsopgørelse (fordeling af udgifter)</li>
        </ul>

        <h2>4. Forsikringer</h2>
        <p>
          Ved boligkøb er der to vigtige forsikringer:
        </p>
        <ul>
          <li><strong>Ejerskifteforsikring:</strong> Dækker skjulte fejl og mangler. Prisen
            deles typisk 50/50 med sælger. Skøn fra 2026: ca. 5.000-15.000 kr for købers andel.</li>
          <li><strong>Husforsikring:</strong> Obligatorisk for de fleste lån. Skøn fra 2026: ca. 5.000-15.000 kr/år
            afhængigt af boligtype og størrelse.</li>
        </ul>

        <h2>5. Løbende boligudgifter</h2>
        <p>
          Udover låneydelsen har du flere faste udgifter som boligejer:
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Udgift</th>
                <th>Typisk beløb/år, skøn 2026</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Ejendomsværdiskat</td>
                <td>12.000-35.000 kr</td>
              </tr>
              <tr>
                <td>Grundskyld</td>
                <td>5.000-25.000 kr</td>
              </tr>
              <tr>
                <td>Husforsikring</td>
                <td>5.000-15.000 kr</td>
              </tr>
              <tr>
                <td>Vedligeholdelse (1 % af værdi)</td>
                <td>20.000-40.000 kr</td>
              </tr>
              <tr>
                <td>Varme/el/vand</td>
                <td>15.000-40.000 kr</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Ejendomsværdiskat 2027</h2>
        <p>
          Som boligejer betaler du ejendomsværdiskat. I 2027 er satserne:
        </p>
        <ul>
          <li><strong>0,51 %</strong> (5,1 promille) af beskatningsgrundlaget op til {PROGRESSIONSGRAENSE} kr</li>
          <li><strong>1,4 %</strong> (14 promille) af beskatningsgrundlaget over {PROGRESSIONSGRAENSE} kr</li>
          <li>Beskatningsgrundlaget er vurderingen fratrukket et <strong>forsigtighedsfradrag på 20 %</strong></li>
        </ul>
        <p>
          Beregn din ejendomsværdiskat med vores{" "}
          <Link href="/ejendomsvaerdiskat" className="text-blue-600 hover:underline">
            ejendomsværdiskat-beregner
          </Link>.
        </p>

        <h2>Tjekliste for boligkøbere</h2>
        <ol>
          <li><strong>Spar op:</strong> Minimum 5 % + handelsomkostninger (8-10 % total)</li>
          <li><strong>Få forhåndsgodkendelse:</strong> Bank/realkredit fortæller hvad du kan låne</li>
          <li><strong>Find advokat:</strong> Gerne inden du finder bolig</li>
          <li><strong>Beregn din ydelse:</strong> Brug{" "}
            <Link href="/boliglaan" className="text-blue-600 hover:underline">boliglånsberegneren</Link>
          </li>
          <li><strong>Tjek dit budget:</strong> Kan du betale ydelse + alle faste udgifter?</li>
          <li><strong>Læs tilstandsrapport:</strong> Grundigt! Spørg om alt uklart</li>
          <li><strong>Forhandl pris:</strong> De fleste boliger sælges under udbudspris</li>
          <li><strong>Beregn rentefradrag:</strong> Brug{" "}
            <Link href="/rentefradrag" className="text-blue-600 hover:underline">rentefradrag-beregneren</Link>
          </li>
        </ol>

        <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 my-6 not-prose">
          <p className="font-medium text-blue-800 dark:text-blue-300">Beregn dine boligomkostninger</p>
          <p className="text-blue-700 dark:text-blue-400">
            Brug vores <Link href="/boliglaan" className="underline font-medium">boliglånsberegner</Link> til
            din ydelse, <Link href="/ejendomsvaerdiskat" className="underline font-medium">ejendomsværdiskat-beregner</Link> til
            boligskat, og <Link href="/rentefradrag" className="underline font-medium">rentefradrag-beregner</Link> til
            din skattebesparelse.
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
        href="/boliglaan"
        handling="Beregn alle dine månedlige boligomkostninger"
        beskrivelse="Sæt boligpris, udbetaling, rente og løbetid ind. Beregneren lægger ydelsen sammen med ejendomsskat, forsikring og ejerforening, så du ser hele regningen på ét sted."
        sekundaer={{
          href: "/rentefradrag",
          handling: "Beregn dit rentefradrag",
        }}
      />

      <div className="mt-12 pt-8 border-t">
        <h2 className="text-xl font-bold mb-4">Relaterede artikler</h2>
        <div className="grid gap-4">
          <Link href="/blog/boliglaan-2026-renter-og-afdrag" className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <span className="font-medium">Boliglån 2027: Renter og afdrag →</span>
          </Link>
          <Link href="/blog/guide-til-laan-og-renter" className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <span className="font-medium">Guide til lån og renter →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
