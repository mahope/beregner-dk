import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BlogArticleSchema from "@/components/BlogArticleSchema";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { blogArtikel, formatBlogDato } from "@/lib/blog-artikler";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { shareImage } from "@/lib/share-image/url";
import photo from "./faste-udgifter.webp";

const title = "5 måder at skære ned på husstandens faste udgifter i 2026";
const description = "Se, hvordan du kan spare på internet, mobil, el, forsikringer og abonnementer i 2026.";
const artikel = blogArtikel("skaer-ned-paa-faste-udgifter-2026");
const alt = "En person gennemgår regninger med en rød lommeregner";

export async function generateMetadata(): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const url = `${dc.baseUrl}/blog/${artikel.slug}`;

  return {
    title: { absolute: title },
    description,
    openGraph: {
      images: shareImage(title, "/blog/skaer-ned-paa-faste-udgifter-2026"),
      title,
      description,
      url,
      type: "article",
      publishedTime: artikel.publiceret,
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: { canonical: url },
  };
}

export default function FasteUdgifterPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <BlogArticleSchema
        slug="skaer-ned-paa-faste-udgifter-2026"
        title={title}
        description={description}
      />

      <nav className="text-sm mb-6">
        <Link href="/blog" className="text-blue-600 hover:underline">Blog</Link>
        <span className="mx-2 text-gray-400">/</span>
        <span>Faste udgifter</span>
        <Link href="/budget" className="float-right text-blue-600 hover:underline">Budgetberegner</Link>
      </nav>

      <article className="prose prose-lg max-w-none">
        <header className="mb-8 not-prose">
          <strong className="text-sm">Annonce. Artiklen indeholder et annoncelink.</strong>
          <h1 className="text-3xl md:text-4xl font-bold mt-2 mb-4">{title}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <time dateTime={artikel.publiceret}>{formatBlogDato(artikel.publiceret)}</time>
            <span>{artikel.laesetidMinutter} min læsetid</span>
          </div>
          <Image src={photo} alt={alt} sizes="(max-width: 768px) 100vw, 768px" className="mt-6 rounded-lg" />
        </header>

        <p className="lead">
          De faste udgifter er dem, der trækker penge fra kontoen, uanset om man tænker over det
          eller ej. Internet, mobil, el, forsikringer og abonnementer bliver sjældent tjekket,
          når først de er sat op. Men priserne ændrer sig, og mange husstande betaler mere end
          nødvendigt, fordi ingen har kigget på regningerne i et par år.
        </p>

        <p>
          Her er fem steder, hvor det er værd at kigge.
        </p>

        <h2>1. Internet: sammenlign prisen for hele året</h2>

        <p>
          Bredbånd bliver ofte solgt med en lav kampagnepris i de første måneder. Bagefter går
          abonnementet over til normalpris, som kan være 100 kr. eller mere højere om måneden.
          Regn derfor ud, hvad du betaler for hele det første år, inklusive oprettelse og andre
          gebyrer.
        </p>

        <p>
          Det har også betydning, hvad der kan leveres på din adresse. På et åbent fibernet kan
          flere udbydere sælge på det samme kabel, og prisforskellen kan være stor for en
          identisk forbindelse. Vil du{" "}
          <a href="https://billig-fiber.dk/billigste-internet" rel="sponsored nofollow noopener">
            se hvor du får det billigste internet
          </a>, kan du søge på din adresse og sammenligne prisen for hele året.
        </p>

        <p>
          Husk også, at binding på bredbånd og mobil for forbrugere højst må være seks måneder.
          Når bindingen er udløbet, er det et godt tidspunkt at tjekke markedet.
        </p>

        <h2>2. Mobil: betal kun for det, du bruger</h2>

        <p>
          Mange mobilabonnementer har langt mere data, end der bliver brugt, især hvis telefonen
          det meste af tiden er på wi-fi. Tjek forbruget i mobilens indstillinger eller i
          selskabets app, og se, om et billigere abonnement dækker behovet.
        </p>

        <p>
          Har du flere mobilabonnementer i husstanden, kan det betale sig at samle dem. Og skal
          du have ny telefon, så sammenlign prisen på telefonen købt kontant med prisen i et
          abonnement.
        </p>

        <h2>3. El: se på tillæg og abonnement</h2>

        <p>
          Elprisen består af flere dele: selve strømmen, nettarif, afgifter, elselskabets tillæg
          og abonnement og moms. På spotprisen kan du ikke gøre meget, men tillægget og
          abonnementet varierer fra selskab til selskab. I december 2026 var den typiske samlede
          pris omkring 3 kr. pr. kWh, og der var tydelig forskel mellem den billigste og den
          typiske aftale.
        </p>

        <p>
          Har du elbil eller varmepumpe, kan en aftale med timepris give mening, hvis du kan
          flytte forbruget til de billige timer, fx ved at lade bilen om natten.
        </p>

        <h2>4. Forsikringer: indhent tilbud hvert år</h2>

        <p>
          Forsikringer stiger ofte stille og roligt, og mange bliver hos det samme selskab i
          årevis uden at sammenligne. Gennemgå policerne én gang om året, og indhent tilbud fra
          et par andre selskaber på bil, indbo, hus og ulykke.
        </p>

        <p>
          Som forbruger kan du altid opsige en forsikring gratis, når den udløber. Du kan også
          opsige med 30 dages varsel til den 1. i en måned, men så kan selskabet tage et gebyr,
          hvis det sker midt i aftaleperioden. Tjek også, om du har dobbeltdækning, fx en
          rejseforsikring både privat og gennem et betalingskort.
        </p>

        <h2>5. Streaming og abonnementer: ryd op i det, du ikke bruger</h2>

        <p>
          Streamingtjenester, musik, apps og medlemskaber trækker små beløb hver måned, som let
          bliver overset. Skriv dem ned, og se, hvad de koster tilsammen. I november 2026
          kostede de betalte streamingtjenester i Danmark fra 59 kr. og opefter om måneden, og
          tre eller fire tjenester samtidig kan hurtigt løbe op i flere hundrede kroner.
        </p>

        <p>
          En enkel løsning er at skifte mellem tjenesterne i stedet for at have dem alle på én
          gang. DR TV er gratis, og bibliotekerne tilbyder Filmstriben gratis med
          bibliotekslogin.
        </p>

        <h2>Gør det til en fast vane</h2>

        <p>
          De fleste besparelser kræver ikke store ændringer, men bare et eftersyn en gang om
          året. Sæt en dato i kalenderen, fx når en kampagne eller en forsikring udløber, og
          gennemgå de faste udgifter én for én. Selv små beløb om måneden bliver til mange penge
          over et år.
        </p>
      </article>

      <NaesteSkridt
        href="/budget"
        handling="Læg dit månedsbudget"
        beskrivelse="Se, hvor meget du har tilbage, når de faste udgifter er betalt."
      />
    </div>
  );
}
