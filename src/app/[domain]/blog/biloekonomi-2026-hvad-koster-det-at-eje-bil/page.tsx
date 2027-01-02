import type { Metadata } from "next";
import Link from "next/link";
import { FAQSchema } from "@/components/StructuredData";
import BlogArticleSchema from "@/components/BlogArticleSchema";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { shareImage } from "@/lib/share-image/url";
import { blogArtikel, blogSynligDato, formatBlogDato } from "@/lib/blog-artikler";

// FDMs bilbudget, 27. januar 2026. Årsbeløb i kroner ved 20.000 km om året.
const budgetter = [
  { pris: 200000, benzin: 70089, el: 62277 },
  { pris: 300000, benzin: 86371, el: 77108 },
  { pris: 400000, benzin: 102965, el: 93225 },
];
const eksempel = budgetter[1];
const OPDATERET = blogSynligDato(blogArtikel("biloekonomi-2026-hvad-koster-det-at-eje-bil"));
const kr = (value: number) => `${Math.round(value).toLocaleString("da-DK")} kr.`;
const forskel = eksempel.benzin - eksempel.el;

export async function generateMetadata(): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const baseUrl = dc.baseUrl;

  return {
    title: { absolute: "Biløkonomi 2027: Hvad koster en bil om måneden?" },
    description:
      "Se, hvad det koster at eje bil i 2027. Sammenlign biløkonomi for el og benzin i tre prisklasser, og læg dit eget budget med værditab og renter.",
    keywords: [
      "biløkonomi",
      "hvad koster det at eje bil",
      "ejeromkostninger bil",
      "elbil eller benzinbil",
      "bilbudget pr. måned",
    ],
    openGraph: {
      images: shareImage("Biløkonomi 2027: Hvad koster en bil om måneden?", "/blog/biloekonomi-2026-hvad-koster-det-at-eje-bil"),
      title: "Biløkonomi 2027: Hvad koster en bil om måneden?",
      description: "Se, hvad det koster at eje bil i 2027. Sammenlign biløkonomi for el og benzin i tre prisklasser, og læg dit eget budget med værditab og renter.",
      url: `${baseUrl}/blog/biloekonomi-2026-hvad-koster-det-at-eje-bil`,
      type: "article",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: {
      canonical: `${baseUrl}/blog/biloekonomi-2026-hvad-koster-det-at-eje-bil`,
    },
  };
}

const faqItems = [
  {
    question: "Hvad koster en ny bil om måneden?",
    answer: `Ved en købspris på ${kr(eksempel.pris)} er den gennemsnitlige månedspris ${kr(eksempel.el / 12)} for el og ${kr(eksempel.benzin / 12)} for benzin i FDMs bilbudget for 2026. Det er den samlede ejeromkostning, inklusive værditab.`,
  },
  {
    question: "Skal jeg lægge afdrag på billånet oven i værditabet?",
    answer: "Nej. I dit kontobudget skal du have plads til hele låneydelsen. Når du sammenligner ejeromkostninger, tæller du værditab, renter og gebyrer. Tager du også afdragene med, tæller du en del af købsprisen to gange.",
  },
  {
    question: "Kan jeg bruge kilometerprisen, hvis jeg kører mindre end i eksemplet?",
    answer: "Kun som pejlemærke. Forsikring og periodiske afgifter falder ikke i takt med kilometertallet. Fordel de faste udgifter på dine egne kilometer, og beregn strøm eller brændstof ud fra dit faktiske forbrug.",
  },
];

