import { satserFor } from "./satser";

/**
 * Boligsikring 2026 — lov om individuel boligstøtte (LBK 995 af 1. juli 2025), § 22.
 *
 * Boligsikring er den del af boligstøtteordningen, der gives til lejere, der
 * ikke er pensionister, samt til førtidspensionister, der er tilkendt efter
 * 1. januar 2003 (STAR, "Boligsikring"). Beregningen er forskellen mellem
 * 60 pct. af den årlige boligudgift og 18 pct. af husstandsindkomsten over
 * indkomstgrænsen.
 *
 * Alle beløb er de pr. 1. januar 2026 regulerede satser fra
 * Beskæftigelsesministeriets vejledning om regulering af satser
 * (retsinformation.dk, VEJ nr 9336 af 24/03/2026, TABEL 2), suppleret med
 * bm.dk/satser/satser-for-2026/boligstoette. Lovens egne § 22, stk. 2, § 22,
 * stk. 3 og § 23, stk. 1 giver reglerne for egenbetaling, 15 pct.-loftet og
 * maksimumsbeløbet.
 *
 * Udbetaling Danmark foretager den endelige beregning. Tallet her er vejledende.
 */

/** Lovens procenter og arealgrænser. De gælder alle år. */
const BOLIGSIKRING_REGLER = {
  /** § 23, stk. 1, 2. pkt. — forhøjelse af maksimummet ved 4 eller flere børn. */
  maksForhoejelseFireEllerFlereBoern: 0.25,
  /** § 14, stk. 1 — forhøjelse af huslejemaksimummet pr. barn, op til 4 børn. */
  maksHuslejeForhoejelsePrBarn: 0.05,
  /** § 22, stk. 3 — loft, når der ikke er børn under 18 i husstanden. */
  loftUdenBoernPct: 0.15,
  /** Huslejeandelen af boligudgiften (§ 22, stk. 1). */
  huslejeandelPct: 0.6,
  /** Indkomstandelen af husstandsindkomsten over grænsen (§ 22, stk. 1). */
  indkomstandelPct: 0.18,
  /**
   * Arealgrænsen: 65 m² for den første person i husstanden og 20 m² for hver
   * af de følgende (STAR, "Boligens størrelse"). Er boligen større, indgår kun
   * en tilsvarende del af huslejen i beregningen.
   */
  arealFoerstePerson: 65,
  arealEkstraPerson: 20,
  /** Antal børn, der giver forhøjelse af både indkomstgrænse og maksimummer. */
  maksBoernMedForhoejelse: 4,
} as const;

/** Boligsikringens satser for `aar`: beløb fra sats-filerne plus lovens regler. */
export function boligsikringSatserFor(aar: number) {
  return { ...BOLIGSIKRING_REGLER, ...satserFor(aar).boligsikring };
}

export const BOLIGSIKRING_2026 = boligsikringSatserFor(2026);

export const BOLIGSIKRING_KILDER = {
  satser2027:
    "Beskæftigelsesministeriets vejledning om regulering pr. 1. januar 2027 af satser, VEJ nr 10334 af 25/11/2026, Tabel 2 (boligsikring).",
  satser:
    "Beskæftigelsesministeriets vejledning om regulering pr. 1. januar 2026 af satser, VEJ nr 9336 af 24/03/2026, Tabel 2 (boligsikring).",
  lov: "Lov om individuel boligstøtte, LBK nr 995 af 1. juli 2025 med senere ændringer, §§ 8 a, 14, 22 og 23.",
  regler: "Styrelsen for Arbejdsmarked og Rekruttering, star.dk: Boligsikring — hvem der kan få den, arealgrænsen og de særlige regler.",
  maksimummer: "Maksimum i 2026: bm.dk, Satser for 2026, boligstøtte: boligsikring.",
} as const;

export interface BoligsikringInput {
  /** Huslejen pr. måned i kr. */
  huslejeMaanedlig: number;
  /** Antal voksne i husstanden. */
  antalVoksne: number;
  /** Antal børn under 18 år i husstanden. */
  antalBoernUnder18: number;
  /** Husstandens samlede årlige indkomst i kr. — ikke børns indkomst (§ 8, stk. 4). */
  husstandsindkomst: number;
  /** Husstandens formue i kr. 0 hvis den er under den laveste grænse. */
  formue: number;
  /** Boligens bruttoetageareal i m². */
  arealKvm: number;
  /**
   * Undtager § 22, stk. 3: husstanden har et medlem med førtidpension eller
   * seniorpension, et stærkt bevægelseshæmmet medlem i en egnet bolig, eller et
   * medlem med døgnhjælp efter § 96 i serviceloven.
   */
  undtagetFraLoftUdenBoern: boolean;
  /** Satsår, standard 2026. */
  aar?: number;
}

