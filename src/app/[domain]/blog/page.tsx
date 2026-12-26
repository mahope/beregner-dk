import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getHomeCalculatorCount } from "@/lib/home-data";
import { shareImage } from "@/lib/share-image/url";
import { blogArtikel, blogSynligDato, formatBlogDato } from "@/lib/blog-artikler";
import { BLOG_2027 } from "@/lib/blog-2027-meta";

export async function generateMetadata(): Promise<Metadata> {
  const dc = await getCurrentDomainConfig();
  const baseUrl = dc.baseUrl;
  const title = dc.locale === "da" ? "Guider til skat, SU, barsel og økonomi" : "Blog - Guides og tips";
  const description = dc.locale === "da"
    ? "Læs, hvordan du finder dit SU-fribeløb, beregner dit rentefradrag og planlægger barsel. Guider med satser og regneeksempler."
    : "Læs vores guides om økonomi, beregninger og privatøkonomi. Lær hvordan du beregner moms, finder den rigtige husleje, og meget mere.";

  return {
    title: dc.locale === "da" ? title : { absolute: title },
    description,
    keywords: [
      "økonomi guide",
      "privatøkonomi tips",
      "beregning guide",
      "moms guide",
      "husleje tips",
      "lån guide",
    ],
    openGraph: {
      images: shareImage(title, "/blog"),
      title,
      description: dc.locale === "da" ? description : "Guides og tips om økonomi og beregninger.",
      url: `${baseUrl}/blog`,
      type: "website",
      siteName: dc.siteName,
      locale: dc.ogLocale,
    },
    alternates: {
      canonical: `${baseUrl}/blog`,
    },
  };
}

/**
 * The 2027 rate articles first: their title, card text and category live in
 * `blog-2027-meta.ts`, built from the rate files, so the card cannot drift
 * from the article.
 */
const artikler2027 = BLOG_2027.map((i) => ({
  slug: i.slug,
  title: i.h1,
  description: i.kortBeskrivelse,
  category: i.kategori,
}));

