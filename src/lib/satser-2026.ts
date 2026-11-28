/**
 * Danish 2026 tax and benefit rates — single source of truth.
 *
 * Every calculator that needs a 2026 rate should import it from here instead
 * of redeclaring a local constant, so the figures can never drift apart
 * between calculators, prose and blog articles again.
 *
 * Verified against the official sources noted per field (skm.dk / skat.dk).
 * When Skattestyrelsen publishes new numbers, update them HERE only.
 *
 * Rates are decimals (0.08 = 8 %); amounts are DKK per year unless noted;
 * bracket thresholds are measured AFTER AM-bidrag.
 */
export const SATSER_2026 = {
  // Arbejdsmarkedsbidrag
  amBidrag: 0.08,

  // Statslige indkomstskatter (personskattereform 2026, kilde: skm.dk)
  bundskat: 0.1201, // 12,01 %
  mellemskat: 0.075, // 7,5 % over grænsen
  mellemskatGraense: 641200,
  topskat: 0.075, // 7,5 % over grænsen
  topskatGraense: 777900,
  topTopskat: 0.05, // 5 % over grænsen
  topTopskatGraense: 2592700,

  // Fradrag (kilde: skm.dk / skat.dk)
  personfradrag: 54100,
  // Beskæftigelses- og jobfradrag regnes af arbejdsindkomsten FØR AM-bidrag
  // (LL § 9 J og § 9 K). Kilde: SATSER_2026_KILDER.ligningsloven.
  beskaeftigelsesfradragPct: 0.1275, // 12,75 % af arbejdsindkomst før AM
  beskaeftigelsesfradragMax: 63300,
  jobfradragPct: 0.045, // 4,5 % af arbejdsindkomst over bundgrænsen
  jobfradragBundgraense: 235200,
  jobfradragMax: 3100,

  // Skatteloft for personlig indkomst (PSL § 19, stk. 1): bundskat + mellemskat
  // + kommuneskat over 44,57 % giver nedslag i mellemskatten.
  // Kilde: SATSER_2026_KILDER.personskatteloven.
  skatteloft: 0.4457,

  // Gennemsnitlige kommunale satser (kilde: SATSER_2026_KILDER.gennemsnit)
  kommuneskatSnit: 0.25049, // 25,049 %
  // Gennemsnit for ALLE skatteydere (tabel 1). Kun til omtale af landsgennemsnittet.
  kirkeskatSnit: 0.00639, // 0,639 %
  // Gennemsnit for medlemmer af folkekirken (tabel 2). Brug denne, når en
  // beregning skal gætte kirkeskatten for et medlem uden valgt kommune.
  kirkeskatSnitMedlemmer: 0.00867, // 0,867 %

  // Aktieindkomst (kilde: skm.dk / skat.dk)
  aktieProgressionsgraense: 79400,
  aktieSatsLav: 0.27, // 27 % under grænsen
  aktieSatsHoej: 0.42, // 42 % over grænsen
  askLoft: 174200, // maks. indskud på aktiesparekonto
  askSats: 0.17, // 17 % lagerbeskatning

  // Arveafgift / boafgift (kilde: skm.dk)
  arveBundfradrag: 392300, // pr. bo
  boafgift: 0.15, // 15 %
  tillaegsboafgift: 0.25, // 25 % (søskende m.fl.)

  // Gaveafgift (kilde: skat.dk/borger/gaver-gevinster-og-legater/gaver-saa-meget-maa-du-give, læst 7/10-2026)
  gaveBundfradragNaer: 80600, // nær familie (børn, forældre, samlever m.fl.)
  gaveBundfradragSvigerboern: 28200, // svigerbørn
  gaveafgift: 0.15, // 15 %
  gaveafgiftBedsteforaeldre: 0.3625, // 36,25 % (bedsteforældre og stedforældre)

  // Kørselsfradrag / befordringsfradrag (daglige tur-retur-km, kilde: skat.dk)
  koerselBundgraense: 24, // ingen fradrag for de første 24 km/dag
  koerselHoejGraense: 120, // høj sats op til 120 km/dag
  koerselSatsLav: 3.17, // kr./km for 25-120 km (2026: 3,17 kr/km, kilde: skat.dk)
  koerselSatsHoej: 1.59, // kr./km over 120 km (2026: 1,59 kr/km, kilde: skat.dk)
  koerselYderkommuneSats: 3.51, // forhøjet sats for yderkommuner og visse småøer (2026)
  koerselEkstraFradragMax: 30800, // maks. ekstra befordringsfradrag (2026)
  koerselEkstraIndkomstGraense: 391500, // indkomstgrænse for ekstra fradrag, før AM-bidrag (2026)
  koerselEkstraAftrapningFra: 341500, // ekstra fradrag aftrappes for indkomst herover (2026, JV C.A.4.3.3.1.3)
  koerselEkstraPct: 0.64, // ekstra fradrag = 64 % af det normale kørselsfradrag (LL § 9 C, stk. 4)
  koerselEkstraAftrapningPct: 0.0128, // procentsatsen nedsættes 1,28 pct.-point pr. 1.000 kr. over grænsen
  koerselEkstraMaxAftrapning: 0.02, // maksimumbeløbet nedsættes 2 % pr. 1.000 kr. over grænsen
  koerselBroStorebaelt: 110, // Storebæltsbroen, bil/motorcykel, pr. tur (2026)
  koerselBroStorebaeltOff: 15, // Storebæltsbroen, tog/offentlig, pr. tur (2026)
  koerselBroOeresund: 50, // Øresundsbroen, bil/motorcykel, pr. tur (2026)
  koerselBroOeresundOff: 8, // Øresundsbroen, tog/offentlig, pr. tur (2026)

  // Rentefradrag (skattemæssig fradragsværdi) — se RENTEFRADRAG_2026
  rentefradragVaerdi: 0.336, // 33,6 % på de første 50.000/100.000 kr.
  rentefradragVaerdiHoej: 0.256, // 25,6 % på beløbet over grænsen

  // Pension (kilde: skat.dk)
  ratepensionMax: 68700, // privat ratepension, fuldt fradrag
  aldersopsparingMax: 9900, // > 7 år til folkepensionsalder
} as const;

