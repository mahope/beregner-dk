import type { Metadata } from "next";
import Link from "next/link";
import { FAQSchema } from "@/components/StructuredData";
import BlogArticleSchema from "@/components/BlogArticleSchema";
import { formatNumber } from "@/lib/format";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { satserFor } from "@/lib/satser";
import { simulerOpsparing } from "@/lib/opsparing";
import { PENSION_ATP_MD } from "@/lib/pension-eksempler";
import { blogArtikel, blogSynligDato, formatBlogDato } from "@/lib/blog-artikler";

const AAR = 2027;
const SATSER = satserFor(AAR).skat;
const FOLKEPENSION = satserFor(AAR).folkepension;
const fpKr = (n: number) => n.toLocaleString("da-DK");
const OPDATERET = blogSynligDato(blogArtikel("pension-hvor-meget-skal-du-spare-op"));

/** 3.000 kr. a month at 5 % a year, computed by the function behind /opsparing. */
const SPARE_EKSEMPLER = [
  { alder: 25, aar: 40 },
  { alder: 35, aar: 30 },
  { alder: 45, aar: 20 },
].map((e) => ({ ...e, ...simulerOpsparing(0, 3000, 5, e.aar, "maanedlig") }));
const rundet = (n: number) => fpKr(Math.round(n / 10_000) * 10_000);
import { shareImage } from "@/lib/share-image/url";
import { AlertTriangle } from "lucide-react";

/**
 * Loftene for ratepension og aldersopsparing leses fra satsfilen, saa denne
 * guide ikke kan glide fra `/pension`, `/blog/fradrag-2026-komplet-guide` og
 * satsmodulet, naar et aarstal reguleres.
 */
const ratepensionMax = () => `${formatNumber(SATSER.ratepensionMax, "da")} kr`;
const aldersopsparingMax = () =>
  `${formatNumber(SATSER.aldersopsparingMax, "da")} kr`;

export async function generateMetadata(): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const baseUrl = dc.baseUrl;

  return {
    title: { absolute: "Pension 2027: Hvor meget skal du spare op?" },
    description:
      "Hvor meget skal du spare op til pension? Lær om tommelfingerregler, beregn dit behov, og forstå de tre pensionssøjler. Gratis pensionsberegner inkluderet.",
    keywords: [
      "pension opsparing",
      "hvor meget pension",
      "pensionsopsparing",
      "hvor meget skal jeg spare op",
      "pension guide",
      "pension 2027",
      "pensionsplanlægning",
      "folkepension",
      "arbejdsmarkedspension",
      "ratepension",
      "aldersopsparing",
    ],
    openGraph: {
      images: shareImage("Pension 2027: Hvor meget skal du spare op?", "/blog/pension-hvor-meget-skal-du-spare-op"),
      title: "Pension 2027: Hvor meget skal du spare op?",
      description: "Komplet guide til pensionsopsparing i 2027: Tommelfingerregler, beregninger og de tre pensionssøjler.",
      url: `${baseUrl}/blog/pension-hvor-meget-skal-du-spare-op`,
      type: "article",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: {
      canonical: `${baseUrl}/blog/pension-hvor-meget-skal-du-spare-op`,
    },
  };
}

const faqItems = [
  {
    question: "Hvor meget skal jeg spare op til pension?",
    answer: "En tommelfingerregel er at spare 12-17 % af din bruttoløn til pension. Med arbejdsgiverbidrag på 8-12 % og dit eget bidrag på 4-5 % når de fleste dette. Jo tidligere du starter, jo mindre behøver du at spare procentuelt.",
  },
  {
    question: "Hvornår er det for sent at starte pensionsopsparing?",
    answer: "Det er aldrig for sent, men jo senere du starter, jo mere skal du spare. En 50-årig skal spare ca. dobbelt så meget procentuelt som en 25-årig for at nå samme mål. Start i dag - selv små beløb gør en forskel over 15-20 år.",
  },
  {
    question: "Kan jeg leve af folkepension alene?",
    answer: `Folkepensionen er ${fpKr(FOLKEPENSION.iAlt.enlig)} kr/måned før skat for enlige (grundbeløb ${fpKr(FOLKEPENSION.grundbeloeb)} kr + pensionstillæg ${fpKr(FOLKEPENSION.tillaeg.enlig)} kr) og ${fpKr(FOLKEPENSION.iAlt.samlevende)} kr for gifte/samlevende i 2027. Pensionstillægget sættes ned af andre indkomster, fx arbejdsmarkedspension og ATP. De fleste har svært ved at opretholde deres levestandard kun på folkepension, så supplerende opsparing er vigtig.`,
  },
  {
    question: "Hvad er forskellen på ratepension og aldersopsparing?",
    answer: `Ratepension giver fradrag nu og beskattes ved udbetaling. Aldersopsparing giver ingen fradrag, men udbetales skattefrit. Max aldersopsparing er ${aldersopsparingMax()}/år (2027), mens ratepension kan være op til ${ratepensionMax()}/år.`,
  },
  {
    question: "Hvad sker der med min pension hvis jeg dør før pensionsalderen?",
    answer: "Det afhænger af pensionstypen. Mange arbejdsmarkedspensioner har gruppelivsordninger, der udbetaler til efterladte. ATP har efterladteydelse. Privat opsparing går typisk til arvinger. Tjek dine vilkår hos din pensionskasse.",
  },
  {
    question: "Hvor kan jeg se mine samlede pensioner?",
    answer: "På PensionsInfo.dk kan du se alle dine danske pensionsordninger samlet: arbejdsmarkedspension, privat pension, ATP og forventet folkepension. Log ind med MitID for et komplet overblik.",
  },
];

