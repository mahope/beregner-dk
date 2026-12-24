/**
 * Title, description and links for the eight 2027 rate articles.
 *
 * Titles and descriptions are built from the rate files, so they cannot drift
 * from the tables in the articles. `blog-2027.test.ts` holds them under 60 and
 * 155 characters and scans this file for hand-written digits, the same way it
 * scans the article pages. Slugs and paths are the only strings allowed to
 * contain a year.
 */
import { BLOG_AAR, FORRIGE_AAR, GAMLE, kr, krOere, NYE, retning } from "./blog-2027";
import { boerneSatserFor } from "./borneungeydelse";
import { helligdagAntal } from "./helligdage";

export interface RelateretIndlaeg {
  slug: string;
  titel: string;
}

export interface Blog2027Indlaeg {
  slug: string;
  /** `<title>` and `og:title`, at most 60 characters. */
  titel: string;
  /** Meta description, at most 155 characters. */
  beskrivelse: string;
  /** The H1. */
  h1: string;
  /** Short name for the breadcrumb. */
  kort: string;
  /** Category label on the blog index. */
  kategori: string;
  /** Description on the blog index card. */
  kortBeskrivelse: string;
  noegleord: string[];
  /** The calculator the article leads to; the calculator links back via `blog-kobling.ts`. */
  beregner: string;
  /** 2-3 related articles, shown after the next step. */
  relaterede: RelateretIndlaeg[];
  /** The 2026 article on the same topic, which links here at the top. */
  forgaenger?: string;
}

const [boern0, boern3, boern7] = boerneSatserFor(BLOG_AAR);
const helligdagTal = helligdagAntal(BLOG_AAR, "da");

const R = {
  folkepension: { slug: "folkepension-2027-satser-og-regler", titel: `Folkepension ${BLOG_AAR}: satser og indkomstgrænser` },
  helligdage: { slug: "paaske-og-helligdage-2027", titel: `Påske og helligdage ${BLOG_AAR}` },
  boernepenge: { slug: "boernepenge-2027-satser-og-udbetalingsdatoer", titel: `Børnepenge ${BLOG_AAR}: satser og udbetalingsdatoer` },
  skat: { slug: "skat-2027-personfradrag-og-graenser", titel: `Skat ${BLOG_AAR}: personfradrag og grænser` },
  koersel: { slug: "koerselsfradrag-2027-sats-pr-km", titel: `Kørselsfradrag ${BLOG_AAR}: sats pr. km` },
  aldersopsparing: { slug: "aldersopsparing-2027-satser-og-regler", titel: `Aldersopsparing ${BLOG_AAR}: beløbsgrænser` },
  dagpenge: { slug: "dagpenge-2027-satser-og-regler", titel: `Dagpengesats ${BLOG_AAR}: alle satser` },
  su: { slug: "su-2027-satser-og-regler", titel: `SU ${BLOG_AAR}: satser, fribeløb og lån` },
  pension: { slug: "pension-hvor-meget-skal-du-spare-op", titel: "Pension: hvor meget skal du spare op?" },
  fradrag: { slug: "fradrag-2026-komplet-guide", titel: `Fradrag ${FORRIGE_AAR}: komplet guide` },
  barsel: { slug: "barsel-2026-regler-og-satser", titel: `Barsel ${FORRIGE_AAR}: regler og satser` },
  feriepenge: { slug: "guide-feriepenge-hvornaar-og-hvor-meget", titel: "Hvornår får man feriepenge?" },
  boernebidrag: { slug: "boernebidrag-2026-satser-og-regler", titel: `Børnebidrag ${FORRIGE_AAR}: satser og regler` },
  unge: { slug: "privatoekonomi-for-unge", titel: "Privatøkonomi for unge" },
} as const satisfies Record<string, RelateretIndlaeg>;