/**
 * Kilder for de felter i `SATSER_2026`, som skattemotoren
 * (`src/lib/skattefordeling.ts`) bruger. Holdt adskilt fra selve tallene, så
 * `SATSER_2026` forbliver et rent tal-objekt.
 */
export const SATSER_2026_KILDER = {
  verifiedAt: "2026-11-28",
  // Bundskat, mellem-, top- og toptopskat, skatteloft 44,57 % (2026-kolonnen).
  personskatteloven:
    "https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven",
  // Beskæftigelsesfradrag 12,75 %/63.300, jobfradrag 4,5 % over 235.200, højst 3.100.
  ligningsloven:
    "https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven",
  // Kommuneskat 25,049 %, kirkeskat 0,639 % (alle) og 0,867 % (medlemmer).
  gennemsnit:
    "https://svmn.dk/tal-og-metode/satser/statistik-i-kommunerne/kommuneskatter-gennemsnitsprocenten-i-2026",
} as const;

export const BARSEL_2026 = {
  source:
    "https://www.borger.dk/familie-og-boern/barsel-oversigt/barsel-loenmodtagere-ny-orlovsmodel",
  verifiedAt: "2026-09-23",
  // Selvstændige og ledige har egne borger.dk-sider; læst 2026-09-25 (docs/barsel/regler-2026.md).
  sourceSelfEmployed:
    "https://www.borger.dk/familie-og-boern/barsel-oversigt/barsel-selvstaendige-ny-orlovsmodel",
  sourceUnemployed:
    "https://www.borger.dk/familie-og-boern/barsel-oversigt/barsel-ledige-ny-orlovsmodel",
  sourceLaw: "https://www.retsinformation.dk/eli/lta/2026/206",
  sourcesVerifiedAt: "2026-09-25",
  selfEmployedProfitForMaxRate: 264420, // årligt overskud for fuld sats, selvstændig (2026)
  maxWeeklyRate: 5085,
  maxHourlyRate: 137.43,
  fullTimeHours: 37,
  maxHoursForEstimate: 40,
  defaultWeeks: 24,
  maxWeeks: 52,
  afterBirthWeeks: 24,
  motherBeforeBirthWeeks: 4,
  motherAtBirthWeeks: 2,
  motherEarlyAfterBirthWeeks: 8,
  motherLateTransferableWeeks: 5,
  fatherAtBirthWeeks: 2,
  firstTenWeeksAfterBirth: 10,
  earmarkedWeeks: 9,
  maxTransferableWeeks: 13,
  applicationDeadlineWeeks: 8,
  applicationProcessingDays: 11,
  earmarkedModelStart: "2. august 2022",
  employmentHours: 160,
  employmentMonths: 4,
  monthlyHoursThreshold: 40,
  monthsWithMonthlyHours: 3,
} as const;