export default function PensionGuidePage() {
  return (
    <div className="max-w-3xl mx-auto">
      <BlogArticleSchema
        slug="pension-hvor-meget-skal-du-spare-op"
        title="Pension 2027: Hvor meget skal du spare op?"
        description="Hvor meget skal du spare op til pension? Lær om tommelfingerregler, beregn dit behov, og forstå de tre pensionssøjler. Gratis pensionsberegner inkluderet."
      />
      <FAQSchema items={faqItems} />

      <nav className="text-sm mb-6">
        <Link href="/blog" className="text-blue-600 dark:text-blue-400 hover:underline">Blog</Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-600 dark:text-gray-400">Pension: Hvor meget skal du spare op?</span>
      </nav>

      <article className="prose prose-lg dark:prose-invert max-w-none">
        <header className="mb-8 not-prose">
          <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">Pension & Opsparing</span>
          <h1 className="text-3xl md:text-4xl font-bold mt-2 mb-4 text-gray-900 dark:text-white">
            Pension 2027: Hvor meget skal du spare op?
          </h1>
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
            <span>
              Opdateret <time dateTime={OPDATERET}>{formatBlogDato(OPDATERET)}</time>
            </span>
            <span>•</span>
            <span>10 min læsetid</span>
          </div>
        </header>

        <p className="lead">
          &quot;Sparer jeg nok op til pension?&quot; Det er et spørgsmål, de fleste danskere stiller sig 
          selv på et tidspunkt. I denne guide giver vi dig konkrete tal, tommelfingerregler og 
          en forståelse af det danske pensionssystem, så du kan planlægge din økonomiske fremtid.
        </p>

        <h2>Den korte version: Hvor meget skal du spare?</h2>
        <p>
          Lad os starte med det vigtigste spørgsmål. De fleste eksperter anbefaler, at du 
          sparer <strong>12-17 % af din bruttoløn</strong> til pension. For de fleste danskere 
          opnås dette automatisk via arbejdsmarkedspension:
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/30 p-6 rounded-lg not-prose my-6">
          <h3 className="font-bold text-lg mb-3 text-gray-900 dark:text-white">Typisk pensionsindbetaling (skøn 2026)</h3>
          <table className="w-full text-sm">
            <tbody className="text-gray-700 dark:text-gray-300">
              <tr className="border-b border-blue-200 dark:border-blue-700">
                <td className="py-2">Arbejdsgivers bidrag</td>
                <td className="text-right">8-12 %</td>
              </tr>
              <tr className="border-b border-blue-200 dark:border-blue-700">
                <td className="py-2">Dit bidrag</td>
                <td className="text-right">4-5 %</td>
              </tr>
              <tr className="font-bold">
                <td className="py-2">Total indbetaling</td>
                <td className="text-right text-blue-700 dark:text-blue-400">12-17 %</td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
            Eksempel: Med 40.000 kr/md i løn og 15 % pension = 6.000 kr/md til pension
          </p>
        </div>

        <p>
          Men &quot;nok&quot; afhænger af din alder, dine ambitioner og hvornår du vil gå på pension. 
          Lad os dykke ned i detaljerne.
        </p>

        <h2>De tre pensionssøjler i Danmark</h2>
        <p>
          Det danske pensionssystem bygger på tre søjler, der tilsammen skal sikre din 
          økonomi som pensionist:
        </p>

        <h3>Søjle 1: Folkepension og ATP</h3>
        <p>
          Alle danske statsborgere med bopæl i Danmark får <strong>folkepension</strong> fra 
          folkepensionsalderen. Alderen følger dit fødselsårgang — 68 år for dem født 1963-1966, 
          69 år for 1967-1970 og 70 år fra 1971 — og du kan se din egen alder i vores{" "}
          <Link href="/pensionsalder">folkepensionsalder-beregner</Link>. Derudover får de fleste <strong>ATP</strong> (Arbejdsmarkedets 
          Tillægspension), som du har indbetalt til gennem dit arbejdsliv.
        </p>

        <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 p-4 rounded-lg not-prose my-6">
          <h4 className="font-bold mb-2 text-gray-900 dark:text-white">Folkepension i 2027 + ATP (skøn 2026)</h4>
          <table className="w-full text-sm">
            <tbody className="text-gray-700 dark:text-gray-300">
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">Grundbeløb</td>
                <td className="text-right">~{fpKr(FOLKEPENSION.grundbeloeb)} kr/md</td>
              </tr>
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">Pensionstillæg (enlig)</td>
                <td className="text-right">~{fpKr(FOLKEPENSION.tillaeg.enlig)} kr/md</td>
              </tr>
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">Pensionstillæg (par)</td>
                <td className="text-right">~{fpKr(FOLKEPENSION.tillaeg.samlevende)} kr/md</td>
              </tr>
              <tr className="border-b border-green-200 dark:border-green-700">
                <td className="py-2">ATP (typisk)</td>
                <td className="text-right">
                  {fpKr(PENSION_ATP_MD.min)}-{fpKr(PENSION_ATP_MD.maks)} kr/md (skøn 2026)
                </td>
              </tr>
              <tr className="font-bold">
                <td className="py-2">I alt (enlig, max)</td>
                <td className="text-right text-green-700 dark:text-green-400">
                  {fpKr(FOLKEPENSION.iAlt.enlig + PENSION_ATP_MD.min)}-{fpKr(FOLKEPENSION.iAlt.enlig + PENSION_ATP_MD.maks)} kr/md
                </td>
              </tr>
            </tbody>
          </table>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500 shrink-0" aria-hidden="true" />
              Pensionstillægget modregnes i anden indkomst (arbejdsmarkedspension, etc.)
            </p>
        </div>

        <h3>Søjle 2: Arbejdsmarkedspension</h3>
        <p>
          De fleste danskere har en <strong>arbejdsmarkedspension</strong> via deres 
          ansættelse. Arbejdsgiver og du indbetaler tilsammen 12-17 % af din løn til 
          en pensionskasse (PFA, Danica, Velliv, etc.).
        </p>
        <p>
          Denne pension er ofte din vigtigste pensionskilde, da beløbene bliver store 
          over et helt arbejdsliv. Med 6.000 kr/md i indbetaling og 4 % afkast har du 
          over 2 millioner kr efter 25 år.
        </p>

        <h3>Søjle 3: Privat opsparing</h3>
        <p>
          Ud over de obligatoriske ordninger kan du selv spare op via:
        </p>
        <ul>
          <li><strong>Ratepension:</strong> Fradrag nu, skat ved udbetaling (max {ratepensionMax()}/år)</li>
          <li><strong>Aldersopsparing:</strong> Ingen fradrag, skattefri udbetaling (max {aldersopsparingMax()}/år)</li>
          <li><strong>Frie midler:</strong> Aktier, obligationer, ejendom (lagerbeskatning)</li>
        </ul>

        <h2>Hvor meget har du brug for som pensionist?</h2>
        <p>
          Det store spørgsmål: Hvad skal du egentlig bruge som pensionist? Tommelfingerreglen er, 
          at de fleste har brug for <strong>60-80 % af deres arbejdsindkomst</strong> som pensionist.
        </p>

        <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800 p-4 rounded-lg not-prose my-6">
          <h3 className="font-bold mb-2 text-gray-900 dark:text-white">Eksempel: Hvad har du brug for? (skøn 2026)</h3>
          <table className="w-full text-sm">
            <tbody className="text-gray-700 dark:text-gray-300">
              <tr className="border-b border-yellow-200 dark:border-yellow-700">
                <td className="py-2">Nuværende løn</td>
                <td className="text-right">45.000 kr/md</td>
              </tr>
              <tr className="border-b border-yellow-200 dark:border-yellow-700">
                <td className="py-2">Netto efter skat (~38 %)</td>
                <td className="text-right">~28.000 kr/md</td>
              </tr>
              <tr className="border-b border-yellow-200 dark:border-yellow-700">
                <td className="py-2">Behov som pensionist (70 %)</td>
                <td className="text-right">~19.500 kr/md</td>
              </tr>
              <tr className="border-b border-yellow-200 dark:border-yellow-700">
                <td className="py-2">Folkepension + ATP</td>
                <td className="text-right">~13.000 kr/md</td>
              </tr>
              <tr className="font-bold">
                <td className="py-2">Behov fra egen opsparing</td>
                <td className="text-right text-yellow-700 dark:text-yellow-400">~6.500 kr/md</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          Med 6.500 kr/md i 20-25 år kræver det en opsparing på ca. 1,5-2 mio. kr 
          (afhængigt af afkast og udbetaling). Brug vores{" "}
          <Link href="/pension">pensionsberegner</Link> til at beregne dit personlige behov.
        </p>

        <h2>Tommelfingerregler for pensionsopsparing</h2>
        <p>
          Her er nogle praktiske tommelfingerregler, du kan bruge til at tjekke om du 
          sparer nok:
        </p>

        <h3>1. Hvor meget skal du spare? (Procent af løn)</h3>
        <div className="not-prose my-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2">Alder du starter</th>
                <th className="text-left py-2">Anbefalet opsparing</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">25 år</td>
                <td>10-12 % af løn</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">30 år</td>
                <td>12-15 % af løn</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">35 år</td>
                <td>15-18 % af løn</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">40 år</td>
                <td>18-22 % af løn</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">50 år</td>
                <td>22-30 % af løn</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Pointen er klar: Jo tidligere du starter, jo mindre behøver du at spare 
          procentuelt. Det skyldes renters rente.
        </p>

        <h3>2. Hvor meget skal du have samlet?</h3>
        <p>
          En populær tommelfingerregel er at have <strong>25 gange dine årlige udgifter</strong> 
          opsparet. Med 20.000 kr/md i behov (240.000 kr/år) svarer det til 6 mio. kr.
        </p>
        <p>
          Dette er baseret på &quot;4%-reglen&quot; - at du kan hæve 4 % af din opsparing årligt 
          uden at løbe tør (over 25-30 år med afkast).
        </p>

        <h3>3. Aktier vs. obligationer efter alder</h3>
        <p>
          En klassisk tommelfingerregel for din investeringssammensætning:
        </p>
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg not-prose mb-4">
          <p className="font-mono text-center text-lg text-gray-800 dark:text-gray-200">
            Aktieandel = 100 - din alder
          </p>
          <p className="text-sm text-center text-gray-600 dark:text-gray-400 mt-2">
            30-årig = 70 % aktier, 30 % obligationer<br />
            50-årig = 50 % aktier, 50 % obligationer
          </p>
        </div>

        <h2>Renters rente - din bedste ven</h2>
        <p>
          Det kraftfulde ved pensionsopsparing er renters rente. Lad os se et eksempel:
        </p>

        <div className="not-prose my-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <th className="text-left py-2 px-2">Scenarie</th>
                <th className="text-right py-2 px-2">Indbetalt</th>
                <th className="text-right py-2 px-2">Samlet værdi</th>
                <th className="text-right py-2 px-2">Afkast</th>
              </tr>
            </thead>
            <tbody>
              {SPARE_EKSEMPLER.map((e) => (
                <tr key={e.alder} className="border-b dark:border-gray-700">
                  <td className="py-2 px-2">
                    Start som {e.alder}-årig, 3.000 kr/md, {e.aar} år
                  </td>
                  <td className="text-right px-2">{fpKr(e.samletIndskud)} kr</td>
                  <td className="text-right px-2 font-bold">~{rundet(e.slutSaldo)} kr</td>
                  <td className="text-right px-2">+{rundet(e.samletRente)} kr</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">*Med 5 % årligt afkast før skat, tilskrevet månedligt</p>
        </div>

        <p>
          Ved at starte 10 år tidligere (25 vs 35) får du næsten det dobbelte - 
          selvom du kun indbetaler 360.000 kr mere. Brug vores{" "}
          <Link href="/opsparing">opsparingsberegner</Link> til at se effekten af 
          renters rente på din egen opsparing.
        </p>

        <h2>Hvornår kan du gå på pension?</h2>
        <p>
          Folkepensionsalderen stiger gradvist:
        </p>

        <div className="not-prose my-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-2">Fødselsår</th>
                <th className="text-left py-2">Folkepensionsalder</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">Før 1963</td>
                <td>65-67 år</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">1963-1966</td>
                <td>68 år</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">1967-1970</td>
                <td>69 år</td>
              </tr>
              <tr className="border-b dark:border-gray-700">
                <td className="py-2">Efter 1970</td>
                <td>70 år, og sandsynligvis højere for de yngste</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          Du kan dog gå på <strong>tidlig pension</strong> (fra din egen opsparing) 
          op til 3 år før folkepensionsalderen, hvis ordningen er oprettet i 2018 eller senere.
          Er den oprettet mellem 1. maj 2007 og 31. december 2017, er det 5 år. Ældre ordninger kan som hovedregel udbetales fra 60 år. Det kræver tilstrækkelig opsparing, 
          da folkepensionen først starter ved den officielle alder.
        </p>

        <p>
          Planlægger du tidlig pension? Brug vores{" "}
          <Link href="/efterloen">efterlønsberegner</Link> for at beregne dit behov.
        </p>

        <h2>Tjek dine pensioner i dag</h2>
        <p>
          Det vigtigste skridt er at få overblik over, hvad du allerede har:
        </p>

        <ol>
          <li>
            <strong>Log ind på <a href="https://www.pensionsinfo.dk" target="_blank" rel="noopener noreferrer">PensionsInfo.dk</a></strong> 
            {" "}med MitID for at se alle dine pensioner samlet
          </li>
          <li>
            <strong>Tjek din forventede folkepension</strong> baseret på din bopælstid i Danmark
          </li>
          <li>
            <strong>Se din ATP-saldo</strong> på <a href="https://www.atp.dk" target="_blank" rel="noopener noreferrer">ATP.dk</a>
          </li>
          <li>
            <strong>Brug vores beregner</strong> til at estimere, om du når dit mål
          </li>
        </ol>

        <h2>5 tips til at forbedre din pension</h2>

        <div className="bg-blue-50 dark:bg-blue-900/30 p-6 rounded-lg not-prose my-6">
          <ol className="space-y-3 text-gray-700 dark:text-gray-300">
            <li>
              <strong>1. Start i dag</strong> - Selv 500 kr/md gør en forskel over 20-30 år
            </li>
            <li>
              <strong>2. Udnyt arbejdsgiverbidrag</strong> - Forhandl højere pensionsbidrag i stedet for løn
            </li>
            <li>
              <strong>3. Max ratepension først</strong> - Få skattefradrag nu (op til {ratepensionMax()}/år)
            </li>
            <li>
              <strong>4. Tilføj aldersopsparing</strong> - {aldersopsparingMax()}/år skattefrit ved udbetaling
            </li>
            <li>
              <strong>5. Tjek omkostninger</strong> - Høje administrationsgebyrer spiser dit afkast
            </li>
          </ol>
        </div>

        <h2>Beregn din pension nu</h2>
        <p>
          Vil du vide præcis, hvor meget du får som pensionist? Brug vores gratis pensionsberegner:
        </p>

        <div className="not-prose my-8 flex flex-col sm:flex-row gap-4">
          <Link 
            href="/pension"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center"
          >
            Beregn din pension →
          </Link>
          <Link 
            href="/opsparing"
            className="inline-block px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-center"
          >
            Opsparingsberegner →
          </Link>
        </div>

        <h2>Ofte stillede spørgsmål</h2>
        
        {faqItems.map((item, index) => (
          <div key={index} className="mb-4">
            <h3 className="text-lg">{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </article>

      <NaesteSkridt
        href="/pension"
        handling="Beregn din pension"
        beskrivelse="Se et estimat af din folkepension ud fra alder og indkomst."
      />

      <div className="mt-12 pt-8 border-t dark:border-gray-700">
        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Relaterede beregnere</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Link 
            href="/pension"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Pensionsberegner →</span>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Beregn din forventede pension</p>
          </Link>
          <Link 
            href="/opsparing"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Opsparingsberegner →</span>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Se effekten af renters rente</p>
          </Link>
          <Link 
            href="/efterloen"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Efterlønsberegner →</span>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Planlæg tidlig tilbagetrækning</p>
          </Link>
          <Link 
            href="/loen-efter-skat"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Løn efter skat →</span>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Se hvad du får udbetalt</p>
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
            href="/blog/guide-feriepenge-hvornaar-og-hvor-meget"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Guide: Feriepenge - Hvornår og Hvor Meget? →</span>
          </Link>
          <Link 
            href="/blog/boligstoette-2026-nye-regler"
            className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <span className="font-medium text-gray-900 dark:text-white">Boligstøtte 2027: Maksima, formue og beregning →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
