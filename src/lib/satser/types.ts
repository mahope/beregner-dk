/**
 * The shape every year file in `src/lib/satser/` must fill.
 *
 * `2026.ts` and `2027.ts` both export a `DanskeSatser`, so the compiler
 * rejects a year file that forgets a field or adds one the other years lack.
 * Rates are decimals (0.08 = 8 %); amounts are DKK per year unless the field
 * name says otherwise.
 */

/** Official source for a group of rates and the day it was last read. */
export interface Kilde {
  source: string;
  verifiedAt: string;
}

export interface SkatSatser {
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
  kommuneskatSnit: number;
  kirkeskatSnit: number;
  kirkeskatSnitMedlemmer: number;
  aktieProgressionsgraense: number;
  aktieSatsLav: number;
  aktieSatsHoej: number;
  askLoft: number;
  askSats: number;
  arveBundfradrag: number;
  boafgift: number;
  tillaegsboafgift: number;
  gaveBundfradragNaer: number;
  gaveBundfradragSvigerboern: number;
  gaveafgift: number;
  gaveafgiftBedsteforaeldre: number;
  /**
   * Søskende hører til den nærmeste familie: kun boafgift ved arv (ingen
   * tillægsboafgift) og gaveafgift med bundfradrag i stedet for indkomstskat.
   * Gælder for dødsfald og gaver fra 1/1-2027 (personskattereformen 2024,
   * BAL § 1, stk. 2, og § 22, stk. 1).
   */
  soeskendeNaerKreds: boolean;
  koerselBundgraense: number;
  koerselHoejGraense: number;
  koerselSatsLav: number;
  koerselSatsHoej: number;
  koerselYderkommuneSats: number;
  koerselEkstraFradragMax: number;
  koerselEkstraIndkomstGraense: number;
  koerselEkstraAftrapningFra: number;
  koerselEkstraPct: number;
  koerselEkstraAftrapningPct: number;
  koerselEkstraMaxAftrapning: number;
  koerselBroStorebaelt: number;
  koerselBroStorebaeltOff: number;
  koerselBroOeresund: number;
  koerselBroOeresundOff: number;
  rentefradragVaerdi: number;
  rentefradragVaerdiHoej: number;
  ratepensionMax: number;
  aldersopsparingMax: number;
}

export interface SkatKilder {
  verifiedAt: string;
  personskatteloven: string;
  /** PSL § 20-listen with the year's regulated amounts. */
  beloebsgraenser: string;
  ligningsloven: string;
  gennemsnit: string;
  befordring: string;
  koerselsfradrag: string;
}

export interface BarselSatser {
  source: string;
  verifiedAt: string;
  sourceSelfEmployed: string;
  sourceUnemployed: string;
  sourceLaw: string;
  sourcesVerifiedAt: string;
  selfEmployedProfitForMaxRate: number;
  maxWeeklyRate: number;
  maxHourlyRate: number;
  fullTimeHours: number;
  maxHoursForEstimate: number;
  defaultWeeks: number;
  maxWeeks: number;
  afterBirthWeeks: number;
  motherBeforeBirthWeeks: number;
  motherAtBirthWeeks: number;
  motherEarlyAfterBirthWeeks: number;
  motherLateTransferableWeeks: number;
  fatherAtBirthWeeks: number;
  firstTenWeeksAfterBirth: number;
  earmarkedWeeks: number;
  maxTransferableWeeks: number;
  applicationDeadlineWeeks: number;
  applicationProcessingDays: number;
  earmarkedModelStart: string;
  employmentHours: number;
  employmentMonths: number;
  monthlyHoursThreshold: number;
  monthsWithMonthlyHours: number;
}

