/**
 * Danish tax and benefit rates for 2027.
 *
 * Every value was read in the official source on the date in its `verifiedAt`
 * field (2026-11-28 or 2026-12-22, see `docs/satser-aarsskifte.md`). Values the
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
/** Rates published in December 2026 were read on this date. */
const VERIFICERET_DECEMBER = "2026-12-22";

/** Values read again in the official source on 24 December 2026. */
const VERIFICERET_24_DECEMBER = "2026-12-24";

const REFORM =
  "Skattereformaftalen af 12/11-2026 vil ændre beløbet, men loven var ikke vedtaget 2/1-2027. Tallet er gældende lov (PSL § 20-listen).";

/** https://www.retsinformation.dk/eli/ft/202612L00118, read 2 January 2027. */
const L118 =
  "Lovforslag L 118 fra 16/12-2026 vil sænke bundskatten fra 12,01 % til 11,99 % for hele 2027, men det var ikke vedtaget 2/1-2027. Tallet er gældende lov.";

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
    verifiedAt: VERIFICERET_24_DECEMBER,
    personskatteloven: `${SVMN}/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven`,
    beloebsgraenser: `${SVMN}/regulering-af-beloebsgraenser/beloebsgraenser-i-skattelovgivningen-der-reguleres-efter-personskattelovens-20-2026-2027`,
    ligningsloven: `${SVMN}/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven`,
    gennemsnit: `${SVMN}/statistik-i-kommunerne/kommuneskatter-gennemsnitsprocenten-i-2027`,
    befordring: "https://www.retsinformation.dk/eli/lta/2026/1008",
    koerselsfradrag: "https://skat.dk/borger/fradrag/koerselsfradrag/beregn-dit-koerselsfradrag",
  },
  // VEJ nr. 10379 af 11/12-2026, tabel 2 (ugesats, fra mandag den 4/1-2027):
  // https://www.retsinformation.dk/eli/retsinfo/2026/10379. Timesatsen og
  // overskudskravet for selvstændige står på borger.dk (F.barsel.source og
  // F.barsel.sourceSelfEmployed, 2027-tallene).
  barsel: {
    ...F.barsel,
    verifiedAt: VERIFICERET_DECEMBER,
    maxWeeklyRate: 5195,
    maxHourlyRate: 140.41,
    selfEmployedProfitForMaxRate: 270140,
  },
  su: {
    ...F.su,
    verifiedAt: VERIFICERET_24_DECEMBER,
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
      // 15.741 kr. in November; the page now shows the raised amount (SU agreement of April 2025).
      youthWithSu: 16926,
      videregaaendeWithSu: 21351,
      enrolledWithoutSu: 24282,
      notStudying: 46737,
      disabilityMonth: 4035,
      childUnder18Annual: 35119,
    },
    loan: {
      ...F.su.loan,
      afterGraduationRateVerifiedAt: VERIFICERET_24_DECEMBER,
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
      // Uden børn er maksimum 15 % af maks. leje (97.300 kr. i VEJ 10334);
      // tallet står på borger.dk, "Søg boligstøtte" (læst 26/12-2026).
      nonPensioner: { noChildren: 1216, oneToThreeChildren: 4280, fourPlusChildren: 5350 },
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
    verifiedAt: VERIFICERET_24_DECEMBER,
    fuldtid: 22515,
    deltid: 15010,
    dimittendFuldtidMedForsorgerpligt: 18462,
    dimittendDeltidMedForsorgerpligt: 12308,
    dimittendFuldtidUdenForsorgerpligt: 16098,
    dimittendDeltidUdenForsorgerpligt: 10732,
    dimittendSkiftTimer: 481,
    dimittendSkiftTimerDeltid: 390,
    dimittendSkiftAlder: 30,
    dimittendEfter481Under30: 11071,
    dimittendEfter481Fyldt30: 13984,
    gaDag: 1039,
    gaDagHalv: 520,
    beskaeftigelsestillaeg: 26761,
    indkomstkrav: 294948,
    efterloenPraemiePortion: { full: 16211, part: 10807 },
  },
  // VEJ nr. 10379 af 11/12-2026, tabel 1 (almindelig sats, fra 4/1-2027), og borger.dk.
  sygedagpenge: {
    ...F.sygedagpenge,
    verifiedAt: VERIFICERET_DECEMBER,
    maxUgeSats: 5195,
    maxTimeSats: 140.41,
  },
  folkepension: {
    source: VEJ_BM,
    verifiedAt: VERIFICERET_24_DECEMBER,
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
    // borger.dk (indkomstgrænser 2027): aktieudbytte op til 5.000 kr. tæller ikke.
    aktieudbytteFritaget: 5000,
  },
  pensionstillaeg: {
    ...F.pensionstillaeg,
    verifiedAt: "2026-12-24",
    // borger.dk, personlig tillægsprocent (2027): 100 % op til 35.500 / 70.000 kr.,
    // minus ét procentpoint pr. 653 / 1.319 kr. over (0 % ved 100.800 / 201.900 kr.).
    tillaegsprocent: {
      enlig: { fradrag: 35500, kronerPrProcentpoint: 653 },
      samlevende: { fradrag: 70000, kronerPrProcentpoint: 1319 },
      arbejdsindkomstBundfradrag: 122004,
    },
    // borger.dk, ældrecheck: op til 27.700 kr. før skat og formue under 111.100 kr. (2027).
    aeldrecheck: { maksBeloeb: 27700, formuegraense: 111100, mindsteUdbetaling: 200 },
    // borger.dk, helbredstillæg, og VEJ 10334 (§ 48, stk. 1, nr. 15): 111.100 kr. (2027).
    helbredstillaeg: { maksDaekning: 0.85, formuegraense: 111100 },
  },
  boerneydelse: {
    ...F.boerneydelse,
    verifiedAt: VERIFICERET_24_DECEMBER,
    alder0til2: 5478,
    alder3til6: 4332,
    alder7til14: 3408,
    alder15til17: 1136,
    aftrapningGraense: 989100,
  },
  barnetilskud: {
    source: VEJ_BM,
    verifiedAt: VERIFICERET_24_DECEMBER,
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
    // SKR nr. 10378 af 7/12-2026, pkt. 2.2 (læst 2026-12-22):
    // https://www.retsinformation.dk/eli/retsinfo/2026/10378
    indkomstniveauer: {
      100: [610_000, 710_000, 810_000, 930_000, 1_100_000],
      200: [900_000, 1_000_000, 1_200_000, 1_400_000, 1_500_000],
      300: [1_600_000, 1_900_000, 2_300_000, 2_500_000, 2_700_000],
    },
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
    verifiedAt: VERIFICERET_24_DECEMBER,
    grundbeloeb: 10200,
    hoejtBeloeb: 66000,
  },
  // Elafgiften er 0,8 øre/kWh til og med 31/12-2027 (lov nr. 1775 af 29/12-2025).
  energi: { ...F.energi, verifiedAt: VERIFICERET },
  // VEJ 10334 tabel 5 og 6.
  foertidspension: {
    ...F.foertidspension,
    source: VEJ_BM,
    verifiedAt: VERIFICERET_24_DECEMBER,
    fuldEnlig: 270_324,
    fuldSamlevende: 229_776,
    fradragPartnerIkkePensionist: 306_084,
    maksPartnerPensionist: 474_800,
    maksPartnerIkkePensionist: 314_000,
    fradragEnlig: 96_500,
    fradragSamlevende: 153_300,
  },
  // Månedsbeløbet: borger.dk, "Om tidlig pension". L 98 (vedtaget 18/12-2026)
  // hævede det med 3.162 kr. fra de 15.986 kr. i VEJ 10334 tabel 20.
  // Bundfradragene: VEJ 10334 tabel 21.
  tidligPension: {
    ...F.tidligPension,
    source: VEJ_BM,
    verifiedAt: VERIFICERET_24_DECEMBER,
    maanedsbeloeb: 19_148,
    bundfradragArbejde: 29_000,
    bundfradragPensionsformue: 121_200,
  },
  // VEJ nr. 10379 af 11/12-2026 (satser m.v. 2027), tabel 9, § 123, stk. 1 og 2.
  fleksjob: {
    ...F.fleksjob,
    source: "https://www.retsinformation.dk/eli/retsinfo/2026/10379",
    verifiedAt: VERIFICERET_24_DECEMBER,
    maksTilskudMaaned: 22_065,
    loenindtaegtsGraense: 18_131,
  },
  fratraedelse: { ...F.fratraedelse, verifiedAt: VERIFICERET_24_DECEMBER },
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
    { sti: "skat.bundskat", art: "afventer-lov", grund: L118 },
    { sti: "skat.mellemskatGraense", art: "afventer-lov", grund: REFORM },
    { sti: "skat.aktieProgressionsgraense", art: "afventer-lov", grund: REFORM },
    { sti: "skat.askLoft", art: "afventer-lov", grund: REFORM },
    {
      sti: "su.loan.afterGraduationRate",
      art: "ikke-offentliggjort",
      grund: "Renten efter studiet følger diskontoen, og tillægget for 2027 fastsættes på finansloven.",
    },
  ],
};