export interface BoligsikringResultat {
  /** Årlig boligsikring i kr. — 0 når husstanden ikke får noget. */
  aarlig: number;
  /** Månedlig boligsikring i kr. */
  maanedlig: number;
  /** Andelen af huslejen, der indgår i beregningen efter arealgrænsen. */
  arealFaktor: number;
  /** Det tilladte areal for husstanden i m². */
  tilladtAreal: number;
  /** Den husleje, der rent faktisk indgår i beregningen, i kr. pr. år. */
  boligudgift: number;
  /** Om huslejen er ramt af maksimumsbeløbet. */
  huslejeErBegraenset: boolean;
  /** Indkomstgrænsen efter forhøjelse for børn. */
  indkomstGraense: number;
  /** Formuetillægget, der er lagt til husstandsindkomsten i kr. */
  formueTillaeg: number;
  /** Husstandsindkomsten med formuetillægget. */
  indkomstMedFormue: number;
  /** 60 pct. af boligudgiften. */
  huslejeandel: number;
  /** 18 pct. af indkomsten over indkomstgrænsen. */
  indkomstandel: number;
  /** Formlen uden loftene: huslejeandelen minus indkomstandelen. */
  grundlinje: number;
  /** Hvor meget husstanden selv skal betale af boligudgiften. */
  egenbetaling: number;
  /** Om egenbetalingen eller et loft har stukket hul i beløbet. */
  begraensetAf: "ingen" | "egenbetaling" | "loft-uden-boern" | "maksimum" | "minimumsbeloeb";
}

/**
 * Indkomstgrænsen forhøjes med 44.900 kr. for hvert barn fra det 2. til det 4.
 * Ét barn giver ingen forhøjelse, og børn ud over det fjerde giver heller ikke.
 */
export function boligsikringIndkomstGraense(antalBoernUnder18: number, aar = 2026): number {
  const S = boligsikringSatserFor(aar);
  const boern = normaliserBoern(antalBoernUnder18);
  if (boern < 2) return S.indkomstGraense;
  const boernMedForhoejelse = Math.min(boern, S.maksBoernMedForhoejelse);
  return S.indkomstGraense
    + S.indkomstGraensePrBarn * (boernMedForhoejelse - 1);
}

/** Maksimumsbeløbet for den årlige husleje, der indgår i beregningen. */
export function boligsikringMaksHusleje(antalBoernUnder18: number, aar = 2026): number {
  const S = boligsikringSatserFor(aar);
  const boern = normaliserBoern(antalBoernUnder18);
  return Math.round(
    S.maksHusleje
      * (1 + S.maksHuslejeForhoejelsePrBarn * Math.min(boern, S.maksBoernMedForhoejelse))
  );
}

/** Det tilladte areal: 65 m² for den første person og 20 m² for hver yderligere. */
export function boligsikringTilladtAreal(antalPersoner: number): number {
  const personer = Math.max(1, Math.floor(antalPersoner));
  if (personer <= 1) return BOLIGSIKRING_2026.arealFoerstePerson;
  return BOLIGSIKRING_2026.arealFoerstePerson
    + BOLIGSIKRING_2026.arealEkstraPerson * (personer - 1);
}

/**
 * Formuetillægget (§ 8 a): 10 pct. af den del af formuen, der ligger mellem
 * den laveste og den højeste grænse, og 20 pct. af den del, der ligger over
 * den højeste. Samme trinvise regel som `boligstoette.ts`. Den tidligere
 * udgave tog procenten af hele formuen.
 */
export function boligsikringFormueTillaeg(formue: number, aar = 2026): number {
  const S = boligsikringSatserFor(aar);
  const vaerdi = Math.max(0, Number.isFinite(formue) ? formue : 0);
  const lav = S.formueGraenseLav;
  const hoej = S.formueGraenseHoej;
  const iMellem = Math.max(0, Math.min(vaerdi, hoej) - lav);
  const over = Math.max(0, vaerdi - hoej);
  return iMellem * 0.1 + over * 0.2;
}