export interface SuSatser {
  verifiedAt: string;
  sources: {
    homewardVideregaaende: string;
    homewardUngdomsuddannelse: string;
    udeboendeVideregaaende: string;
    udeboendeUngdomsuddannelse: string;
    freeAllowance: string;
    enhancedFreeAllowance: string;
    parents: string;
    singleParentEligibility: string;
    parentalIncome: string;
    youthHousing: string;
    disability: string;
    disabilityFreeAllowance: string;
    loan: string;
    finalLoan: string;
    loanInterest: string;
    loanRepayment: string;
    suKlip: string;
    freeAllowanceCalculator: string;
  };
  parentalIncomeYear: number;
  currentHomewardSchemeStart: string;
  rules: {
    youthEducationAge: number;
    youthAwayApprovalMaxAge: number;
    youthAwayMinimumDistanceKm: number;
    youthAwayMinimumTravelMinutes: number;
    youthAwayRequiredPriorMonths: number;
    minimumLoanAge: number;
    finalLoanStandardMonths: number;
    finalLoanExtendedMonths: number;
    birthGrantStandardMonths: number;
    birthGrantSingleParentMonths: number;
  };
  udeboende: number;
  homewardBase: number;
  homewardMaximum: number;
  homewardMaximumSupplement: number;
  homewardLegacy: number;
  parentalIncome: {
    maxSupplementAtOrBelow: number;
    noSupplementAtOrAbove: number;
    siblingUnder18Deduction: number;
  };
  youthLegacy18To19Base: number;
  youthAway18To19Base: number;
  singleParentSupplement: number;
  singleParentSupplementSharedHome: number;
  disabilitySupplement: {
    videregaaende: number;
    erhverv: number;
  };
  freeAllowance: {
    youthWithSu: number;
    videregaaendeWithSu: number;
    enrolledWithoutSu: number;
    notStudying: number;
    disabilityMonth: number;
    childUnder18Annual: number;
  };
  loan: {
    ordinaryMonthly: number;
    parentMonthly: number;
    combinedMonthly: number;
    finalMonthly: number;
    abroadTotal: number;
    duringStudyRate: number;
    afterGraduationRate: number;
    afterGraduationRateFrom: string;
    afterGraduationRateVerifiedAt: string;
    repaymentMinYears: number;
    repaymentMaxYears: number;
    repaymentFrequencyMonths: number;
    repaymentFirstBandMaxDebt: number;
    repaymentLastBandMinDebt: number;
  };
  suKlip: number;
  suKlipExtraSupportMonths: number;
}

interface BoligstoetteMaks {
  noChildren: number;
  oneToThreeChildren: number;
  fourPlusChildren: number;
}

export interface BoligstoetteSatser {
  verifiedAt: string;
  sources: {
    officialRules: string;
    officialCalculator: string;
    officialFormula: string;
    officialRates: string;
  };
  maximumMonthly: {
    nonPensioner: BoligstoetteMaks;
    newDisabilityPension: BoligstoetteMaks;
    oldPension: BoligstoetteMaks;
  };
  wealth: {
    considerationRates: { tenPercent: number; twentyPercent: number };
    nonPensioner: { noEffect: number; tenPercent: number };
    pensioner: { noEffect: number; tenPercent: number };
  };
  rentExcludes: readonly string[];
}

export interface RentefradragSatser {
  verifiedAt: string;
  officialRules: string;
  ratesReference: string;
  compensationPct: number;
  sourcesVerifiedAt: string;
  highRate: number;
  lowRate: number;
  highRateLimitSingle: number;
  highRateLimitCouple: number;
}

export interface SkattefradragSatser {
  verifiedAt: string;
  sources: {
    koerselsfradrag: string;
    haandvaerkerfradrag: string;
    servicefradrag: string;
    rentefradrag: string;
    velgoerenhed: string;
  };
  velgoerenhedVerifiedAt: string;
  haandvaerkerMax: number;
  servicefradragMax: number;
  fagforeningMax: number;
  velgoerenhedMax: number;
  koerselDageMax: number;
  boligfradragSkattevaerdi: number;
}

export interface DagpengeSatser {
  source: string;
  verifiedAt: string;
  fuldtid: number;
  deltid: number;
  dimittendFuldtidMedForsorgerpligt: number;
  dimittendDeltidMedForsorgerpligt: number;
  dimittendFuldtidUdenForsorgerpligt: number;
  dimittendDeltidUdenForsorgerpligt: number;
  /** Hours at the first graduate rate, and the age that decides the next one. */
  dimittendSkiftTimer: number;
  /** The same limit for a part-time insured member. */
  dimittendSkiftTimerDeltid: number;
  dimittendSkiftAlder: number;
  /** Full-time graduates without children, after the first 481 hours (about three months). */
  dimittendEfter481Under30: number;
  dimittendEfter481Fyldt30: number;
  dagpengeProcent: number;
  fuldtidTimerPerAar: number;
  dagpengeperiodeTimer: number;
  gaDag: number;
  gaDagHalv: number;
  aKasseMedlemskabMdr: number;
  dimittendUddannelseMdr: number;
  dimittendTilmeldingDage: number;
  indkomstkravTimer: number;
  indkomstkravAar: number;
  supplerendeUger: number;
  supplerendePeriodeUger: number;
  supplerendeTimestraenPerMdr: number;
  /** Dagpenge med beskæftigelsestillæg de første 481 timer, fuldtid, kr./md. */
  beskaeftigelsestillaeg: number;
  /** Indkomstkrav for fuldtidsforsikrede, kr. pr. år. */
  indkomstkrav: number;
  /** Skattefri præmie for efterløn pr. portion, fuldtid og deltid. */
  efterloenPraemiePortion: { full: number; part: number };
}

