import { SATSER_2026 } from "./satser-2026";

/**
 * Sitets ene skattemotor for dansk indkomstskat.
 *
 * Alle beregnere, der viser en nettoløn (løn efter skat, brutto/netto,
 * skatteprocent, topskat, barsel/dagpenge-estimater) og `/api/v1/loen` kalder
 * `beregnSkat`, så sitet kun kan vise én nettoløn for samme input.
 *
 * Opgørelsen følger personskatteloven og ligningsloven:
 *
 * - AM-bidrag (8 %) af lønnen efter arbejdsgiveradministreret pension.
 * - Beskæftigelses- og jobfradrag regnes af arbejdsindkomsten FØR AM-bidrag
 *   (LL § 9 J og § 9 K). Pensionsbidraget tæller med i arbejdsindkomsten.
 * - Bundskat af personlig indkomst minus personfradrag. De ligningsmæssige
 *   fradrag (beskæftigelses- og jobfradrag) trækkes IKKE fra her (PSL § 6).
 * - Kommune- og kirkeskat af skattepligtig indkomst (personlig indkomst minus
 *   ligningsmæssige fradrag) minus personfradrag.
 * - Uudnyttet personfradrag i kommuneskatten modregnes i de statslige skatter
 *   (PSL § 10, stk. 3).
 * - Mellem-, top- og toptopskat af personlig indkomst over grænserne.
 * - Skatteloftet (PSL § 19): bundskat + mellemskat + kommuneskat over loftet
 *   giver et nedslag i mellemskatteprocenten. Kirkeskat indgår ikke.
 *
 * Kapitalindkomst, ekstra beskæftigelsesfradrag for enlige forsørgere og
 * seniorer samt andre fradrag er ikke med. Beregningerne er vejledende.
 */

/** De satser motoren skal bruge. `SATSER_2026` opfylder typen. */
export interface SkatteSatser {
  amBidrag: number;
  bundskat: number;
  mellemskat: number;
  mellemskatGraense: number;
  topskat: number;
  topskatGraense: number;
  topTopskat: number;
  topTopskatGraense: number;
  personfradrag: number;
  beskaeftigelsesfradragPct: number;
  beskaeftigelsesfradragMax: number;
  jobfradragPct: number;
  jobfradragBundgraense: number;
  jobfradragMax: number;
  skatteloft: number;
}

export interface SkatInput {
  /** Årlig bruttoløn før AM-bidrag og før arbejdsgiveradministreret pension. */
  bruttoloen: number;
  /** Kommuneskat som brøk (0,25 = 25 %). */
  kommuneskat: number;
  /** Kirkeskat som brøk. 0 eller udeladt for ikke-medlemmer. */
  kirkeskat?: number;
  /**
   * Del af bruttolønnen, der indbetales til arbejdsgiveradministreret pension
   * (kr. pr. år). Beskattes ikke nu, men tæller med i grundlaget for
   * beskæftigelses- og jobfradrag.
   */
  pensionsbidrag?: number;
  /**
   * Offentlige ydelser pr. år uden AM-bidrag (dagpenge, barselsdagpenge, SU).
   * Personlig indkomst, men ikke arbejdsindkomst.
   */
  ydelser?: number;
}

export interface Skattebrutto {
  bruttoAar: number;
  pensionsbidrag: number;
  amBidrag: number;
  /** Løn efter pension og AM-bidrag (uden ydelser). */
  indkomstEfterAm: number;
  /** Personlig indkomst: løn efter pension og AM plus ydelser. */
  personligIndkomst: number;
  beskFradrag: number;
  jobFradrag: number;
  /** Grundlag for bundskat: personlig indkomst minus personfradrag. */
  bundGrundlag: number;
  /** Grundlag for kommune- og kirkeskat (skattepligtig indkomst minus personfradrag). */
  skattepligtig: number;
  bundSkat: number;
  kommuneSkat: number;
  kirkeSkat: number;
  mellemSkat: number;
  /** Nedslag i mellemskatteprocenten efter skatteloftet (brøk, 0 hvis intet). */
  skatteloftNedslag: number;
  topSkat: number;
  topTopSkat: number;
  /** AM-bidrag plus alle skatter. */
  samletSkat: number;
  /** Effektiv skattesats i procent (samlet skat / brutto). */
  effektivSkat: number;
  /** Udbetalt pr. år: bruttoløn minus pension minus samlet skat plus ydelser. */
  nettoAar: number;
  betalerMellemskat: boolean;
  betalerTopskat: boolean;
}

const ikkeNegativ = (n: number | undefined) =>
  typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0;

/**
 * Regner hele skatteopgørelsen for et år. `null`, hvis der hverken er en
 * positiv løn eller positive ydelser.
 */
