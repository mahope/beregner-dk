/**
 * Aldersopsparing 2026 — hvor meget må du indbetale, og hvad får du ud?
 *
 * Hvert tal i modulet er læst direkte af kilden under `ALDERSOPSPARING_KILDER`
 * den 23. december 2026. Der er ingen regel, der er beregnet eller gættet:
 * beløbsgrænserne er fastsatte beløb, PAL-satsen er den sats pensionsselskabet
 * selv beregner og indbetaler, og afgifterne på overindbetaling er skat.dk's
 * egne procentsatser.
 *
 * Den vigtigste regel at have med er den, folk søger sig til og ikke finder:
 * **der er intet fradrag ved indbetaling.** «aldersopsparing skattefradrag» er
 * en selvstændig søgeforespørgsel, hvis svar er nej — pengene indbetales
 * allerede beskattet, og skattefordelen kommer først ved udbetalingen, der er
 * skatte- og afgiftsfri. Modulet siger det i brysttone, og siden citerer det.
 *
 * Projektionen (`beregnAldersopsparing`) er ren aritmetik på de satser, der
 * står ovenfor. Den viser afkastet både før og efter PAL-skat, så
 * «aldersopsparing skat af afkast» får et tal i stedet for et flueøje, og
 * sidste linje er beløbet, der faktisk kommer ud — udbetalt skattefrit.
 */

import { satserFor } from "./satser";

export const ALDERSOPSPARING_KILDER = {
  // The two skat.dk pages below still quote 2026 on 2 January 2027.
  beloebsgraenser2027: {
    url: satserFor(2027).aldersopsparing.source,
    beskrivelse: `Skatteministeriet, beløbsgrænser for 2027: ${satserFor(2027).aldersopsparing.grundbeloeb.toLocaleString("da-DK")} kr. for alle og ${satserFor(2027).aldersopsparing.hoejtBeloeb.toLocaleString("da-DK")} kr., når du har højst 7 år til folkepensionsalderen`,
  },
  beloebsgraenser: {
    url: "https://skat.dk/borger/pension-og-efterloen/aldersopsparing-og-aldersforsikring",
    beskrivelse: "«Alle kan indbetale grundbeløbet på 9.900 kr. i 2026 (9.400 kr. i 2025)» og «Når du har maks. 7 år til din folkepensionsalder, kan du indbetale 64.200 kr. i 2026 (61.200 kr. i 2025)»",
  },
  beloebsgraenserDrift: {
    url: "https://info.skat.dk/data.aspx?oid=2090384",
    beskrivelse: "(C.A.10.2.6.3.3.1): «Beløbsgrænsen på 9.900 kr.» (PBL § 16, stk. 1) og «Beløbsgrænsen på 64.200 kr. (2025: 61.200 kr.)» (PBL § 16, stk. 2), satser for 2026",
  },
  afgift: {
    url: "https://info.skat.dk/data.aspx?oid=2090385",
    beskrivelse: "Den juridiske vejledning, C.A.10.2.6.3.3.2, hentet 20. december 2026. Almindelig overindbetaling og diskvalifikation.",
  },
  afkast: {
    url: "https://info.skat.dk/data.aspx?oid=2090375",
    beskrivelse: "(C.A.10.2.6.1.1): «Afkastet af aldersforsikring og -opsparing beskattes efter PAL med 15,3 pct.», og skat.dk: «Du betaler hvert år 15,3 % i skat af renterne (afkastet) af din aldersopsparing»",
  },
  udbetaling: {
    url: "https://info.skat.dk/data.aspx?oid=2090377",
    beskrivelse: "(C.A.10.2.6.1.3): aldersopsparing kan aftales udbetalt som engangsydelse, delvise udbetalinger eller rater; udbetalingen skal være påbegyndt senest første policedag 20 år efter pensionsudbetalingsalderen",
  },
  pensionsudbetalingsalder: {
    url: "https://info.skat.dk/data.aspx?oid=2048232",
    beskrivelse: "PBL § 1 a, pensionsudbetalingsalder og overgangsregler, hentet 20. december 2026",
  },
} as const;

export const ALDERSOPSPARING_2026 = {
  verifiedAt: "2026-12-23",

  /** Grundbeløbet alle kan indbetale afgiftsfrit (2026, fra `src/lib/satser/2026.ts`). */
  grundbeloeb: satserFor(2026).aldersopsparing.grundbeloeb,
  /** Det forhøjede beløb fra det syvende indkomstår før folkepensionsalderen. */
  hoejtBeloeb: satserFor(2026).aldersopsparing.hoejtBeloeb,
  /** Antal år til folkepensionsalderen, hvor det høje beløb slår til. */
  hoejtBeloebAar: 7,

  /** PAL-skat på afkastet. Pensionsselskabet beregner og indbetaler den. */
  palSats: 0.153,
  /** Afgift af indbetaling over den grænse, du er omfattet af. */
  afgiftOverGraense: 0.2,
  /** Afgift over grundbeløbet, når 10-års-reglen har taget retten til den høje grænse (PBL § 25 A). */
  afgiftTiAarsReglen: 0.4,
  /** Afgift, når det overskydende flyttes til fx en ratepension senest året efter (PBL § 25 A, stk. 8). */
  afgiftVedOverfoersel: 0.04,

  /** År efter pensionsudbetalingsalderen, hvor udbetaling senest skal begynde. */
  senesteUdbetalingEfterAlderAar: 20,
  /** Skattekoden SKAT registrerer ordningen med. */
  skattekode: "33",
} as const;