export const SU_2026 = {
  verifiedAt: "2026-09-26",
  sources: {
    homewardVideregaaende:
      "https://www.su.dk/satser/videregaaende-uddannelser-satser-for-su-til-hjemmeboende",
    homewardUngdomsuddannelse:
      "https://www.su.dk/satser/ungdomsuddannelse-satser-for-su-til-hjemmeboende",
    udeboendeVideregaaende:
      "https://www.su.dk/satser/videregaaende-uddannelser-satser-for-su-til-udeboende",
    udeboendeUngdomsuddannelse:
      "https://www.su.dk/satser/ungdomsuddannelse-satser-for-su-til-udeboende",
    freeAllowance:
      "https://www.su.dk/su/naar-du-faar-su/saa-meget-maa-du-tjene/satser-for-maanedsfribeloeb",
    enhancedFreeAllowance:
      "https://www.su.dk/su/naar-du-faar-su/saa-meget-maa-du-tjene/om-aarsfribeloeb/forhoejet-aarsfribeloeb",
    parents: "https://www.su.dk/satser/satser-for-stoette-til-foraeldre",
    singleParentEligibility:
      "https://www.su.dk/stoette-til-foraeldre/du-er-forsoerger/enlig-forsoerger",
    parentalIncome:
      "https://www.su.dk/su/om-su-til-videregaaende-uddannelser/dine-foraeldres-indkomst-videregaaende-uddannelse/kun-en-foraelder",
    youthHousing:
      "https://www.su.dk/su/om-su-til-ungdomsuddannelser/bopael-og-su-satser",
    disability: "https://www.su.dk/satser/satser-for-handicaptillaeg",
    disabilityFreeAllowance:
      "https://www.su.dk/handicaptillaeg/dit-fribeloeb-er-nedsat-naar-du-modtager-handicaptillaeg",
    loan: "https://www.su.dk/satser/satser-for-su-laan",
    finalLoan: "https://www.su.dk/su-laan/slutlaan",
    loanInterest:
      "https://www.su.dk/su-laan/naar-du-skal-betale-laan-tilbage/renter-paa-dit-su-laan",
    loanRepayment:
      "https://www.su.dk/su-laan/naar-du-skal-betale-laan-tilbage",
    suKlip:
      "https://www.su.dk/su/om-su-til-videregaaende-uddannelser/su-klippekort-til-videregaaende-uddannelser",
    freeAllowanceCalculator:
      "https://www.su.dk/su/naar-du-faar-su/saa-meget-maa-du-tjene/beregn-fribeloeb",
  },
  parentalIncomeYear: 2024,
  currentHomewardSchemeStart: "1. juli 2014",
  rules: {
    youthEducationAge: 18,
    youthAwayApprovalMaxAge: 19,
    youthAwayMinimumDistanceKm: 20,
    youthAwayMinimumTravelMinutes: 75,
    youthAwayRequiredPriorMonths: 12,
    minimumLoanAge: 18,
    finalLoanStandardMonths: 12,
    finalLoanExtendedMonths: 24,
    birthGrantStandardMonths: 9,
    birthGrantSingleParentMonths: 12,
  },
  udeboende: 7426,
  homewardBase: 1154,
  homewardMaximum: 3202,
  homewardMaximumSupplement: 2048,
  homewardLegacy: 3692,
  /**
   * Indkomstgrundlag for hjemmeboende stillesående SU. Grænserne gælder
   * forældreindkomsten i `parentalIncomeYear` (2024) efter fradrag for
   * søskende under 18 år. Kilde: su.dk, satser for hjemmeboende VU.
   */
  parentalIncome: {
    maxSupplementAtOrBelow: 419589,
    noSupplementAtOrAbove: 710077,
    siblingUnder18Deduction: 43086,
  },
  youthLegacy18To19Base: 1643,
  youthAway18To19Base: 4764,
  singleParentSupplement: 7426,
  singleParentSupplementSharedHome: 2966,
  disabilitySupplement: {
    videregaaende: 10562,
    erhverv: 6624,
  },
  freeAllowance: {
    youthWithSu: 15297,
    videregaaendeWithSu: 20749,
    enrolledWithoutSu: 23598,
    notStudying: 45420,
    disabilityMonth: 3921,
    childUnder18Annual: 34129,
  },
  loan: {
    ordinaryMonthly: 3799,
    parentMonthly: 1900,
    combinedMonthly: 5699,
    finalMonthly: 9801,
    abroadTotal: 129106,
    duringStudyRate: 0.04,
    // su.dk: diskontoen 2,10 % (fra 11/9-2026) + tillæg 1,0 % = 3,10 % fra
    // oktober 2026. Renten følger diskontoen. Læst 28/11-2026 (sources.loanInterest).
    afterGraduationRate: 0.031,
    afterGraduationRateFrom: "oktober 2026",
    afterGraduationRateVerifiedAt: "2026-11-28",
    repaymentMinYears: 7,
    repaymentMaxYears: 15,
    repaymentFrequencyMonths: 2,
    repaymentFirstBandMaxDebt: 39999,
    repaymentLastBandMinDebt: 180000,
  },
  suKlip: 70,
  suKlipExtraSupportMonths: 12,
} as const;