/** Beregner boligsikring for en husstand. */
export function beregnBoligsikring(input: BoligsikringInput): BoligsikringResultat {
  const aar = input.aar ?? 2026;
  const sats = boligsikringSatserFor(aar);
  const antalVoksne = Math.max(1, Math.floor(tal(input.antalVoksne)));
  const boern = normaliserBoern(input.antalBoernUnder18);
  const personer = antalVoksne + boern;

  const tilladtAreal = boligsikringTilladtAreal(personer);
  const arealKvm = tal(input.arealKvm);
  const arealFaktor = arealKvm > 0 ? Math.min(1, tilladtAreal / arealKvm) : 1;

  const maksHusleje = boligsikringMaksHusleje(boern, aar);
  const huslejeAarlig = Math.max(0, tal(input.huslejeMaanedlig)) * 12;
  const huslejeErBegraenset = huslejeAarlig > maksHusleje;
  const boligudgift = Math.min(huslejeAarlig, maksHusleje) * arealFaktor;

  const indkomstGraense = boligsikringIndkomstGraense(boern, aar);
  const formueTillaeg = boligsikringFormueTillaeg(input.formue, aar);
  const indkomstMedFormue = Math.max(0, tal(input.husstandsindkomst)) + formueTillaeg;

  const huslejeandel = boligudgift * sats.huslejeandelPct;
  const indkomstandel = Math.max(0, indkomstMedFormue - indkomstGraense) * sats.indkomstandelPct;
  const grundlinje = huslejeandel - indkomstandel;

  // § 22, stk. 2: husstanden skal mindst selv betale mindstEgenbetaling af
  // boligudgiften, så boligsikring aldrig kan være større end boligudgiften
  // minus det beløb.
  const egenbetalingLoft = boligudgift - sats.mindstEgenbetaling;
  // § 22, stk. 3: uden børn under 18 kan boligsikring højst udgøre 15 pct. af
  // huslejen, medmindre husstanden er undtaget.
  const loftUdenBoern = boern === 0 && !input.undtagetFraLoftUdenBoern
    ? boligudgift * sats.loftUdenBoernPct
    : Number.POSITIVE_INFINITY;
  const maksimum = sats.maksBoligsikring
    * (boern >= 4 ? 1 + sats.maksForhoejelseFireEllerFlereBoern : 1);

  const aarligFoerBegraensning = Math.max(0, grundlinje);
  const efterLofter = Math.max(
    0,
    Math.min(aarligFoerBegraensning, egenbetalingLoft, loftUdenBoern, maksimum)
  );
  // §§ 33 og 34: under mindstebeløbet udbetales der ikke boligsikring.
  const underMinimum = efterLofter > 0 && efterLofter < sats.minimumsBeloeb;
  const aarlig = underMinimum ? 0 : efterLofter;

  let begraensetAf: BoligsikringResultat["begraensetAf"] = "ingen";
  if (underMinimum) begraensetAf = "minimumsbeloeb";
  else if (aarligFoerBegraensning <= 0) begraensetAf = "egenbetaling";
  else if (loftUdenBoern < aarligFoerBegraensning && loftUdenBoern < maksimum) begraensetAf = "loft-uden-boern";
  else if (maksimum < aarligFoerBegraensning) begraensetAf = "maksimum";

  return {
    aarlig,
    maanedlig: aarlig / 12,
    arealFaktor,
    tilladtAreal,
    boligudgift,
    huslejeErBegraenset,
    indkomstGraense,
    formueTillaeg,
    indkomstMedFormue,
    huslejeandel,
    indkomstandel,
    grundlinje,
    egenbetaling: Math.max(0, boligudgift - aarlig),
    begraensetAf,
  };
}

function normaliserBoern(antalBoernUnder18: number): number {
  if (!Number.isFinite(antalBoernUnder18)) return 0;
  return Math.max(0, Math.min(9, Math.floor(antalBoernUnder18)));
}

/** Ugyldige indtastninger behandles som 0, så beregningen aldrig giver NaN. */
function tal(vaerdi: number): number {
  return Number.isFinite(vaerdi) ? vaerdi : 0;
}
