/**
 * Danish tax and benefit rates for 2027.
 *
 * Every value was read in the official source on 2026-11-28 (see the
 * `source`/`verifiedAt` fields and `docs/satser-aarsskifte.md`). Values the
 * ministries have not published yet repeat the 2026 value and are listed in
 * `foreloebige`; the calculators that show them render `ForeloebigSats`.
 */
import { SATSER_2026_DATA as F } from "./2026";
import type { DanskeSatser } from "./types";

const SVMN = "https://svmn.dk/tal-og-metode/satser";
const VERIFICERET = "2026-11-28";
/** VEJ nr. 10295 af 16/11-2026, satser på arbejdsløshedsforsikringens område 2027. */
const VEJ_A_KASSE = "https://www.retsinformation.dk/eli/retsinfo/2026/10295";
/** VEJ nr. 10334 af 25/11-2026, regulering pr. 1/1-2027 (boligstøtte, folkepension, børnetilskud, børnebidrag). */
const VEJ_BM = "https://www.retsinformation.dk/eli/retsinfo/2026/10334";

/** Førtidspension, tidlig pension, fleksjob and fratrædelse were read on this day. */
const JOB_YDELSER_VERIFICERET = "2026-11-29";

const REFORM =
  "Skattereformaftalen af 12/11-2026 vil ændre beløbet, men loven var ikke vedtaget 28/11-2026. Tallet er gældende lov (PSL § 20-listen).";