export const BOLIGSTOETTE_2026 = {
  verifiedAt: "2026-09-24",
  sources: {
    officialRules:
      "https://www.borger.dk/bolig-og-flytning/Boligstoette-oversigt/soeg-boligstoette",
    officialCalculator:
      "https://www.boligstoette.dk/bos-selvbetjening/beregner/basisoplysninger",
    officialFormula:
      "https://www.retsinformation.dk/eli/retsinfo/2026/9156",
    officialRates:
      "https://www.retsinformation.dk/eli/retsinfo/2026/9336",
  },
  maximumMonthly: {
    nonPensioner: {
      noChildren: 1194,
      oneToThreeChildren: 4201,
      fourPlusChildren: 5251,
    },
    newDisabilityPension: {
      noChildren: 4201,
      oneToThreeChildren: 4201,
      fourPlusChildren: 5251,
    },
    oldPension: {
      noChildren: 4969,
      oneToThreeChildren: 4969,
      fourPlusChildren: 6211,
    },
  },
  wealth: {
    considerationRates: {
      tenPercent: 0.1,
      twentyPercent: 0.2,
    },
    nonPensioner: {
      noEffect: 896400,
      tenPercent: 1793000,
    },
    pensioner: {
      noEffect: 1060300,
      tenPercent: 2120800,
    },
  },
  rentExcludes: [
    "el",
    "varme",
    "varmt vand",
    "fællesantenne",
    "telefon, internet eller bredbånd",
    "leje betalt forud",
    "indskud og afdrag på indskud",
    "garage eller carport",
    "møbler i en møbleret bolig",
    "vaskeri",
  ],
} as const;

/**
 * Rentefradragets fradragsværdi.
 *
 * Renteudgifter er negativ kapitalindkomst. De trækkes fra i den skattepligtige
 * indkomst, så de sparer **kommune- og kirkeskat**, og de første 50.000 kr.
 * (100.000 kr. for ægtepar) giver desuden en kompensation på 8 % (PSL § 11,
 * `ratesReference`). Værdien afhænger derfor af din kommune: ca. 25 %
 * plus 8 procentpoint under grænsen. Topskat på anden indkomst ændrer den ikke.
 *
 * `highRate` og `lowRate` er sitets gennemsnitssatser.
 * TODO(usikker): 33,6 % og 25,6 % er afrundede gennemsnit uden en direkte
 * myndighedskilde. Med svmn.dk's 2026-gennemsnit (kommuneskat 25,049 % +
 * kirkeskat 0,639 %) bliver de 25,7 % og 33,7 %. Tallene er ladet stå, indtil
 * det er besluttet, om sitet skal vise det beregnede gennemsnit.
 */
