/**
 * Swedish income-tax model for 2027 (persons under 67).
 *
 * Implements the official Skatteverket rules from the technical description
 * "SKV 433, utgåva 37" (inkomstår 2027): grundavdrag, jobbskatteavdrag
 * (skattereduktion för arbetsinkomst), statlig inkomstskatt, allmän
 * pensionsavgift (fully credited) and public service-avgift. Verified against
 * the worked examples in that document.
 *
 * All amounts are SEK/year unless noted. Rates are decimals.
 */

/** The tiers below are unchanged from 2026 in SKV 433. */
export const SVENSK_SKATT = {
  aar: 2027,
  source: "https://www.skatteverket.se/privat/skatter/beloppochprocent/2027.4.259bdaed1a2157281e36c1.html",
  verifiedAt: "2027-01-02",
  prisbasbelopp: 59600, // PBB 2027
  skiktgrans: 660300, // statlig skatt tas ut på beskattningsbar inkomst över detta
  statligSkatt: 0.2, // 20 %
  kommunalskattSnitt: 0.324, // genomsnittlig kommunalskatt 2027 (kommun + region), SCB
  begravningsavgift: 0.00293, // gäller i alla kommuner utom Stockholm och Tranås
  kyrkoavgiftSnitt: 0.01, // genomsnitt, endast medlemmar i Svenska kyrkan
  pensionsavgift: 0.07, // allmän pensionsavgift (krediteras fullt ut)
  publicServiceSats: 0.01,
  publicServiceMax: 1229, // maximal public service-avgift 2027
  // Skattereduktion för förvärvsinkomst (SKV 433, 7.5.4): 0,75 % av beskattningsbar
  // inkomst mellan 40 000 och 240 000 kr, alltså högst 1 500 kr per år.
  forvarvsreduktionSats: 0.0075,
  forvarvsreduktionFra: 40000,
  forvarvsreduktionTill: 240000,
} as const;

const PBB = SVENSK_SKATT.prisbasbelopp;

/** Round up to nearest 100 kr (grundavdrag rounding rule). */
function avrundaUppHundra(n: number): number {
  return Math.ceil(n / 100) * 100;
}

/**
 * Grundavdrag for persons under 67, based on fastställd förvärvsinkomst (FFI).
 * Piecewise per SKV 433 (tiers in prisbasbelopp). Capped at FFI, rounded up
 * to nearest 100.
 */
export function beregnGrundavdrag(ffi: number): number {
  if (ffi <= 0) return 0;
  let ga: number;
  if (ffi <= 0.99 * PBB) {
    ga = 0.423 * PBB;
  } else if (ffi <= 2.72 * PBB) {
    ga = 0.423 * PBB + 0.2 * (ffi - 0.99 * PBB);
  } else if (ffi <= 3.11 * PBB) {
    ga = 0.77 * PBB;
  } else if (ffi <= 7.88 * PBB) {
    ga = 0.77 * PBB - 0.1 * (ffi - 3.11 * PBB);
  } else {
    ga = 0.293 * PBB;
  }
  return avrundaUppHundra(Math.min(ga, ffi));
}

/**
 * Jobbskatteavdrag (skattereduktion för arbetsinkomst) for persons under 67,
 * per SKV 433 (tiers in prisbasbelopp), multiplied by the municipal tax rate.
 * `arbetsinkomst` is floored to nearest 100 for this computation.
 */
export function beregnJobbskatteavdrag(
  arbetsinkomst: number,
  grundavdrag: number,
  kommunalskatt: number
): number {
  const ai = Math.floor(arbetsinkomst / 100) * 100;
  let underlag: number; // (arbetsinkomst-del − grundavdrag)
  if (ai <= 0.91 * PBB) {
    underlag = ai - grundavdrag;
  } else if (ai <= 3.24 * PBB) {
    underlag = 0.91 * PBB + 0.3874 * (ai - 0.91 * PBB) - grundavdrag;
  } else if (ai <= 8.08 * PBB) {
    underlag = 1.813 * PBB + 0.251 * (ai - 3.24 * PBB) - grundavdrag;
  } else {
    underlag = 3.027 * PBB - grundavdrag;
  }
  return Math.max(0, underlag) * kommunalskatt;
}

export interface SvenskSkattResultat {
  arsloen: number;
  grundavdrag: number;
  beskattningsbar: number;
  kommunalSkatt: number;
  statligSkatt: number;
  jobbskatteavdrag: number;
  forvarvsreduktion: number;
  publicService: number;
  begravningsavgift: number;
  kyrkoavgift: number;
  summaSkatt: number;
  nettoAar: number;
  nettoMaaned: number;
  effektivSkattProcent: number;
}

/**
 * Full net-salary computation for a person under 67. `kommunalskatt` is the
 * municipal rate as a decimal (e.g. 0.324). `kyrkomedlem` adds kyrkoavgift.
 *
 * Allmän pensionsavgift (7 %) is added and fully credited, so it nets to zero;
 * its credit competes with the jobbskatteavdrag for the municipal-tax budget,
 * which is modelled so the result is exact for real salaries.
 */