export default function BiloekonomiPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <BlogArticleSchema
        slug="biloekonomi-2026-hvad-koster-det-at-eje-bil"
        title="Biløkonomi 2027: Hvad koster en bil om måneden?"
        description="Se, hvad det koster at eje bil i 2027. Sammenlign biløkonomi for el og benzin i tre prisklasser, og læg dit eget budget med værditab og renter."
      />
      <FAQSchema items={faqItems} />

      {/* Breadcrumb */}
      <nav className="text-sm mb-6">
        <Link href="/blog" className="text-blue-600 hover:underline">Blog</Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-600">Biløkonomi 2027</span>
      </nav>

      {/* Article header */}
      <article className="prose prose-lg max-w-none">
        <header className="mb-8 not-prose">
          <span className="text-sm text-blue-600 font-medium">Transport & Økonomi</span>
          <h1 className="text-3xl md:text-4xl font-bold mt-2 mb-4">
            Biløkonomi 2027: Hvad koster en bil om måneden?
          </h1>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            Opdateret <time dateTime={OPDATERET}>{formatBlogDato(OPDATERET)}</time>
          </div>
        </header>

        <p className="lead">
          En ny elbil til {kr(eksempel.pris)} koster i gennemsnit <strong>{kr(eksempel.el / 12)} om måneden</strong>{" "}
          at eje og køre i. For en benzinbil til samme pris er tallet <strong>{kr(eksempel.benzin / 12)}</strong>{" "}
          Det viser FDMs bilbudget for 2026, som er det nyeste, vi har. Vi skifter tallene, når FDM
          udgiver budgettet for 2027. En del af udgiften mærker du først, når du sælger bilen.
        </p>

        <h2>Hvad koster el og benzin ved samme købspris?</h2>
        <p>
          FDM regner med fem års ejerskab og i alt 100.000 km. Tabellen viser FDMs tal for 2026: det,
          du i gennemsnit skal sætte af pr. måned, hvis du kører 20.000 km om året.
        </p>
        <table className="text-sm tabular-nums">
          <caption className="text-left">Samlede omkostninger pr. måned for nye biler i 2026</caption>
          <thead>
            <tr>
              <th scope="col">Købspris</th>
              <th scope="col">Benzin</th>
              <th scope="col">El</th>
            </tr>
          </thead>
          <tbody>
            {budgetter.map(({ pris, benzin, el }) => (
              <tr key={pris}>
                <th scope="row">{kr(pris)}</th>
                <td>{kr(benzin / 12)}</td>
                <td>{kr(el / 12)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm">
          Kilde: <a href="https://fdm.dk/nyheder/nyt-om-trafik-og-biler/hvad-koster-det-at-holde-bil-i-2026-faa-svaret-her">FDMs bilbudget for 2026</a>,
          udgivet 27. januar og hentet 20. december 2026. Vi har delt årsbeløbene med 12 og afrundet til hele kroner.
        </p>

        <h2>Hvor meget må det koste ekstra at lade?</h2>
        <p>
          I den midterste prisklasse koster benzinbilen {kr(eksempel.benzin)} om året og elbilen{" "}
          {kr(eksempel.el)} Forskellen er <strong>{kr(forskel)} om året</strong>.
          Hvis du mest lader ved offentlige standere, kan din strømregning være højere end i FDMs budget.
        </p>
        <p>
          Du kan bruge forskellen til at vurdere et tilbud. Hvis alle andre poster er som hos FDM,
          skal dine ekstra ladeudgifter op på {kr(forskel / 12)} om måneden, før bilerne koster
          det samme. Sammenlign kun merudgiften med det beløb. FDM har allerede regnet strøm med.
          Brug <Link href="/elbil">beregneren for el og benzin</Link> med din egen strømpris og bilens forbrug.
        </p>

        <h2>Hvad skal der stå på budgetkontoen?</h2>
        <p>
          Find lånetilbuddet, forsikringspræmien og bilens periodiske afgift frem.
          Læg månedens låneydelse sammen med din udgift til parkering og energi.
          Fordel årsregningerne over året, og sæt penge af til service, dæk og reparationer.
          Brug <Link href="/bil">bilberegneren</Link> til at samle posterne og{" "}
          <Link href="/budget">budgetberegneren</Link> til at se, hvad du har tilbage.
        </p>
        <p>
          Sammenligner du i stedet to biler, skal du skille afdragene fra renter og gebyrer.
          Afdraget nedbringer din gæld. Bilens værditab finder du ved at trække den forventede
          salgspris fra købsprisen og fordele forskellen over de måneder, du vil beholde bilen.
          Du kan finde renter og afdrag hver for sig i <Link href="/billaan">billånsberegneren</Link>.
        </p>

        <h2>Hvad hvis du allerede har en bil?</h2>
        <p>
          Tag udgangspunkt i det, du kan sælge bilen for i dag. Træk det beløb fra, du regner
          med at få for den ved udgangen af perioden. Så får du det fremtidige værditab.
          Det værditab, du allerede har haft, kan du ikke spare ved at skifte bil nu.
        </p>
        <p>
          Skal du vælge mellem at beholde bilen og at lease, så sammenlign over samme periode
          og med samme antal kilometer. Fordel førstegangsydelsen over hele aftalen, og tjek,
          om service og dæk indgår. Brug <Link href="/leasing">leasingberegneren</Link> til at
          sammenligne med et konkret tilbud.
        </p>

        <h2>Ofte stillede spørgsmål</h2>
        {faqItems.map((item, index) => (
          <div key={index} className="mb-4">
            <h3 className="text-lg">{item.question}</h3>
            <p>{item.answer}</p>
          </div>
        ))}
      </article>

      {/* Related links */}
      <NaesteSkridt
        href="/bil"
        handling="Beregn din biløkonomi"
        beskrivelse="Sæt benzinpris, årligt kilometertal og forsikring ind, og se hvad bilen koster dig om året."
      />

      <div className="mt-12 pt-8 border-t">
        <h2 className="text-xl font-bold mb-4">Relaterede artikler</h2>
        <div className="grid gap-4">
          <Link
            href="/blog/spar-penge-paa-braendstof"
            className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <span className="font-medium">Spar penge på brændstof →</span>
          </Link>
          <Link
            href="/blog/elpriser-2026-beregn-dit-forbrug"
            className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <span className="font-medium">Elpriser 2027: Beregn dit forbrug →</span>
          </Link>
          <Link
            href="/blog/boliglaan-2026-renter-og-afdrag"
            className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <span className="font-medium">Boliglån 2027: Renter og afdrag →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}