export const RENTEFRADRAG_2026 = {
  verifiedAt: "2026-09-25",
  officialRules:
    "https://skat.dk/borger/fradrag/fradrag-for-renter",
  // PSL § 11: kompensation 8 % af negativ nettokapitalindkomst op til 50.000 kr.
  // Samme side dækker både satserne og kompensationen.
  ratesReference:
    "https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/personskatteloven",
  compensationPct: 0.08,
  sourcesVerifiedAt: "2026-11-28",
  highRate: 0.336,
  lowRate: 0.256,
  highRateLimitSingle: 50000,
  highRateLimitCouple: 100000,
} as const;

/**
 * Skattefradrag — beløbsloft og fradragsværdi.
 *
 * Kørselsfradragets satser ligger i `SATSER_2026` og er delt med
 * `/befordringsfradrag`, så de to sider ikke kan komme ud af trit.
 *
 * `haandvaerkerMax` og `servicefradragMax` er de to dele af boligjobordningen,
 * som fra 1. januar 2026 har hvert sit loft **og sit formål**:
 *
 * - `haandvaerkerMax` gælder **kun grønne og energibesparende** arbejder
 *   (isolering, energirigtige vinduer og døre, varmepumpe, solceller,
 *   ladestander). Almindeligt vedligeholdelsesarbejde som maling og
 *   udskiftning af et køkken er ikke længere omfattet.
 * - `servicefradragMax` gælder private serviceydelser i og omkring hjemmet:
 *   rengøring, vinduespudsning, havearbejde, snerydning og børnepasning i
 *   hjemmet.
 *
 * Begge loft er pr. person pr. år, og begge har fradragsværdi omkring 26 %.
 *
 * Kilde: Borgerhåndbogs to 2026-guider, læst 2026-10-01 — de er interne
 * konsistente (26 % × 18.300 ≈ 4.760 kr og 26 % × 9.000 = 2.340 kr), men de
 * er stadig en **sekundær** kilde: skat.dk svarede HTTP 500 på alle
 * fradragssider samme dag. Værktøjet markerer derfor de to felter som
 * vejledende, indtil en primærkilde kan aflæse beløbsgrænserne direkte.
 *
 * `boligfradragSkattevaerdi` er en forenkling: de præcise fradragsværdier er
 * progressive, så 26 % er et vejledende gennemsnit for de samlede
 * boligjob-/servicefradrag, ikke en myndighedssats.
 */
export const SKATTEFRADRAG_2026 = {
  verifiedAt: "2026-10-01",
  sources: {
    koerselsfradrag: "https://skat.dk/borger/fradrag/koerselsfradrag",
    haandvaerkerfradrag:
      "https://borgerhaandbog.dk/skat-og-personlig-oekonomi/haandvaerkerfradrag",
    servicefradrag:
      "https://borgerhaandbog.dk/skat-og-personlig-oekonomi/servicefradrag-rengoering-havepasning/",
    rentefradrag: RENTEFRADRAG_2026.officialRules,
    // LL § 8 A, stk. 1: 20.000 kr. i 2026 (grundbeløb 14.500 kr. i 2010-niveau).
    velgoerenhed:
      "https://svmn.dk/tal-og-metode/satser/satser-og-beloebsgraenser-i-lovgivningen/ligningsloven",
  },
  /** Verifikationsdato for `velgoerenhedMax` og `sources.velgoerenhed`. */
  velgoerenhedVerifiedAt: "2026-11-28",
  haandvaerkerMax: 9000, // grønne/energibesparende arbejder, pr. person pr. år
  servicefradragMax: 18300, // private serviceydelser, særskilt loft pr. person pr. år
  fagforeningMax: 7000, // max fradrag for fagforening pr. år (LL § 13, svmn.dk)
  // Gaver til godkendte almenvelgørende foreninger, LL § 8 A (2026), se
  // `sources.velgoerenhed` og `velgoerenhedVerifiedAt`.
  velgoerenhedMax: 20000,
  koerselDageMax: 216, // antal fradragsberettigede arbejdsdage (indtastet af brugeren)
  boligfradragSkattevaerdi: 0.26, // vejledende fradragsværdi for boligjob/service
} as const;

