/**
 * Folkepension: grundbeløb, pensionstillæg og folkepensionsalder.
 * Alle beløb er pr. måned før skat, som de står hos borger.dk, og læses fra
 * `satserFor(aar).folkepension` (`src/lib/satser/<år>.ts`, med kilde og
 * `verifiedAt`). Ældrecheck og personlig tillægsprocent står i `aeldrecheck.ts`;
 * `beregnSamletFolkepension` lægger de to sammen.
 * Kilde: https://www.borger.dk/pension-og-efterloen/folkepension/foer-du-gaar-paa-folkepension
 */

import { parseIsoDato, plusIsoMaaneder } from "./lokal-dato";
import { type AeldrecheckResultat, beregnAeldrecheck, belobEllerNul } from "./aeldrecheck";
import { PENSIONSALDER_KOHORTER, formaterAlder } from "./pensionsalder";
import { satserFor } from "./satser";
import { SATSER_2026_DATA } from "./satser/2026";
import type { FolkepensionSatser } from "./satser/types";

const lokalIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Folkepensionsalderen pr. fødselsdato, afledt af `PENSIONSALDER_KOHORTER`
 * (borger.dk's skema), så /folkepension og /pensionsalder ikke kan sige hver
 * sit. Første kohort (65 år, født 1953 eller før) er udgangspunktet i
 * `folkepensionsalder` og står derfor ikke i skalaen.
 */
const ALDER_SKALA: readonly { fra: string; alder: number }[] = PENSIONSALDER_KOHORTER.slice(1).map(
  (k) => ({ fra: lokalIso(k.fra), alder: k.helAar + (k.halvtAar ? 0.5 : 0) })
);

/**
 * Folkepension 2026. Beløbene står i `src/lib/satser/2026.ts`; brug
 * `satserFor(aar).folkepension` for et andet år.
 */
export const FOLKEPENSION_2026 = {
  ...SATSER_2026_DATA.folkepension,
  indkomstgraenserVerifiedAt: "2026-11-28",
  /** Rækken af fødselsdatoer hvor folkepensionsalderen skifter. */
  alderSkala: ALDER_SKALA,
} as const;

export type FolkepensionSamliv = "enlig" | "samlevende";

export interface FolkepensionInput {
  samliv: FolkepensionSamliv;
  /** Din egen årlige indkomst ud over arbejdsindkomst, kr. */
  aarligIndkomst: number;
  /** Kun relevant når samliv er "samlevende". */
  samleverErPensionist: boolean;
  /**
   * Samleverens årlige indkomst ud over arbejdsindkomst, kr.
   * Når samleveren ikke er pensionist, tæller kun 46 % med i grundlaget.
   */
  aarligSamleverIndkomst?: number;
}

export interface FolkepensionResult {
  grundbeloeb: number;
  tillaegFuld: number;
  /** Pensionstillægget efter nedsættelse, aldrig under 0. */
  tillaeg: number;
  iAlt: number;
  nedsatMed: number;
  bortfaldet: boolean;
  /** Hvilken indkomstgrænse der blev brugt. */
  graense: { nedsaetningOver: number; bortfaldOver: number; pct: number };
  /** Den indkomst der blev lagt til grundlaget, efter 46 %-reglen for samlever uden pensionist. */
  indkomstGrundlag: number;
  /** Det beløb 46 %-reglen holdt ude af grundlaget, kr. */
  samleverUdeladt: number;
}


/**
 * Beregner pensionstillægget (2026, eller året for `satser`).
 *
 * Grundbeløbet påvirkes ikke af andre indkomster, så brugeren altid får det.
 * Pensionstillægget sættes ned med en procentsats af indkomsten over grænsen
 * og forsvinder helt, når indkomsten overstiger bortfaldsgrænsen.
 */
export function beregnFolkepension(
  input: FolkepensionInput,
  satser: FolkepensionSatser = FOLKEPENSION_2026,
): FolkepensionResult {
  const grundbeloeb = satser.grundbeloeb;
  const tillaegFuld =
    input.samliv === "enlig"
      ? satser.tillaeg.enlig
      : satser.tillaeg.samlevende;

  const graense =
    input.samliv === "enlig"
      ? satser.indkomstgraenser.enlig
      : input.samleverErPensionist
        ? satser.indkomstgraenser.samlevendeMedPensionist
        : satser.indkomstgraenser.samlevendeUdenPensionist;

  const egenIndkomst = belobEllerNul(input.aarligIndkomst);
  const samleverIndkomst =
    input.samliv === "samlevende" ? belobEllerNul(input.aarligSamleverIndkomst) : 0;
  const kun46Procent =
    input.samliv === "samlevende" && !input.samleverErPensionist;
  const samleverMedtalt = kun46Procent
    ? samleverIndkomst * satser.samleverAndelMedRegel
    : samleverIndkomst;
  const indkomst = egenIndkomst + samleverMedtalt;
  const samleverUdeladt = samleverIndkomst - samleverMedtalt;

  if (indkomst > graense.bortfaldOver) {
    return {
      grundbeloeb,
      tillaegFuld,
      tillaeg: 0,
      iAlt: grundbeloeb,
      nedsatMed: tillaegFuld,
      bortfaldet: true,
      graense,
      indkomstGrundlag: indkomst,
      samleverUdeladt,
    };
  }

  // Årlig indkomst over grænsen × procentsats = årlig nedsættelse; /12 pr. måned.
  const nedsatMed =
    indkomst > graense.nedsaetningOver
      ? Math.min(tillaegFuld, ((indkomst - graense.nedsaetningOver) * graense.pct) / 12)
      : 0;
  const tillaeg = Math.max(0, tillaegFuld - nedsatMed);

  return {
    grundbeloeb,
    tillaegFuld,
    tillaeg,
    iAlt: grundbeloeb + tillaeg,
    nedsatMed,
    bortfaldet: false,
    graense,
    indkomstGrundlag: indkomst,
    samleverUdeladt,
  };
}

/**
 * Samme nedsættelse som den Excel-formel, siden viser.
 *
 * Den er skrevet uden `bortfaldOver` med vilje: `MIN(tillaegFuld, …)` kan aldrig
 * give mere end hele tillægget, så bortfaldet er indbygget i samme led, og
 * formelen og `beregnFolkepension` kan ikke komme til at give hver sit svar.
 */
export function folkepensionMedFormel(
  samliv: FolkepensionSamliv,
  aarligIndkomst: number,
  samleverErPensionist = false,
  satser: FolkepensionSatser = FOLKEPENSION_2026,
): { grundbeloeb: number; tillaegFuld: number; tillaeg: number; iAlt: number } {
  const grundbeloeb = satser.grundbeloeb;
  const tillaegFuld =
    samliv === "enlig" ? satser.tillaeg.enlig : satser.tillaeg.samlevende;
  const graense =
    samliv === "enlig"
      ? satser.indkomstgraenser.enlig
      : samleverErPensionist
        ? satser.indkomstgraenser.samlevendeMedPensionist
        : satser.indkomstgraenser.samlevendeUdenPensionist;
  const nedsatMed = Math.min(
    tillaegFuld,
    Math.max(0, ((belobEllerNul(aarligIndkomst) - graense.nedsaetningOver) * graense.pct) / 12),
  );
  const tillaeg = tillaegFuld - nedsatMed;
  return { grundbeloeb, tillaegFuld, tillaeg, iAlt: grundbeloeb + tillaeg };
}

export interface SamletFolkepensionInput {
  samliv: FolkepensionSamliv;
  /** Kun relevant for samlevende. */
  samleverErPensionist: boolean;
  /** Din årlige indkomst ud over folkepension og arbejdsindkomst (ATP, pensioner, renter, aktier), kr. */
  egenAndenIndkomst: number;
  /** Din årlige arbejdsindkomst, kr. Den påvirker ikke folkepensionen, men tæller i tillægsprocenten. */
  egenArbejdsindkomst?: number;
  /** Samleverens årlige indkomst ud over arbejdsindkomst og egen folke- eller førtidspension, kr. */
  samleverAndenIndkomst?: number;
  /** Jeres samlede likvide formue pr. 1. januar, kr. */
  formue: number;
}

export interface SamletFolkepensionResultat {
  aar: number;
  folkepension: FolkepensionResult;
  aeldrecheck: AeldrecheckResultat;
  /** Folkepension for et helt år plus ældrechecken, kr. før skat. */
  aarligIAlt: number;
  /** `aarligIAlt` fordelt på 12 måneder, kr. før skat. */
  gennemsnitPrMaaned: number;
}

/**
 * Svaret på "hvad får jeg i folkepension?": folkepension pr. måned
 * (grundbeløb + pensionstillæg efter modregning) og ældrechecken for året,
 * med satserne for `aar`.
 */
export function beregnSamletFolkepension(input: SamletFolkepensionInput, aar: number): SamletFolkepensionResultat {
  const satser = satserFor(aar);
  const samlevende = input.samliv === "samlevende";
  const folkepension = beregnFolkepension(
    {
      samliv: input.samliv,
      aarligIndkomst: input.egenAndenIndkomst,
      samleverErPensionist: samlevende && input.samleverErPensionist,
      aarligSamleverIndkomst: samlevende ? input.samleverAndenIndkomst : 0,
    },
    satser.folkepension,
  );
  const aeldrecheck = beregnAeldrecheck(
    {
      samliv: input.samliv,
      egenAndenIndkomst: input.egenAndenIndkomst,
      egenArbejdsindkomst: input.egenArbejdsindkomst,
      samleverAndenIndkomst: samlevende ? input.samleverAndenIndkomst : 0,
      formue: input.formue,
    },
    satser.pensionstillaeg,
  );
  const aarligIAlt = folkepension.iAlt * 12 + aeldrecheck.beloeb;
  return {
    aar: satser.aar,
    folkepension,
    aeldrecheck,
    aarligIAlt,
    gennemsnitPrMaaned: aarligIAlt / 12,
  };
}

/**
 * The calendar date of `dato`. A `Date` is read in local time like the rest of
 * the pension code (`PENSIONSALDER_KOHORTER` uses local midnight), not with
 * `toISOString()`, which moved local midnight on 1 January 1954 back to
 * 31 December 1953 in Danish time and gave 65 instead of 65 ½ years.
 */
function isoDato(dato: Date | string): string {
  if (typeof dato === "string") return dato.slice(0, 10);
  return lokalIso(dato);
}

/** Folkepensionsalder for en fødselsdato. Født 31. december 1953 eller tidligere = 65 år. */
export function folkepensionsalder(fodselsdato: Date | string): number {
  const iso = isoDato(fodselsdato);
  let alder = 65;
  for (const step of FOLKEPENSION_2026.alderSkala) {
    if (iso >= step.fra) alder = step.alder;
    else break;
  }
  return alder;
}

export interface Folkepensionsdatoer {
  /** Folkepensionsalderen for fødselsdatoen — 65, 65½, 66 … 70 år. */
  alder: number;
  /** Fødselsdatoen, som "YYYY-MM-DD". */
  foedselsdato: string;
  /** Den dag fødselsdatoen bliver folkepensionsalder. */
  alderDato: string;
  /**
   * Man skal selv søge, og ansøgningen kan sendes seks måneder før
   * folkepensionsalderen — samme regel som brødteksten på /pension.
   */
  soegDato: string;
}

/**
 * De tre datoer, der svarer på "hvornår kan jeg gå på folkepension?".
 *
 * `folkepensionsalder` giver alderen som et tal; spørgsmålet ude hos læseren
 * er en *dato*, og det er den halvdel af svaret der manglede på siden — den
 * havde kun en statisk tabel over fødselsår. Alderen læses af samme
 * `alderSkala` som tabellen, så de to ikke kan sige hver deres, og datoerne
 * læses fra fødselsdatoen med kalendermåneder, så en halv alder (65½) bliver
 * seks måneder frem.
 *
 * En fødselsdag der ikke findes i måneden lander på månedens sidste dag: født
 * 31. august 1954 og 65½ år bliver 29. februar 2020 — 2020 er et skudår — og
 * ikke 3. marts. Samme konvention som resten af repoet (`foedselsdatoVedAlder`
 * på /alder, `plusIsoMaaneder`).
 */
export function folkepensionsdatoer(foedselsdatoIso: string): Folkepensionsdatoer | null {
  if (!parseIsoDato(foedselsdatoIso)) return null;
  const foedselsdato = foedselsdatoIso.slice(0, 10);
  const alder = folkepensionsalder(foedselsdato);
  const alderDato = plusIsoMaaneder(foedselsdato, Math.round(alder * 12));
  if (!alderDato) return null;
  const soegDato = plusIsoMaaneder(alderDato, -6);
  if (!soegDato) return null;
  return { alder, foedselsdato, alderDato, soegDato };
}

export interface FolkepensionsalderForAlder {
  /** Det estimerede fødselsår, regnet ud fra alderen. */
  fodselsaar: number;
  /** Folkepensionsalderen for det fødselsår, 65-70 år. */
  alder: number;
  /**
   * `false` når fødselsåret går på tværs af to trin i skalaen (fx 1954, der
   * skifter fra 65 til 65½ år 1. juli). Så afhænger den præcise alder af
   * fødselsdatoen.
   */
  praecis: boolean;
}

/**
 * Folkepensionsalder ud fra en alder, når fødselsdatoen ikke er kendt.
 *
 * Fødselsåret estimeres som `nuAar - alder`, og der bruges altid det **højeste**
 * alderstrin i året, så værktøjet aldrig lover en lavere alder end den reelle
 * (samme konservative valg som `efterloenAlder`).
 */
export function folkepensionsalderForAlder(
  alder: number,
  nuAar = new Date().getFullYear(),
): FolkepensionsalderForAlder {
  const fodselsaar = nuAar - Math.floor(alder);
  const aarSlut = `${fodselsaar}-12-31`;

  const trin = FOLKEPENSION_2026.alderSkala.filter((step) => step.fra.slice(0, 4) === String(fodselsaar));

  return {
    fodselsaar,
    alder: folkepensionsalder(aarSlut),
    praecis: new Set(trin.map((step) => step.alder)).size <= 1,
  };
}

/** "65 ½ år" — halve år skrives med ½, så tallene kan læses i løbende tekst. */
export function formatFolkepensionsalder(alder: number): string {
  const heltal = Math.floor(alder);
  return formaterAlder(heltal, alder - heltal === 0.5);
}

/** Tekst til en fødselsdato-interval, fx "1. januar 1963 - 31. december 1966". */
const MAANEDER = [
  "januar",
  "februar",
  "marts",
  "april",
  "maj",
  "juni",
  "juli",
  "august",
  "september",
  "oktober",
  "november",
  "december",
];

export function formatDatoIntervaller(iso: string): string {
  const [aar, maaned, dag] = iso.split("-").map(Number);
  return `${dag}. ${MAANEDER[maaned - 1]} ${aar}`;
}

/**
 * Rækkerne i folkepensionsalder-tabellen, klar til rendering.
 * Den første række dækker født 31. december 1953 eller tidligere.
 */
export function folkepensionsalderRækker(): {
  foedselsdato: string;
  alder: number;
  alderTekst: string;
}[] {
  const rækker: { foedselsdato: string; alder: number; alderTekst: string }[] = [
    { foedselsdato: "1953-12-31 eller tidligere", alder: 65, alderTekst: formatFolkepensionsalder(65) },
  ];
  for (const step of FOLKEPENSION_2026.alderSkala) {
    rækker.push({
      foedselsdato: formatDatoIntervaller(step.fra),
      alder: step.alder,
      alderTekst: formatFolkepensionsalder(step.alder),
    });
  }
  return rækker;
}