export interface SygedagpengeSatser extends Kilde {
  maxUgeSats: number;
  maxTimeSats: number;
}

export interface FolkepensionSatser extends Kilde {
  /** Pr. måned før skat. */
  grundbeloeb: number;
  tillaeg: { enlig: number; samlevende: number };
  iAlt: { enlig: number; samlevende: number };
  indkomstgraenser: {
    enlig: { nedsaetningOver: number; bortfaldOver: number; pct: number };
    samlevendeMedPensionist: { nedsaetningOver: number; bortfaldOver: number; pct: number };
    samlevendeUdenPensionist: { nedsaetningOver: number; bortfaldOver: number; pct: number };
  };
  samleverAndelMedRegel: number;
  /** Aktieudbytte up to this amount a year is left out of the pensionstillæg income. */
  aktieudbytteFritaget: number;
}

/**
 * Personlig tillægsprocent, ældrecheck (supplerende pensionsydelse) and
 * helbredstillæg for folkepensionister. Amounts are DKK per year.
 */
export interface PensionstillaegSatser extends Kilde {
  /** borger.dk page for the personal supplement percentage. */
  sourceTillaegsprocent: string;
  /** borger.dk page for helbredstillæg. */
  sourceHelbredstillaeg: string;
  tillaegsprocent: {
    /** Income outside the pension up to `fradrag` keeps the percentage at 100. */
    enlig: { fradrag: number; kronerPrProcentpoint: number };
    /** Same for the couple's combined income. */
    samlevende: { fradrag: number; kronerPrProcentpoint: number };
    /** Your own work income up to this amount is left out (folkepensionister). */
    arbejdsindkomstBundfradrag: number;
  };
  aeldrecheck: {
    /** Full amount per year at a personal supplement percentage of 100. */
    maksBeloeb: number;
    /** The household's liquid wealth on 1 January may not exceed this. */
    formuegraense: number;
    /** Amounts below this are not paid out. */
    mindsteUdbetaling: number;
  };
  helbredstillaeg: {
    /** Share of your own expense covered at a percentage of 100. */
    maksDaekning: number;
    formuegraense: number;
  };
}

/** Hele beløbet pr. udbetaling (kvartal for 0-14 år, måned for 15-17 år). */
export interface BoerneydelseSatser extends Kilde {
  alder0til2: number;
  alder3til6: number;
  alder7til14: number;
  alder15til17: number;
  aftrapningGraense: number;
  aftrapningPct: number;
}

/** Kr. pr. kvartal. */
export interface BarnetilskudSatser extends Kilde {
  ordinaert: number;
  ekstra: number;
  saerligtGrundbeloeb: number;
  saerligtTillaeg: number;
  flerboern: number;
}

export interface BoernebidragSatser extends Kilde {
  grundbeloebMaaned: number;
  tillaegMaaned: number;
  /** Familieretshusets vejledende indkomstniveauer for 1-5 børn. */
  indkomstniveauer: {
    100: readonly number[];
    200: readonly number[];
    300: readonly number[];
  };
}

export interface BoligsikringSatser extends Kilde {
  indkomstGraense: number;
  indkomstGraensePrBarn: number;
  mindstEgenbetaling: number;
  maksBoligsikring: number;
  maksHusleje: number;
  formueGraenseLav: number;
  formueGraenseHoej: number;
  minimumsBeloeb: number;
}

export interface AldersopsparingSatser extends Kilde {
  grundbeloeb: number;
  hoejtBeloeb: number;
}

export interface EnergiSatser extends Kilde {
  /** Elafgift i kr. pr. kWh ekskl. moms. */
  elafgift: number;
}

/**
 * Førtidspension (and seniorpension) granted after 1/1-2003, lov om social
 * pension §§ 32 a-32 c and § 49. Amounts are kr. per year before tax.
 */
export interface FoertidspensionSatser extends Kilde {
  /** borger.dk page with the same amounts and the cut-off incomes. */
  borgerSource: string;
  fuldEnlig: number;
  fuldSamlevende: number;
  /** Deducted from a non-pensioner partner's income (§ 49, stk. 1, nr. 9). */
  fradragPartnerIkkePensionist: number;
  /** Most of a pensioner partner's income that counts (§ 49, stk. 1, nr. 11). */
  maksPartnerPensionist: number;
  /** Most of a non-pensioner partner's income that counts (§ 49, stk. 1, nr. 11). */
  maksPartnerIkkePensionist: number;
  /** Income allowance before the pension is reduced (§ 49, stk. 1, nr. 10). */
  fradragEnlig: number;
  fradragSamlevende: number;
  /** Reduction per krone of income above the allowance (§ 32 c). */
  nedsaettelsePct: number;
  /** Reduction when the partner also has a right to social pension. */
  nedsaettelsePctPartnerPension: number;
}