/**
 * Aldersopsparingen giver intet fradrag ved indbetaling. Konstanten er med, for
 * at undgå at nogen senere skriver en formel, der indfører et.
 */
export const ALDERSOPSPARING_FRADRAG = 0;

/**
 * Pensionsudbetalingsalderen for en ordning oprettet 1. januar 2018 eller
 * senere. Alderen stiger i halve år i de tidligste årgange, fordi
 * folkepensionsalderen ikke flyttede sig med hele år dengang.
 */
export interface PensionsudbetalingsalderKohort {
  fra: string;
  til: string | null;
  alderTekst: string;
}

export const PENSIONSUDBETALINGSALDER: readonly PensionsudbetalingsalderKohort[] = [
  { fra: "Før 1. januar 1959", til: null, alderTekst: "60 år" },
  { fra: "1. januar 1959", til: "30. juni 1959", alderTekst: "60 ½ år" },
  { fra: "1. juli 1959", til: "31. december 1959", alderTekst: "61 år" },
  { fra: "1. januar 1960", til: "30. juni 1960", alderTekst: "61 ½ år" },
  { fra: "1. juli 1960", til: "31. december 1962", alderTekst: "64 år" },
  { fra: "1. januar 1963", til: "31. december 1966", alderTekst: "65 år" },
  { fra: "1. januar 1967", til: "31. december 1970", alderTekst: "66 år" },
  { fra: "1. januar 1971", til: null, alderTekst: "67 år (kan ændres)" },
] as const;

export interface AldersopsparingInput {
  /** Hele indkomstår til din folkepensionsalder, beregnet af `aarTilFolkepension`. */
  aarTilFolkepension: number;
  /** Hvad du har planlagt at indbetale om året. */
  aarligIndbetaling: number;
  /** Antal år du vil indbetale — højst antal år til folkepensionsalderen. */
  antalAar: number;
  /** Forventet årligt afkast før skat, i procent. */
  afkastPct: number;
  /** Satsår for beløbsgrænserne, standard 2026. */
  aar?: number;
}

export interface AldersopsparingResultat {
  /** Beløbsgrænsen du er omfattet af i år: 9.900 eller 64.200 kr. */
  beloebsGraense: number;
  /** Om du er kommet ind i det syvende år før folkepensionsalderen. */
  hoejtBeloeb: boolean;
  /** År til det høje beløb slår til. 0 når det allerede er slået til. */
  aarTilHoejtBeloeb: number;
  /** Den del af indbetalingen, der passer inden for grænsen. */
  indenforGraense: number;
  /** Den del af indbetalingen, der er over grænsen. */
  overGraense: number;
  /** Afgiften SKAT opkræver af indbetalingen over grænsen. */
  afgift: number;
  /** Afgift via årsopgørelsen for hele perioden, uden træk på kontoen. */
  samletAfgift: number;
  /** Alt der er indbetalt over perioden. */
  samletIndbetaling: number;
  /** Afkastet før PAL-skat over hele perioden. */
  samletAfkastFoerSkat: number;
  /** PAL-skatten af afkastet, trukket år for år. */
  samletPalSkat: number;
  /** Afkastet efter PAL-skat. */
  samletAfkastEfterSkat: number;
  /** Hvad der står på kontoen, når indbetalingen stopper. */
  saldo: number;
  /** Hvad SKAT udbetaler skatte- og afgiftsfrit. */
  udbetalingSkattefri: number;
}

/**
 * Hvor meget der må indbetales afgiftsfrit i år, afhængigt af år til
 * folkepensionsalderen: grundbeløbet op til det syvende år før, derefter det
 * forhøjede beløb.
 */
export function beloebsGraenseFor(
  aarTilFolkepension: number,
  aar = 2026
): {
  beloeb: number;
  hoejt: boolean;
} {
  const { grundbeloeb, hoejtBeloeb } = satserFor(aar).aldersopsparing;
  if (aarTilFolkepension <= ALDERSOPSPARING_2026.hoejtBeloebAar) {
    return { beloeb: hoejtBeloeb, hoejt: true };
  }
  return { beloeb: grundbeloeb, hoejt: false };
}