export const BLOG_2027: readonly Blog2027Indlaeg[] = [
  {
    slug: R.folkepension.slug,
    titel: `Folkepension ${BLOG_AAR}: ${kr(NYE.folkepension.iAlt.enlig)} om måneden`,
    beskrivelse:
      `Folkepension ${BLOG_AAR}: grundbeløb ${kr(NYE.folkepension.grundbeloeb)} og pensionstillæg op til ` +
      `${kr(NYE.folkepension.tillaeg.enlig)} om måneden. Se indkomstgrænser og regneeksempler.`,
    h1: `Folkepension ${BLOG_AAR}: satser, indkomstgrænser og ældrecheck`,
    kort: `Folkepension ${BLOG_AAR}`,
    kategori: "Pension",
    kortBeskrivelse: `Grundbeløb, pensionstillæg og indkomstgrænser for ${BLOG_AAR}, med regneeksempler for enlige og par.`,
    noegleord: [
      `folkepension ${BLOG_AAR}`,
      `folkepension satser ${BLOG_AAR}`,
      `pensionstillæg ${BLOG_AAR}`,
      `ældrecheck ${BLOG_AAR}`,
      `grundbeløb folkepension ${BLOG_AAR}`,
    ],
    beregner: "/folkepension",
    relaterede: [R.aldersopsparing, R.pension, R.skat],
  },
  {
    slug: R.helligdage.slug,
    titel: `Påske og helligdage ${BLOG_AAR}: datoer og fridage`,
    beskrivelse:
      `Se alle ${helligdagTal.total} helligdage i ${BLOG_AAR} med dato og ugedag, hvornår påsken falder, ` +
      "de inklemte dage og hvor få feriedage der giver lang fri.",
    h1: `Påske og helligdage ${BLOG_AAR}: alle datoer og fridage`,
    kort: `Helligdage ${BLOG_AAR}`,
    kategori: "Kalender",
    kortBeskrivelse: `Alle helligdage i ${BLOG_AAR} med ugedag, påskens datoer og de dage, hvor én feriedag giver en lang weekend.`,
    noegleord: [
      `påske ${BLOG_AAR}`,
      `helligdage ${BLOG_AAR}`,
      `påskeferie ${BLOG_AAR}`,
      `kristi himmelfart ${BLOG_AAR}`,
      `pinse ${BLOG_AAR}`,
      `inklemte dage ${BLOG_AAR}`,
    ],
    beregner: "/helligdage",
    relaterede: [R.feriepenge, R.boernepenge, R.skat],
  },
  {
    slug: R.boernepenge.slug,
    titel: `Børnepenge ${BLOG_AAR}: satser og udbetalingsdatoer`,
    beskrivelse:
      `Børnepenge ${BLOG_AAR}: ${kr(boern0.hel)} pr. ${boern0.intervalNavn} (${boern0.alder}), ` +
      `${kr(boern3.hel)} (${boern3.alder}) og ${kr(boern7.hel)} (${boern7.alder}). Se alle udbetalingsdatoer.`,
    h1: `Børnepenge ${BLOG_AAR}: satser, udbetalingsdatoer og regler`,
    kort: `Børnepenge ${BLOG_AAR}`,
    kategori: "Familie & Økonomi",
    kortBeskrivelse: `Satserne for børne- og ungeydelse i ${BLOG_AAR}, alle udbetalingsdatoer og grænsen for aftrapning.`,
    noegleord: [
      `børnepenge ${BLOG_AAR}`,
      `børnepenge ${BLOG_AAR} udbetaling`,
      `børne- og ungeydelse ${BLOG_AAR}`,
      `ungeydelse ${BLOG_AAR}`,
      `børnecheck ${BLOG_AAR}`,
    ],
    beregner: "/boernepenge",
    relaterede: [R.boernebidrag, R.helligdage, R.skat],
    forgaenger: "boernepenge-2026-satser-og-regler",
  },
  {
    slug: R.skat.slug,
    titel: `Skat ${BLOG_AAR}: personfradrag ${kr(NYE.skat.personfradrag)} og nye grænser`,
    beskrivelse:
      `Personfradraget ${retning(NYE.skat.personfradrag, GAMLE.skat.personfradrag)} til ` +
      `${kr(NYE.skat.personfradrag)} i ${BLOG_AAR}, og topskatten starter ved ${kr(NYE.skat.topskatGraense)}. ` +
      "Se alle beløb, eksempler og de foreløbige tal.",
    h1: `Skat ${BLOG_AAR}: det ændrer sig ved årsskiftet`,
    kort: `Skat ${BLOG_AAR}`,
    kategori: "Økonomi & Skat",
    kortBeskrivelse: `Personfradrag, beskæftigelsesfradrag, mellem- og topskattegrænser i ${BLOG_AAR}, og hvad det giver i løn efter skat.`,
    noegleord: [
      `skat ${BLOG_AAR}`,
      `personfradrag ${BLOG_AAR}`,
      `topskat ${BLOG_AAR}`,
      `mellemskat ${BLOG_AAR}`,
      `beskæftigelsesfradrag ${BLOG_AAR}`,
      `skattereform ${BLOG_AAR}`,
    ],
    beregner: "/loen-efter-skat",
    relaterede: [R.koersel, R.aldersopsparing, R.fradrag],
    forgaenger: "skat-2026-alt-du-skal-vide",
  },
  {
    slug: R.koersel.slug,
    titel: `Kørselsfradrag ${BLOG_AAR}: ${krOere(NYE.skat.koerselSatsLav)} pr. km`,
    beskrivelse:
      `Kørselsfradraget ${retning(NYE.skat.koerselSatsLav, GAMLE.skat.koerselSatsLav)} til ${krOere(NYE.skat.koerselSatsLav)} pr. km i ` +
      `${BLOG_AAR}. Se grænserne, yderkommunesatsen, ekstra fradrag og regneeksempler.`,
    h1: `Kørselsfradrag ${BLOG_AAR}: sats pr. km, grænser og eksempler`,
    kort: `Kørselsfradrag ${BLOG_AAR}`,
    kategori: "Økonomi & Skat",
    kortBeskrivelse: `Satsen pr. km i ${BLOG_AAR}, hvad faldet betyder for dit fradrag, og reglerne for yderkommuner og broer.`,
    noegleord: [
      `kørselsfradrag ${BLOG_AAR}`,
      `befordringsfradrag ${BLOG_AAR}`,
      `kørselsfradrag sats ${BLOG_AAR}`,
      `kørselsfradrag pr km ${BLOG_AAR}`,
      `kørselsfradrag yderkommune ${BLOG_AAR}`,
    ],
    beregner: "/befordringsfradrag",
    relaterede: [R.skat, R.fradrag, R.dagpenge],
  },
  {
    slug: R.aldersopsparing.slug,
    titel: `Aldersopsparing ${BLOG_AAR}: indbetal op til ${kr(NYE.aldersopsparing.grundbeloeb)}`,
    beskrivelse:
      `I ${BLOG_AAR} kan du indbetale ${kr(NYE.aldersopsparing.grundbeloeb)} på aldersopsparing, eller ` +
      `${kr(NYE.aldersopsparing.hoejtBeloeb)} tæt på folkepension. Se afgiften og et regneeksempel.`,
    h1: `Aldersopsparing ${BLOG_AAR}: beløbsgrænser, afgift og eksempler`,
    kort: `Aldersopsparing ${BLOG_AAR}`,
    kategori: "Pension",
    kortBeskrivelse: `Hvor meget du må indbetale i ${BLOG_AAR}, hvornår den høje grænse gælder, og hvad det koster at indbetale for meget.`,
    noegleord: [
      `aldersopsparing ${BLOG_AAR}`,
      `aldersopsparing ${BLOG_AAR} beløbsgrænse`,
      `aldersopsparing max ${BLOG_AAR}`,
      `indbetaling aldersopsparing ${BLOG_AAR}`,
    ],
    beregner: "/aldersopsparing",
    relaterede: [R.folkepension, R.pension, R.skat],
  },
  {
    slug: R.dagpenge.slug,
    titel: `Dagpengesats ${BLOG_AAR}: ${kr(NYE.dagpenge.fuldtid)} om måneden`,
    beskrivelse:
      `Højeste dagpengesats i ${BLOG_AAR} er ${kr(NYE.dagpenge.fuldtid)} om måneden før skat. ` +
      "Se satser for deltid og dimittender, beløb efter skat og indkomstkravet.",
    h1: `Dagpenge ${BLOG_AAR}: satser, efter skat og nye krav`,
    kort: `Dagpenge ${BLOG_AAR}`,
    kategori: "Arbejde & Dagpenge",
    kortBeskrivelse: `Alle dagpengesatser for ${BLOG_AAR}, hvad de giver efter skat, og indkomstkravet for at blive medlem.`,
    noegleord: [
      `dagpengesats ${BLOG_AAR}`,
      `dagpenge ${BLOG_AAR}`,
      `dagpenge sats ${BLOG_AAR}`,
      `dimittendsats ${BLOG_AAR}`,
      `dagpenge efter skat ${BLOG_AAR}`,
    ],
    beregner: "/dagpenge",
    relaterede: [R.skat, R.barsel, R.koersel],
    forgaenger: "dagpenge-saadan-finder-du-din-sats",
  },
  {
    slug: R.su.slug,
    titel: `SU ${BLOG_AAR}: ${kr(NYE.su.udeboende)} om måneden som udeboende`,
    beskrivelse:
      `SU-satser ${BLOG_AAR}: ${kr(NYE.su.udeboende)} som udeboende og op til ${kr(NYE.su.homewardMaximum)} som ` +
      "hjemmeboende før skat. Se fribeløb, SU-lån og eksempler.",
    h1: `SU ${BLOG_AAR}: satser, fribeløb og SU-lån`,
    kort: `SU ${BLOG_AAR}`,
    kategori: "Uddannelse & Økonomi",
    kortBeskrivelse: `SU-satserne for ${BLOG_AAR}, fribeløbet du må tjene, og hvad du kan låne oveni.`,
    noegleord: [
      `su ${BLOG_AAR}`,
      `su sats ${BLOG_AAR}`,
      `su satser ${BLOG_AAR}`,
      `fribeløb su ${BLOG_AAR}`,
      `su lån ${BLOG_AAR}`,
    ],
    beregner: "/su",
    relaterede: [R.unge, R.skat, R.dagpenge],
    forgaenger: "su-2026-satser-og-regler",
  },
];

const BY_SLUG = new Map(BLOG_2027.map((i) => [i.slug, i]));

/** The meta of one 2027 article. Throws on an unknown slug. */
export function blog2027(slug: string): Blog2027Indlaeg {
  const i = BY_SLUG.get(slug);
  if (!i) throw new Error(`Ukendt indlæg om næste års satser: ${slug}`);
  return i;
}

/** The 2027 article that replaces a 2026 article, if any. */
export function efterfoelgerFor(slug2026: string): Blog2027Indlaeg | undefined {
  return BLOG_2027.find((i) => i.forgaenger === slug2026);
}