/** Tidlig pension ("Arne-pension"), lov om social pension §§ 26 g-26 s, 32 e-32 h and 48 a. */
export interface TidligPensionSatser extends Kilde {
  borgerSource: string;
  /** Full amount per month before tax (§ 48 a). */
  maanedsbeloeb: number;
  /** Yearly earned income (incl. AM-bidrag) that does not reduce it (§ 32 e). */
  bundfradragArbejde: number;
  /** Share of earned income above the allowance that is deducted (§ 32 e). */
  arbejdeNedsaettelsePct: number;
  /** Yearly pension yield that does not reduce it (§ 32 h, stk. 2). */
  bundfradragPensionsformue: number;
  /** Yield counted from a savings depot (5 %) and from lifelong pensions (80 %). */
  depotAfkastPct: number;
  livsvarigAndel: number;
}

/** Fleksløntilskud, lov om en aktiv beskæftigelsesindsats § 123. Kr. per month. */
export interface FleksjobSatser extends Kilde {
  /** Vejledning om fleksløntilskud with the method and worked examples. */
  vejledningSource: string;
  /** Highest monthly subsidy before reductions (§ 123, stk. 1). */
  maksTilskudMaaned: number;
  /** `maksTilskudMaaned` as a share of the highest dagpenge amount (§ 123, stk. 1). */
  maksTilskudAndelAfDagpenge: number;
  /** Wage income (incl. pension) reduced by 30 %; above it 55 % (§ 123, stk. 2). */
  loenindtaegtsGraense: number;
  nedsaettelseLav: number;
  nedsaettelseHoej: number;
  /** Higher ATP contribution: a share of the subsidy, capped per month. */
  atpPct: number;
  atpMaks: number;
}

/** Fratrædelsesgodtgørelse: funktionærloven § 2 a and ligningsloven § 7 U. */
export interface FratraedelseSatser extends Kilde {
  /** Funktionærloven on retsinformation.dk. */
  lovSource: string;
  /** Tax-free amount per income year (LL § 7 U). Not regulated. */
  skattefriBundgraense: number;
}

/**
 * Rates that are not final for the year: either not published yet (the year
 * file repeats the previous year's value) or awaiting a bill. Every
 * calculator that shows such a field renders `ForeloebigSats`.
 */
export interface ForeloebigFelt {
  /** Dotted path into `DanskeSatser`, e.g. `barsel.maxWeeklyRate`. */
  sti: string;
  /**
   * `ikke-offentliggjort`: the year file repeats last year's value until the
   * ministry publishes. `afventer-lov`: current law, but a political
   * agreement would change it if passed.
   */
  art: "ikke-offentliggjort" | "afventer-lov";
  /** Why the value is provisional and when the real one is expected. */
  grund: string;
}

/**
 * Municipal tax changes against the previous year in percentage points
 * (`kommuner.ts` holds the full 2026 table). Names match `KOMMUNER`.
 */
export interface KommuneAendringer extends Kilde {
  aendringer: Readonly<Record<string, { kommuneskat?: number; kirkeskat?: number }>>;
}

export interface DanskeSatser {
  aar: number;
  skat: SkatSatser;
  skatKilder: SkatKilder;
  barsel: BarselSatser;
  su: SuSatser;
  boligstoette: BoligstoetteSatser;
  rentefradrag: RentefradragSatser;
  skattefradrag: SkattefradragSatser;
  dagpenge: DagpengeSatser;
  sygedagpenge: SygedagpengeSatser;
  folkepension: FolkepensionSatser;
  pensionstillaeg: PensionstillaegSatser;
  boerneydelse: BoerneydelseSatser;
  barnetilskud: BarnetilskudSatser;
  boernebidrag: BoernebidragSatser;
  boligsikring: BoligsikringSatser;
  aldersopsparing: AldersopsparingSatser;
  energi: EnergiSatser;
  foertidspension: FoertidspensionSatser;
  tidligPension: TidligPensionSatser;
  fleksjob: FleksjobSatser;
  fratraedelse: FratraedelseSatser;
  kommuneAendringer: KommuneAendringer;
  foreloebige: readonly ForeloebigFelt[];
}