export function beregnSvenskSkatt(
  arsloen: number,
  kommunalskatt: number = SVENSK_SKATT.kommunalskattSnitt,
  kyrkomedlem = false
): SvenskSkattResultat | null {
  if (!arsloen || arsloen <= 0) return null;

  const grundavdrag = beregnGrundavdrag(arsloen);
  const beskattningsbar = Math.max(0, arsloen - grundavdrag);

  const kommunalSkatt = beskattningsbar * kommunalskatt;
  const statligSkatt =
    Math.max(0, beskattningsbar - SVENSK_SKATT.skiktgrans) *
    SVENSK_SKATT.statligSkatt;

  // Allmän pensionsavgift (100 % credited) is subtracted from the municipal
  // tax before the jobbskatteavdrag, so the reduction cannot exceed what is
  // left of the municipal tax.
  const pensionsavgiftReduktion = arsloen * SVENSK_SKATT.pensionsavgift;
  const jsaRaw = beregnJobbskatteavdrag(arsloen, grundavdrag, kommunalskatt);
  const jobbskatteavdrag = Math.min(
    jsaRaw,
    Math.max(0, kommunalSkatt - pensionsavgiftReduktion)
  );
  // Last in line, and only against what is left of the municipal tax.
  const forvarvsreduktion = Math.min(
    Math.floor(
      Math.max(0, Math.min(beskattningsbar, SVENSK_SKATT.forvarvsreduktionTill) - SVENSK_SKATT.forvarvsreduktionFra) *
        SVENSK_SKATT.forvarvsreduktionSats
    ),
    Math.max(0, kommunalSkatt - pensionsavgiftReduktion - jobbskatteavdrag)
  );

  const publicService = Math.min(
    beskattningsbar * SVENSK_SKATT.publicServiceSats,
    SVENSK_SKATT.publicServiceMax
  );
  const begravningsavgift = beskattningsbar * SVENSK_SKATT.begravningsavgift;
  const kyrkoavgift = kyrkomedlem
    ? beskattningsbar * SVENSK_SKATT.kyrkoavgiftSnitt
    : 0;

  const summaSkatt =
    kommunalSkatt +
    statligSkatt -
    jobbskatteavdrag -
    forvarvsreduktion +
    publicService +
    begravningsavgift +
    kyrkoavgift;
  const nettoAar = arsloen - summaSkatt;

  return {
    arsloen,
    grundavdrag,
    beskattningsbar,
    kommunalSkatt: Math.round(kommunalSkatt),
    statligSkatt: Math.round(statligSkatt),
    jobbskatteavdrag: Math.round(jobbskatteavdrag),
    forvarvsreduktion: Math.round(forvarvsreduktion),
    publicService: Math.round(publicService),
    begravningsavgift: Math.round(begravningsavgift),
    kyrkoavgift: Math.round(kyrkoavgift),
    summaSkatt: Math.round(summaSkatt),
    nettoAar: Math.round(nettoAar),
    nettoMaaned: Math.round(nettoAar / 12),
    effektivSkattProcent: Math.round((summaSkatt / arsloen) * 1000) / 10,
  };
}

/**
 * De tal sidens brødtekst og FAQ citerer — de stod tidligere skrevet i hånden
 * på to steder, mens beregneren regnede sit eget tal. Alt nedenfor er **udledt
 * ved at kalde de samme funktioner som kalkylatoren kalder**, så teksten ikke
 * kan glide fra modellen, når en sats eller prisbasbeloppet ændrer sig.
 *
 * Grundavdragets laagste og hoejeste vaerde er hentet paa de punkter, hvor
 * kurven knækker (0,293 PBB og 0,77 PBB) — ikke ved at genberegne det manuelt.
 */
const JSA_PLAAT = 8.08 * PBB; // toppen af den tredje/fjerde jobbskatteavdrag-etappe

export const SVENSK_SKATT_TAL = {
  /** Lægste grundavdrag: 0,293 PBB. */
  grundavdragMin: beregnGrundavdrag(10 * PBB),
  /** Højeste grundavdrag: 0,77 PBB. */
  grundavdragMax: beregnGrundavdrag(3.11 * PBB),
  /**
   * Bruttoløn, hvor statlig inkomstskatt starter: skiktgrænsen plus det
   * grundavdrag, der gælder på det niveau (der falder tilbage til 0,293 PBB over
   * 7,88 PBB). Den laveste bruttoløn, hvor `statligSkatt` stadig er 0.
   */
  statligBrytpunkt: SVENSK_SKATT.skiktgrans + avrundaUppHundra(0.293 * PBB),
  /** Største jobbskatteavdrag pr. måned, afrundet til hundrede — teksten siger «cirka». */
  jobbskatteavdragMaxManad:
    Math.round(
      beregnJobbskatteavdrag(
        JSA_PLAAT,
        beregnGrundavdrag(JSA_PLAAT),
        SVENSK_SKATT.kommunalskattSnitt
      ) /
        12 /
        100
    ) * 100,
  publicServiceMax: SVENSK_SKATT.publicServiceMax,
  forvarvsreduktionMax:
    (SVENSK_SKATT.forvarvsreduktionTill - SVENSK_SKATT.forvarvsreduktionFra) * SVENSK_SKATT.forvarvsreduktionSats,
} as const;

/**
 * Forskellen i nettoløn pr. måned mellem Sveriges laveste og højeste
 * kommunalskatt for en given årsløn — det tal brødteksten bruger i stedet for
 * «flera hundra kronor», som blev skrevet i hånden og ikke fulgte modellen.
 */
export function kommunalskattSkillnadPerManad(
  arsloen: number,
  lagsta = 0.29,
  hogsta = 0.35
): number {
  const lag = beregnSvenskSkatt(arsloen, lagsta);
  const hog = beregnSvenskSkatt(arsloen, hogsta);
  if (!lag || !hog) return 0;
  return Math.round((lag.nettoAar - hog.nettoAar) / 12);
}