/**
 * År til din folkepensionsalder, målt i indkomstår.
 *
 * Reglen er opgivet i kalenderår, ikke på din fødselsdag: skat.dk skriver at du
 * kan indbetale 64.200 kr. i 2026, «hvis du når folkepensionsalderen i 2033» —
 * altså 2026 + 7. Den danske regel kender ikke fødselsdage, kun indkomstår, så
 * forskellen skal regnes på årstal.
 */
export function aarTilFolkepension(folkepensionsalderDato: Date, iDag: Date): number {
  return Math.max(0, folkepensionsalderDato.getFullYear() - iDag.getFullYear());
}

/**
 * Simulerer indbetalingen år for år: indskuddet lægges til ved årets start, og
 * PAL-skatten trækkes af årets afkast ved årets slut — det forløb
 * pensionsselskabet selv bruger, når det beregner og indbetaler skatten for
 * kunden.
 *
 * Begge almindelige beløbsgrænser følger PBL § 25 A, stk. 5.
 * Beregningen forudsætter, at 10-års-reglen ikke gælder.
 */
export function beregnAldersopsparing(
  input: AldersopsparingInput
): AldersopsparingResultat {
  const aarTilFolkepension = Math.max(0, Math.round(input.aarTilFolkepension));
  const antalAar = Math.max(0, Math.round(input.antalAar));
  const aarligIndbetaling = Math.max(0, input.aarligIndbetaling);
  const afkastPct = Math.max(0, input.afkastPct);

  const startAar = input.aar ?? 2026;
  const { beloeb, hoejt } = beloebsGraenseFor(aarTilFolkepension, startAar);
  const indenforGraense = Math.min(aarligIndbetaling, beloeb);
  const overGraense = Math.max(0, aarligIndbetaling - beloeb);
  const afgift = overGraense * ALDERSOPSPARING_2026.afgiftOverGraense;
  let samletAfgift = 0;

  let saldo = 0;
  let samletIndbetaling = 0;
  let samletAfkastFoerSkat = 0;
  let samletPalSkat = 0;

  for (let aar = 0; aar < antalAar; aar++) {
    const graense = beloebsGraenseFor(aarTilFolkepension - aar, startAar + aar);
    samletAfgift += Math.max(0, aarligIndbetaling - graense.beloeb) * ALDERSOPSPARING_2026.afgiftOverGraense;
    saldo += aarligIndbetaling;
    samletIndbetaling += aarligIndbetaling;

    const afkastFoerSkat = saldo * (afkastPct / 100);
    const palSkat = afkastFoerSkat * ALDERSOPSPARING_2026.palSats;

    saldo += afkastFoerSkat - palSkat;
    samletAfkastFoerSkat += afkastFoerSkat;
    samletPalSkat += palSkat;
  }

  return {
    beloebsGraense: beloeb,
    hoejtBeloeb: hoejt,
    aarTilHoejtBeloeb: hoejt ? 0 : aarTilFolkepension - ALDERSOPSPARING_2026.hoejtBeloebAar,
    indenforGraense,
    overGraense,
    afgift,
    samletAfgift,
    samletIndbetaling,
    samletAfkastFoerSkat,
    samletPalSkat,
    samletAfkastEfterSkat: samletAfkastFoerSkat - samletPalSkat,
    saldo,
    udbetalingSkattefri: saldo,
  };
}

/**
 * Hvad det samme afkast ville have givet i fri opsparing, efter skat med den
 * marginalskat brugeren angiver. Det er den sammenligning, der afgør om
 * aldersopsparing er noget værd, og den er med fordi folk søger på
 * «aldersopsparing skat af afkast» og forventer et tal, ikke en passus.
 *
 * Fri opsparing beskattes af afkastet med marginalskatten, aldersopsparing med
 * 15,3 % — derfor er resultatet ikke et løfte om et beløb, men et gentaget
 * mønster: jo højere marginalskat du har, jo bedre klarer aldersopsparingen sig.
 *
 * Afgiften af indbetalinger over grænsen betales ved siden af kontoen, så den
 * indgår ikke i saldoen og skal trækkes fra her. Ellers kan fortegnet blive
 * forkert.
 */
export function sammenlignFriOpsparing(
  saldoAldersopsparing: number,
  aarligIndbetaling: number,
  afkastPct: number,
  antalAar: number,
  marginalskatPct: number,
  samletAfgift: number
): { saldoFri: number; forskel: number } {
  const marginalskat = Math.max(0, marginalskatPct) / 100;
  const aarlig = Math.max(0, aarligIndbetaling);

  let saldo = 0;
  for (let aar = 0; aar < Math.max(0, Math.round(antalAar)); aar++) {
    saldo += aarlig;
    saldo += saldo * (afkastPct / 100) * (1 - marginalskat);
  }

  return {
    saldoFri: saldo,
    forskel: saldoAldersopsparing - samletAfgift - saldo,
  };
}