const blogPosts = [
  ...artikler2027,
  {
    slug: "skaer-ned-paa-faste-udgifter-2026",
    title: "5 måder at skære ned på husstandens faste udgifter i 2026",
    description: "Se, hvordan du kan spare på internet, mobil, el, forsikringer og abonnementer i 2026.",
    category: "Annonce",
  },
  {
    slug: "hvor-mange-kalorier-skal-jeg-have",
    title: "Hvor mange kalorier skal jeg have om dagen?",
    description: "Dit kaloriebehov er stofskifte ganget med aktivitet. Se regnestykket for at tabe dig, holde vægten og bygge muskler.",
    category: "Sundhed",
  },
  {
    slug: "skat-2026-alt-du-skal-vide",
    title: "Skat 2026: Alt du skal vide om skatteændringer",
    description: "Komplet overblik over skat i 2026: Nye satser for personfradrag, topskat, AM-bidrag, kommuneskat og beskæftigelsesfradrag.",
    category: "Økonomi & Skat",
  },
  {
    slug: "boernebidrag-2026-satser-og-regler",
    title: "Børnebidrag 2026: Satser, regler og skattefradrag",
    description: "Normalbidraget, regnestykket bag et forhøjet bidrag, de vejledende indkomstgrænser og hvad du får tilbage i skat.",
    category: "Familie & Økonomi",
  },
  {
    slug: "rentefradrag-2026-satser-og-regler",
    title: "Rentefradrag 2026: Sats, regler og hvad du sparer",
    description: "Satsen for 2026, eksempel på store renteudgifter, og hvilke lån der giver fradrag.",
    category: "Økonomi & Skat",
  },
  {
    slug: "su-2026-satser-og-regler",
    title: "SU 2026: Nye satser og regler for studerende",
    description: "Komplet guide til SU i 2026: Satser for hjemmeboende og udeboende, fribeløb, SU-lån og nye regler.",
    category: "Uddannelse & Økonomi",
  },
  {
    slug: "dagpenge-saadan-finder-du-din-sats",
    title: "Dagpenge 2026: Sådan finder du din dagpengesats",
    description: "Komplet guide til dagpenge i 2026: Max dagpengesats, beregningsgrundlag, krav til optjening og dimittendsats.",
    category: "Arbejde & Dagpenge",
  },
  {
    slug: "boliglaan-2026-renter-og-afdrag",
    title: "Boliglån 2026: Renter, afdrag og hvad du har råd til",
    description: "Komplet guide til boliglån i 2026: Aktuelle renter, realkreditlån vs. banklån, fast vs. variabel rente.",
    category: "Bolig & Lån",
  },
  {
    slug: "fradrag-2026-komplet-guide",
    title: "Fradrag 2026: Komplet guide til skattefradrag",
    description: "Overblik over alle skattefradrag i 2026: Rentefradrag, kørselsfradrag, håndværkerfradrag, fagforening og mere.",
    category: "Økonomi & Skat",
  },
  {
    slug: "barsel-2026-regler-og-satser",
    title: "Barsel 2026: Nye regler for barselsdagpenge og orlov",
    description: "Komplet guide til barsel i 2026: Øremærket barsel, barselsdagpenge-satser, orlovsperioder for mor og far.",
    category: "Familie & Barsel",
  },
  {
    slug: "arveafgift-regler-og-satser",
    title: "Arveafgift i Danmark: Regler, satser og eksempler",
    description: "Komplet guide til arveafgift (boafgift) i 2026: Bundfradrag, satser, tillægsafgift og beregningseksempler.",
    category: "Arv & Økonomi",
  },
  {
    slug: "elpriser-2026-beregn-dit-forbrug",
    title: "Elpriser 2026: Sådan beregner du dit elforbrug",
    description: "Guide til elpriser i 2026: Hvad koster strøm, gennemsnitligt forbrug og 10 tips til at spare på strømmen.",
    category: "Energi & Forbrug",
  },
  {
    slug: "privatoekonomi-for-unge",
    title: "Privatøkonomi for unge: 5 beregnere du skal kende",
    description: "Guide til privatøkonomi for unge: SU-beregning, budget, husleje, opsparing og skat med gratis beregnere.",
    category: "Privatøkonomi",
  },
  {
    slug: "koeb-af-bolig-2026-omkostninger",
    title: "Køb af bolig 2026: Alle omkostninger du skal kende",
    description: "Komplet guide til boligkøb i 2026: Tinglysningsafgift, advokat, udbetaling, ejendomsværdiskat og skjulte omkostninger.",
    category: "Bolig & Økonomi",
  },
  {
    slug: "pension-hvor-meget-skal-du-spare-op",
    title: "Pension: Hvor Meget Skal Du Spare Op?",
    description: "Komplet guide til pensionsopsparing i 2026: Tommelfingerregler, de tre pensionssøjler, og hvor meget du faktisk har brug for.",
    category: "Pension & Opsparing",
  },
  {
    slug: "boligstoette-2026-nye-regler",
    title: "Boligstøtte 2026: Maksima, formue og beregning",
     description: "Standardmaksima for boligstøtte, formuegrænser og en tydelig næste handling til Udbetaling Danmarks officielle beregning.",
    category: "Bolig & Økonomi",
  },
  {
    slug: "bmi-for-boern-saadan-tjekker-du",
    title: "BMI for Børn - Sådan Tjekker Du",
    description: "BMI for børn beregnes anderledes end voksne. Lær om percentiler, ISO BMI, og hvordan du tjekker dit barns vægt sundt. Inkl. tabeller.",
    category: "Sundhed & Børn",
  },
  {
    slug: "bmi-voksen-saadan-tolk-er-du-tallet",
    title: "BMI for voksne: Sådan tolker du dit BMI-tal",
    description:
      "WHO's grænser for voksne, hvad BMI ikke kan se, og hvornår du skal bruge taljemål ved siden af. Med eksempler på samme BMI-tal ved forskellig højde.",
    category: "Sundhed",
  },
  {
    slug: "guide-feriepenge-hvornaar-og-hvor-meget",
    title: "Feriepenge: hvornår udbetales de, og hvor meget får du?",
    description: "Komplet guide til feriepenge i 2026: Hvornår får du dem udbetalt? Hvor meget får du? Lær om ferieåret og samtidighedsferie.",
    category: "Løn & Ferie",
  },
  {
    slug: "saadan-beregner-du-din-reelle-timeloen",
    title: "Sådan beregner du din reelle timeløn",
    description: "Lær at beregne din faktiske timeløn inkl. pension, frokost, ferie og andre goder. Se hvad du virkelig tjener per time.",
    category: "Løn & Økonomi",
  },
  {
    slug: "hvordan-beregner-man-moms",
    title: "Hvordan beregner man moms? En komplet guide",
    description: "Lær alt om dansk moms: Hvordan du tillægger og fratrækker 25% moms, og hvornår du skal gøre hvad.",
    category: "Økonomi",
  },
  {
    slug: "30-procent-reglen-husleje",
    title: "30% reglen: Hvor meget bør du bruge på husleje?",
    description: "Forstå den klassiske tommelfingerregel for husleje og lær hvordan du budgetterer din bolig korrekt.",
    category: "Bolig",
  },
  {
    slug: "saadan-finder-du-din-timepris-som-freelancer",
    title: "Sådan finder du din timepris som freelancer",
    description: "En trin-for-trin guide til at beregne den rigtige timepris, så du får en fair løn som selvstændig.",
    category: "Erhverv",
  },
  {
    slug: "guide-til-laan-og-renter",
    title: "Guide til lån og renter: Forstå hvad du betaler",
    description: "Alt hvad du skal vide om lån: Annuitetslån, serielån, ÅOP og hvordan du sammenligner lån korrekt.",
    category: "Økonomi",
  },
  {
    slug: "spar-penge-paa-braendstof",
    title: "Spar penge på brændstof: Tips til billigere kørsel",
    description: "Praktiske tips til at reducere dit brændstofforbrug og spare penge på benzin, diesel eller el.",
    category: "Transport",
  },
  {
    slug: "biloekonomi-2026-hvad-koster-det-at-eje-bil",
    title: "Biløkonomi 2026: Hvad koster en bil om måneden?",
    description: "Se, hvad det koster at eje bil i 2026. Sammenlign biløkonomi for el og benzin i tre prisklasser, og læg dit eget budget med værditab og renter.",
    category: "Transport & Økonomi",
  },
  {
    slug: "leasing-af-bil-2026-pris-og-guide",
    title: "Leasing af bil 2026: Pris, fordele, ulemper og guide",
    description: "Komplet guide til leasing af bil i 2026: Privat leasing vs. billån, typiske priser, fordele og ulemper, km-grænser og hvordan du finder det bedste tilbud.",
    category: "Transport & Økonomi",
  },
  {
    slug: "maanedsbudget-2026-komplet-guide",
    title: "Månedsbudget 2026: Komplet guide til privatøkonomi",
    description: "Komplet guide til at lave et månedsbudget i 2026: Faste og variable udgifter, 50/30/20-reglen, tommelfingerregler og gratis budgetberegner.",
    category: "Privatøkonomi",
  },
  {
    slug: "boernepenge-2026-satser-og-regler",
    title: "Børnepenge 2026: Satser, regler og udbetaling",
    description: "Komplet guide til børnepenge (børne- og ungeydelse) i 2026: Satser for 0-2, 3-6, 7-14 og 15-17 år, aftrapning, deling mellem forældre og ekstra tilskud til enlige.",
    category: "Familie & Økonomi",
  },
  {
    slug: "boligsalg-2026-guide-til-omkostninger-og-provenu",
    title: "Boligsalg 2026: Guide til omkostninger og salgsprovenu",
    description: "Komplet guide til omkostninger ved boligsalg i 2026: Ejendomsmægler, energimærke, tilstandsrapport, ejerskifteforsikring og alle andre salgsomkostninger. Beregn dit nettoprovenu.",
    category: "Bolig & Økonomi",
  },
  {
    slug: "kvadratmeter-saadan-regner-du-ud",
    title: "Hvordan regner man kvadratmeter ud? Guide med eksempler",
    description:
      "Areal = længde × bredde. Sådan regner du kvadratmeter ud på vægge, gulv og i rum — med eksempler, materialespild og BBR-areal.",
    category: "Bolig & Hverdag",
  },
  {
    slug: "hvad-er-klokken-i-usa-naar-den-er-12-i-danmark",
    title: "Hvad er klokken i USA, når den er 12 i Danmark?",
    description:
      "Når det er 12 i Danmark, er det 06 i New York, 05 i Chicago, 04 i Denver og 03 i Los Angeles. Se hele tabellen for USA og resten af verden — med sommertid.",
    category: "Praktisk & Rejse",
  },
];