/**
 * Dagpenge — de seks offentlige 2026-satser plus G-dag.
 *
 * Kilde: Beskæftigelsesministeriets "Satser for 2026" (bm.dk/satser/satser-for-2026),
 * hentet og læst 2026-09-26. Ministeriet oplyser, at satserne gælder fra
 * 1. januar 2026, og at kilden for tallene er Styrelsen for Arbejdsmarked og
 * Rekruttering (STAR).
 *
 * Ministeriet oplyser **ikke** beskæftigelsestillægget, og tallet må derfor
 * ikke hentes herfra — det står i værktøjet med en anden kildeangivelse, se
 * IMPLEMENTATION_PLAN.md (❓ Til Mads).
 *
 * `fuldtidTimerPerAar` er 37 timer × 52 uger = 1.924 timer, og
 * `dagpengeperiodeTimer` er to års fuldtidsarbejde = 3.848 timer, som er den
 * periode dagpenge normalt kan udbetales for. Felterne under `fuldtidTimerPerAar`
 * er **ikke** i ministeriets sats-tabel: de er rettigheds- og periodetal fra
 * dagpengeordningen, som værktøjet og FAQ'erne i forvejen har brugt, og som
 * derfor indgår her for at kun ét sted skal vedligeholdes.
 *
 * De seks satser er ikke seks uafhængige tal: deltidssatsen er 2/3 af
 * fuldtidssatsen, og dimittendsatserne er hhv. 71,5 % (uden forsørgelsespligt)
 * og 82 % (med forsørgelsespligt) af fuldtidsmax. Forholdene er dog **udledt**
 * af ministeriets tal, ikke selvstændige krav i reglerne, og bruges kun i
 * `dagpenge.test.ts` som konsistensvagt mod tastefejl.
 */
export const DAGPENGE_2026 = {
  source: "https://bm.dk/satser/satser-for-2026",
  verifiedAt: "2026-09-26",
  fuldtid: 22041, // fuldtidsforsikrede, kr/md
  deltid: 14694, // deltidsforsikrede, kr/md (2/3 af fuldtid)
  dimittendFuldtidMedForsorgerpligt: 18074, // dimittend, fuldtid, med forsørgelsespligt
  dimittendDeltidMedForsorgerpligt: 12049, // dimittend, deltid, med forsørgelsespligt (2/3)
  dimittendFuldtidUdenForsorgerpligt: 15759, // dimittend, fuldtid, uden forsørgelsespligt
  dimittendDeltidUdenForsorgerpligt: 10506, // dimittend, deltid, uden forsørgelsespligt (2/3)
  dagpengeProcent: 0.9, // 90 % af løn efter AM-bidrag (dagpengelovens regel)
  fuldtidTimerPerAar: 1924, // 37 timer × 52 uger
  dagpengeperiodeTimer: 3848, // to års dagpenge for en fuldtidsforsikret
  gaDag: 1017, // arbejdsgivernes dagpengegodtgørelse, hel godtgørelse, kr/dag
  gaDagHalv: 509, // halv dagpengegodtgørelse, kr/dag
  aKasseMedlemskabMdr: 12, // 1 års medlemskab for ret til dagpenge
  dimittendUddannelseMdr: 18, // min. uddannelseslængde for dimittendsats
  dimittendTilmeldingDage: 14, // seneste tilmelding til A-kassen efter uddannelsen
  indkomstkravTimer: 1924, // fuldtidsarbejde i de seneste 3 år
  indkomstkravAar: 3,
  supplerendeUger: 30, // supplerende dagpenge, max 30 uger
  supplerendePeriodeUger: 104, // …inden for 104 uger
  supplerendeTimestraenPerMdr: 130, // under 130 arbejdstimer pr. måned
} as const;

export type Barsel2026 = typeof BARSEL_2026;
export type Su2026 = typeof SU_2026;
export type Satser2026 = typeof SATSER_2026;
export type Dagpenge2026 = typeof DAGPENGE_2026;