export function beregnSkat(
  input: SkatInput,
  satser: SkatteSatser = SATSER_2026
): Skattebrutto | null {
  const brutto = input.bruttoloen;
  if (typeof brutto !== "number" || !Number.isFinite(brutto) || brutto < 0) return null;
  const ydelser = ikkeNegativ(input.ydelser);
  if (brutto <= 0 && ydelser <= 0) return null;

  const komPct = ikkeNegativ(input.kommuneskat);
  const kirPct = ikkeNegativ(input.kirkeskat);
  const pensionsbidrag = Math.min(ikkeNegativ(input.pensionsbidrag), brutto);

  const amPligtig = brutto - pensionsbidrag;
  const amBidrag = amPligtig * satser.amBidrag;
  const indkomstEfterAm = amPligtig - amBidrag;
  const personligIndkomst = indkomstEfterAm + ydelser;

  // Arbejdsindkomst før AM-bidrag, inkl. arbejdsgiveradministreret pension.
  const arbejdsindkomst = brutto;
  const beskFradrag = Math.min(
    arbejdsindkomst * satser.beskaeftigelsesfradragPct,
    satser.beskaeftigelsesfradragMax
  );
  const jobFradrag = Math.min(
    Math.max(0, arbejdsindkomst - satser.jobfradragBundgraense) * satser.jobfradragPct,
    satser.jobfradragMax
  );

  const pf = satser.personfradrag;
  const bundGrundlag = Math.max(0, personligIndkomst - pf);
  const skattepligtigIndkomst = Math.max(0, personligIndkomst - beskFradrag - jobFradrag);
  const skattepligtig = Math.max(0, skattepligtigIndkomst - pf);

  const kommuneSkat = skattepligtig * komPct;
  const kirkeSkat = skattepligtig * kirPct;

  const skatteloftNedslag = Math.max(
    0,
    Math.min(satser.mellemskat, satser.bundskat + satser.mellemskat + komPct - satser.skatteloft)
  );
  let bundSkat = bundGrundlag * satser.bundskat;
  let mellemSkat =
    Math.max(0, personligIndkomst - satser.mellemskatGraense) *
    (satser.mellemskat - skatteloftNedslag);
  let topSkat = Math.max(0, personligIndkomst - satser.topskatGraense) * satser.topskat;
  let topTopSkat = Math.max(0, personligIndkomst - satser.topTopskatGraense) * satser.topTopskat;

  // PSL § 10, stk. 3: skatteværdien af personfradrag, der ikke kan udnyttes i
  // kommune- og kirkeskatten, modregnes i bundskat, mellemskat og topskat.
  const uudnyttetPf = Math.max(0, pf - skattepligtigIndkomst);
  let modregning = uudnyttetPf * (komPct + kirPct);
  const modregn = (skat: number) => {
    const fra = Math.min(skat, modregning);
    modregning -= fra;
    return skat - fra;
  };
  bundSkat = modregn(bundSkat);
  mellemSkat = modregn(mellemSkat);
  topSkat = modregn(topSkat);
  topTopSkat = modregn(topTopSkat);

  const samletSkat =
    amBidrag + bundSkat + kommuneSkat + kirkeSkat + mellemSkat + topSkat + topTopSkat;
  const indkomstIAlt = brutto + ydelser;
  return {
    bruttoAar: brutto,
    pensionsbidrag,
    amBidrag,
    indkomstEfterAm,
    personligIndkomst,
    beskFradrag,
    jobFradrag,
    bundGrundlag,
    skattepligtig,
    bundSkat,
    kommuneSkat,
    kirkeSkat,
    mellemSkat,
    skatteloftNedslag,
    topSkat,
    topTopSkat,
    samletSkat,
    effektivSkat: indkomstIAlt > 0 ? (samletSkat / indkomstIAlt) * 100 : 0,
    nettoAar: indkomstIAlt - pensionsbidrag - samletSkat,
    betalerMellemskat: personligIndkomst > satser.mellemskatGraense,
    betalerTopskat: personligIndkomst > satser.topskatGraense,
  };
}

/**
 * Finder den bruttoløn der giver en ønsket nettoløn, via binær søgning.
 * Bruges af BruttoNettoBeregner (netto → brutto).
 */
export function findBruttoFraNetto(
  oensketNettoAar: number,
  komPct: number,
  kirPct: number,
  satser: SkatteSatser = SATSER_2026
): number {
  let low = oensketNettoAar;
  let high = oensketNettoAar * 3;

  for (let i = 0; i < 100; i++) {
    const mid = (low + high) / 2;
    const svar = beregnSkat({ bruttoloen: mid, kommuneskat: komPct, kirkeskat: kirPct }, satser);
    if (svar === null) return oensketNettoAar;
    const netto = svar.nettoAar;
    if (Math.abs(netto - oensketNettoAar) < 1) return mid;
    if (netto < oensketNettoAar) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