export default function BlogPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <Breadcrumbs items={[{ name: "Blog", href: "/blog" }]} />
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-white">Blog</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Guides, tips og artikler om økonomi, beregninger og privatøkonomi.
        </p>
      </div>

      <div className="grid gap-6">
        {blogPosts.map((post) => {
          const artikel = blogArtikel(post.slug);
          return (
          <article 
            key={post.slug}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
          >
            <Link href={`/blog/${post.slug}`}>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <span className="text-sm text-blue-600 dark:text-blue-400 font-medium">{post.category}</span>
                  <h2 className="text-xl font-semibold mt-1 text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-gray-600 dark:text-gray-300 mt-2">{post.description}</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 text-sm text-gray-500 dark:text-gray-400 md:flex-nowrap md:whitespace-nowrap">
                  <span>
                    <time dateTime={artikel.publiceret}>
                      {formatBlogDato(blogSynligDato(artikel))}
                    </time>
                  </span>
                  <span>•</span>
                  <span>{artikel.laesetidMinutter} min læsetid</span>
                </div>
              </div>
            </Link>
          </article>
          );
        })}
      </div>

      <div className="mt-12 p-6 bg-blue-50 dark:bg-blue-900/30 rounded-xl text-center">
        <h2 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Brug vores beregnere</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-4">
          Vi har {getHomeCalculatorCount("da")}+ gratis beregnere til økonomi, sundhed og hverdag.
        </p>
        <Link 
          href="/"
          className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Se alle beregnere
        </Link>
      </div>
    </div>
  );
}