export const SATSER_2027_DATA: DanskeSatser = {
  aar: 2027,
  skat: {
    ...F.skat,
    // PSL § 20-listen for 2027 (svmn.dk, 18/11-2026). Satserne er uændrede.
    mellemskatGraense: 659900,
    topskatGraense: 800500,
    topTopskatGraense: 2668200,
    personfradrag: 55700,
    beskaeftigelsesfradragMax: 65200,
    jobfradragBundgraense: 242100,
    jobfradragMax: 3200,
    // svmn.dk, kommuneskatter: gennemsnitsprocenten i 2027, tabel 1 og 2.
    kommuneskatSnit: 0.25067,
    kirkeskatSnit: 0.00635,
    kirkeskatSnitMedlemmer: 0.00871,
    aktieProgressionsgraense: 89600,
    askLoft: 179300,
    arveBundfradrag: 403700,
    gaveBundfradragNaer: 83000,
    gaveBundfradragSvigerboern: 29000,
    // Søskende i nærmeste familie fra 1/1-2027 (læst 2026-11-28):
    // https://skm.dk/media/apqahpml/faktaark-9-boafgift.pdf (arv) og
    // https://skat.dk/borger/gaver-gevinster-og-legater/gaver-saa-meget-maa-du-give (gaver).
    soeskendeNaerKreds: true,
    // BEK nr. 1008 af 17/11-2026 §§ 1-2: 2026-forhøjelsen udløber.
    koerselSatsLav: 2.44,
    koerselSatsHoej: 1.22,
    koerselYderkommuneSats: 2.7,
    // skat.dk, beregn dit kørselsfradrag (2027) og svmn.dk, ligningsloven § 9 C, stk. 4.
    koerselEkstraFradragMax: 15400,
    koerselEkstraIndkomstGraense: 401500,
    koerselEkstraAftrapningFra: 351500,
    ratepensionMax: 70700,
    aldersopsparingMax: 10200,
  },
  skatKilder: {
    verifiedAt: VERIFICERET,
    personskatteloven: `${SVMN}/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven`,
    beloebsgraenser: `${SVMN}/regulering-af-beloebsgraenser/beloebsgraenser-i-skattelovgivningen-der-reguleres-efter-personskattelovens-20-2026-2027`,
    ligningsloven: `${SVMN}/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven`,
    gennemsnit: `${SVMN}/statistik-i-kommunerne/kommuneskatter-gennemsnitsprocenten-i-2027`,
    befordring: "https://www.retsinformation.dk/eli/lta/2026/1008",
    koerselsfradrag: "https://skat.dk/borger/fradrag/koerselsfradrag/beregn-dit-koerselsfradrag",
  },
  // Barsels- og sygedagpengenes højeste sats reguleres første mandag i januar,
  // og 2027-satsen var ikke offentliggjort 28/11-2026 (borger.dk viser 2026).
  barsel: { ...F.barsel, verifiedAt: VERIFICERET },
  su: {
    ...F.su,
    verifiedAt: VERIFICERET,
    // su.dk's 2027-satser (offentliggjort 3/11-2026).
    parentalIncomeYear: 2025,
    udeboende: 7608,
    homewardBase: 1182,
    homewardMaximum: 3280,
    homewardMaximumSupplement: 2098,
    homewardLegacy: 3782,
    parentalIncome: {
      maxSupplementAtOrBelow: 431757,
      noSupplementAtOrAbove: 730669,
      siblingUnder18Deduction: 44335,
    },
    youthLegacy18To19Base: 1683,
    youthAway18To19Base: 4881,
    singleParentSupplement: 7608,
    singleParentSupplementSharedHome: 3039,
    disabilitySupplement: { videregaaende: 10821, erhverv: 6786 },
    freeAllowance: {
      youthWithSu: 15741,
      videregaaendeWithSu: 21351,
      enrolledWithoutSu: 24282,
      notStudying: 46737,
      disabilityMonth: 4035,
      childUnder18Annual: 35119,
    },
    loan: {
      ...F.su.loan,
      ordinaryMonthly: 3892,
      parentMonthly: 1947,
      combinedMonthly: 5839,
      finalMonthly: 10041,
      abroadTotal: 132269,
    },
  },
  boligstoette: {
    ...F.boligstoette,
    verifiedAt: VERIFICERET,
    sources: { ...F.boligstoette.sources, officialRates: VEJ_BM },
    // VEJ 10334 tabel 1 og 2: maksimal årlig boligsikring 51.360 kr. og
    // boligydelse 61.356 kr., forhøjet 25 % ved fire eller flere børn.
    maximumMonthly: {
      nonPensioner: { noChildren: 1194, oneToThreeChildren: 4280, fourPlusChildren: 5350 },
      newDisabilityPension: { noChildren: 4280, oneToThreeChildren: 4280, fourPlusChildren: 5350 },
      oldPension: { noChildren: 5113, oneToThreeChildren: 5113, fourPlusChildren: 6391 },
    },
    wealth: {
      ...F.boligstoette.wealth,
      nonPensioner: { noEffect: 913500, tenPercent: 1827100 },
      pensioner: { noEffect: 1091100, tenPercent: 2182300 },
    },
  },
  rentefradrag: { ...F.rentefradrag, sourcesVerifiedAt: VERIFICERET },
  skattefradrag: {
    ...F.skattefradrag,
    verifiedAt: VERIFICERET,
    sources: {
      ...F.skattefradrag.sources,
      // Ligningslovens satsark er primærkilden for BoligJobordningen (§ 8 V).
      haandvaerkerfradrag: `${SVMN}/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven`,
      servicefradrag: `${SVMN}/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven`,
    },
    velgoerenhedVerifiedAt: VERIFICERET,
    haandvaerkerMax: 9200,
    servicefradragMax: 18800,
    velgoerenhedMax: 20500,
  },
  dagpenge: {
    ...F.dagpenge,
    source: VEJ_A_KASSE,
    verifiedAt: VERIFICERET,
    fuldtid: 22515,
    deltid: 15010,
    dimittendFuldtidMedForsorgerpligt: 18462,
    dimittendDeltidMedForsorgerpligt: 12308,
    dimittendFuldtidUdenForsorgerpligt: 16098,
    dimittendDeltidUdenForsorgerpligt: 10732,
    gaDag: 1039,
    gaDagHalv: 520,
    beskaeftigelsestillaeg: 26761,
    indkomstkrav: 294948,
    efterloenPraemiePortion: { full: 16211, part: 10807 },
  },
  sygedagpenge: { ...F.sygedagpenge, verifiedAt: VERIFICERET },
  folkepension: {
    source: VEJ_BM,
    verifiedAt: VERIFICERET,
    // VEJ 10334 tabel 12.
    grundbeloeb: 7729,
    tillaeg: { enlig: 8943, samlevende: 4576 },
    iAlt: { enlig: 16672, samlevende: 12305 },
    // Tabel 14: fradragsbeløb plus den midlertidige forhøjelse (§ 49 c), og
    // bortfald, hvor nedsættelsen har spist hele det årlige tillæg. Det giver
    // borger.dk's tal (100.800 / 448.100 og 201.900 / 545.100 / 373.500).
    indkomstgraenser: {
      enlig: { nedsaetningOver: 100800, bortfaldOver: 448100, pct: 0.309 },
      samlevendeMedPensionist: { nedsaetningOver: 201900, bortfaldOver: 545100, pct: 0.16 },
      samlevendeUdenPensionist: { nedsaetningOver: 201900, bortfaldOver: 373500, pct: 0.32 },
    },
    samleverAndelMedRegel: 0.46,
  },
  boerneydelse: {
    ...F.boerneydelse,
    verifiedAt: VERIFICERET,
    alder0til2: 5478,
    alder3til6: 4332,
    alder7til14: 3408,
    alder15til17: 1136,
    aftrapningGraense: 989100,
  },
  barnetilskud: {
    source: VEJ_BM,
    verifiedAt: VERIFICERET,
    // VEJ 10334 tabel 17, kr. pr. kvartal.
    ordinaert: 1786,
    ekstra: 1820,
    saerligtGrundbeloeb: 4566,
    saerligtTillaeg: 591,
    flerboern: 2949,
  },
  boernebidrag: {
    ...F.boernebidrag,
    source: VEJ_BM,
    verifiedAt: VERIFICERET,
    // VEJ 10334 tabel 18.
    grundbeloebMaaned: 1522,
    tillaegMaaned: 197,
  },
  boligsikring: {
    source: VEJ_BM,
    verifiedAt: VERIFICERET,
    // VEJ 10334 tabel 2.
    indkomstGraense: 173_500,
    indkomstGraensePrBarn: 45_700,
    mindstEgenbetaling: 29_200,
    maksBoligsikring: 51_360,
    maksHusleje: 97_300,
    formueGraenseLav: 913_500,
    formueGraenseHoej: 1_827_100,
    minimumsBeloeb: 3_768,
  },
  aldersopsparing: {
    source: `${SVMN}/regulering-af-beloebsgraenser/beloebsgraenser-i-skattelovgivningen-der-reguleres-efter-personskattelovens-20-2026-2027`,
    verifiedAt: VERIFICERET,
    grundbeloeb: 10200,
    hoejtBeloeb: 66000,
  },
  // Elafgiften er 0,8 øre/kWh til og med 31/12-2027 (lov nr. 1775 af 29/12-2025).
  energi: { ...F.energi, verifiedAt: VERIFICERET },
  // VEJ 10334 tabel 5 og 6.
  foertidspension: {
    ...F.foertidspension,
    source: VEJ_BM,
    verifiedAt: JOB_YDELSER_VERIFICERET,
    fuldEnlig: 270_324,
    fuldSamlevende: 229_776,
    fradragPartnerIkkePensionist: 306_084,
    maksPartnerPensionist: 474_800,
    maksPartnerIkkePensionist: 314_000,
    fradragEnlig: 96_500,
    fradragSamlevende: 153_300,
  },
  // VEJ 10334 tabel 20 og 21.
  tidligPension: {
    ...F.tidligPension,
    source: VEJ_BM,
    verifiedAt: JOB_YDELSER_VERIFICERET,
    maanedsbeloeb: 15_986,
    bundfradragArbejde: 29_000,
    bundfradragPensionsformue: 121_200,
  },
  // STAR's satsvejledning for 2027 var ikke udkommet 29/11-2026. Maksimum følger
  // af § 123, stk. 1: 98 % af den højeste dagpengesats for 2027 (22.515 kr.,
  // VEJ 10295). Lønindtægtsgrænsen er 2026-beløbet og markeret som foreløbig.
  fleksjob: {
    ...F.fleksjob,
    source: VEJ_A_KASSE,
    verifiedAt: JOB_YDELSER_VERIFICERET,
    maksTilskudMaaned: 22_065,
  },
  fratraedelse: { ...F.fratraedelse, verifiedAt: JOB_YDELSER_VERIFICERET },
  // svmn.dk, "Kommuneskatteændringer i 2027" (26/10-2026). Alle andre kommuner er uændrede.
  kommuneAendringer: {
    source: `${SVMN}/statistik-i-kommunerne/kommuneskatteaendringer-i-2027`,
    verifiedAt: VERIFICERET,
    aendringer: {
      Frederikssund: { kommuneskat: -0.1 },
      Gentofte: { kommuneskat: -0.1, kirkeskat: 0.02 },
      Gladsaxe: { kommuneskat: -0.1 },
      Hørsholm: { kommuneskat: 0.7, kirkeskat: 0.02 },
      Fredensborg: { kommuneskat: 0.6 },
      Holstebro: { kommuneskat: 0.5 },
      Odder: { kommuneskat: 0.5 },
      Kalundborg: { kommuneskat: 0.4 },
      Morsø: { kommuneskat: 0.25 },
      Viborg: { kommuneskat: 0.2 },
      Hjørring: { kommuneskat: 0.09 },
      Rudersdal: { kirkeskat: -0.01 },
      Ærø: { kirkeskat: 0.13 },
      Helsingør: { kirkeskat: 0.11 },
      Ballerup: { kirkeskat: 0.05 },
      "Lyngby-Taarbæk": { kirkeskat: 0.02 },
    },
  },
  foreloebige: [
    { sti: "skat.mellemskatGraense", art: "afventer-lov", grund: REFORM },
    { sti: "skat.aktieProgressionsgraense", art: "afventer-lov", grund: REFORM },
    { sti: "skat.askLoft", art: "afventer-lov", grund: REFORM },
    {
      sti: "barsel.maxWeeklyRate",
      art: "ikke-offentliggjort",
      grund: "Beskæftigelsesministeriet offentliggør 2027-satsen i december 2026. Den gælder fra 4/1-2027.",
    },
    {
      sti: "barsel.maxHourlyRate",
      art: "ikke-offentliggjort",
      grund: "Beskæftigelsesministeriet offentliggør 2027-satsen i december 2026. Den gælder fra 4/1-2027.",
    },
    {
      sti: "barsel.selfEmployedProfitForMaxRate",
      art: "ikke-offentliggjort",
      grund: "Følger den højeste ugesats, som offentliggøres i december 2026.",
    },
    {
      sti: "sygedagpenge.maxUgeSats",
      art: "ikke-offentliggjort",
      grund: "Beskæftigelsesministeriet offentliggør 2027-satsen i december 2026. Den gælder fra 4/1-2027.",
    },
    {
      sti: "sygedagpenge.maxTimeSats",
      art: "ikke-offentliggjort",
      grund: "Beskæftigelsesministeriet offentliggør 2027-satsen i december 2026. Den gælder fra 4/1-2027.",
    },
    {
      sti: "su.loan.afterGraduationRate",
      art: "ikke-offentliggjort",
      grund: "Renten efter studiet følger diskontoen, og tillægget for 2027 fastsættes på finansloven.",
    },
    {
      sti: "boernebidrag.indkomstniveauer",
      art: "ikke-offentliggjort",
      grund: "Familieretshusets vejledende indkomstbeløb for 2027 udkommer ved årsskiftet.",
    },
    {
      sti: "boligstoette.maximumMonthly.nonPensioner.noChildren",
      art: "ikke-offentliggjort",
      grund: "Standardmaksimum uden børn står ikke i satsvejledningen for 2027.",
    },
    {
      sti: "fleksjob.loenindtaegtsGraense",
      art: "ikke-offentliggjort",
      grund: "Styrelsen for Arbejdsmarked og Rekruttering offentliggør satsvejledningen for 2027 i december 2026. Indtil da står 2026-grænsen.",
    },
  ],
};
