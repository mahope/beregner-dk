'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, Lightbulb, User, UserRound } from 'lucide-react';
import { ShareCalculation } from '@/components/ShareCalculation';
import { AarVaelger, CopyResultButton, ForeloebigSats, ResetButton, SatsGaelderFra } from '@/components/ui';
import { erSatsAar, satserFor } from "@/lib/satser";
import { ResultCard } from '@/components/ui/ResultCard';
import { NumberInput } from '@/components/ui/NumberInput';
import { rangeFill } from '@/components/ui/controls';
import { machineNumberOrNull } from '@/lib/parse-number';
import { generateShareableLink, getStateFromUrl, CalculationState } from '@/lib/calculation-state';
import {
  beregnBarselsdagpenge,
  fordelBarselsUger,
  isBarselEmployment,
  isBarselParent,
  type BarselEmployment,
  type BarselParent,
} from '@/lib/barselsdagpenge';
import { trackCalculation, initScrollDepthTracking } from '@/lib/analytics';
import { useLocale } from "@/components/LocaleProvider";
import { getCurrencySuffix } from "@/lib/format";
import { AffiliateBox } from "./AffiliateBox";
import { partnerAdsLink } from "@/lib/partner-ads";
import { adtractionLink } from "@/lib/adtraction";

const DEFAULT_EMPLOYER_WEEKS = '14';

interface BarselBeregnerProps {
  /** Rate year selected on load (the page passes `AKTIVT_AAR`). */
  standardAar?: number;
  /** Years in the year selector (the page passes `valgbareAar()`). */
  valgbareAar?: readonly number[];
}

export default function BarselBeregner({ standardAar = 2026, valgbareAar = [] }: BarselBeregnerProps = {}) {
  const { locale } = useLocale();
  const [aar, setAar] = useState(standardAar);
  const BARSEL = satserFor(aar).barsel;

  const labels = {
    da: {
      monthlyGross: "Månedlig bruttoløn (kr.)",
      placeholder: "F.eks. 35000",
      employmentType: "Beregningsgrundlag",
      fulltime: `Lønmodtager, fuldtid (${BARSEL.fullTimeHours} timer)`,
      parttime: "Lønmodtager, deltid",
      selfemployed: "Selvstændig",
      unemployed: "Ledig (a-kasse)",
      monthlyProfit: "Månedligt overskud før skat (kr.)",
      monthlyBenefit: "Dine månedlige a-dagpenge (kr.)",
      profitHint: `Satsen beregnes af virksomhedens overskud. Fuld sats kræver et årligt overskud på ca. ${BARSEL.selfEmployedProfitForMaxRate.toLocaleString("da-DK")} kr. Kilde:`,
      benefitHint: "Ledige får samme sats som deres a-dagpenge, dog højst maksimum. Kender du ikke dine dagpenge, så brug dagpengeberegneren. Kilde:",
      enterBenefit: "Indtast dine månedlige a-dagpenge for at se beregningen",
      enterProfit: "Indtast dit månedlige overskud for at se beregningen",
      employerPays: "Min arbejdsgiver betaler løn under barsel",
      employerWeeksLabel: "Uger med løn fra arbejdsgiveren:",
      employerPercentLabel: "Arbejdsgiveren betaler (andel af lønnen)",
      employerNote: "Arbejdsgiveren får dagpengene som refusion i de uger, så du får lønnen i stedet for dagpengene. Tjek din overenskomst for, hvor mange uger der er med løn.",
      withSalary: "med løn",
      withBenefit: "med barselsdagpenge",
      perMonthAfterTax: "om måneden efter skat",
      averageLabel: "Gennemsnit pr. måned under hele barslen",
      weeklyRateCapReached: "Satsen er afkortet til maksimum",
      verified: "verificeret",
      transferLabel: "Overdragelse mellem jer:",
      transferNone: "Ingen overdragelse",
      transferGive: "Du overdrager",
      transferTake: "Du overtager",
      transferGiveShort: `Overdrager ${BARSEL.maxTransferableWeeks} uger`,
      transferTakeShort: `Overtager ${BARSEL.maxTransferableWeeks} uger`,
      splitTitle: "Fordeling af ugerne",
      yourWeeks: "Dine uger med barselsdagpenge",
      partnerWeeks: "Din partners uger",
      beforeBirth: "uger før fødslen",
      afterBirth: "uger efter fødslen",
      earmarkedLine: "uger er øremærket til dig og kan ikke overdrages (2 ved fødslen og 9 senere, kun for lønmodtagere).",
      canTransferLine: "Du kan overdrage eller overtage op til",
      weeklyHours: "Ugentlige timer",
      hoursUnit: "timer",
      youAre: "Du er",
      mother: "Mor",
      fatherCoMother: "Far/medmor",
      plannedWeeks: "Planlagte ugers orlov:",
      weeksUnit: "uger",
      weekUnit: "uge",
      estimatedBenefits: "Estimeret barselsdagpenge",
      weeklyRateBeforeTax: "Ugentlig sats (før skat)",
      hourlyRateCapReached: "Maksimum timeløn nået",
      monthlyBeforeTax: "Månedligt (før skat)",
      monthlyAfterTax: "Månedligt (efter skat)",
      totalForWeeks: "I alt for",
      weeksAfterTax: "uger (efter skat)",
      incomeDrop: "Indkomstnedgang:",
      benefitsCover: "Dagpenge dækker ca.",
      ofYourSalary: "af din løn",
      disclaimer: `* Vejledende beregning efter ${aar}-satser og et skøn over skatten (gennemsnitlig kommuneskat, uden kirkeskat). Den faktiske udbetaling kan variere. Kilde:`,
      enterSalary: "Indtast din månedsløn for at se beregningen",
      motherLeave: "Mors orlov",
      fatherLeave: "Fars/medmors orlov",
      motherWeek1: `${BARSEL.motherBeforeBirthWeeks} uger før termin`,
      motherWeek2: `${BARSEL.motherAtBirthWeeks} + ${BARSEL.motherEarlyAfterBirthWeeks} uger efter fødsel (${BARSEL.motherEarlyAfterBirthWeeks} kan overdrages under særlige betingelser)`,
      motherWeek3: `${BARSEL.earmarkedWeeks} uger yderligere (øremærket)`,
      motherWeek4: `${BARSEL.motherLateTransferableWeeks} uger efter de første ${BARSEL.firstTenWeeksAfterBirth} uger (kan overdrages)`,
      fatherWeek1: `${BARSEL.fatherAtBirthWeeks} uger i de første ${BARSEL.firstTenWeeksAfterBirth} uger (kan fordeles fleksibelt efter aftale med arbejdsgiveren)`,
      fatherWeek2: `${BARSEL.earmarkedWeeks} uger yderligere (øremærket)`,
      fatherWeek3: `Op til ${BARSEL.maxTransferableWeeks} uger til overdragelse (som udgangspunkt inden for barnets første år)`,
      tip: "Tip",
      tipText: "Tjek din overenskomst eller ansættelseskontrakt. Mange arbejdsgivere supplerer barselsdagpenge med løn, så du får fuld eller delvis løn under barslen.",
    },
    se: {
      monthlyGross: "Månatlig bruttolön (kr)",
      placeholder: "T.ex. 35000",
      employmentType: "Beräkningsunderlag",
      fulltime: `Heltid (${BARSEL.fullTimeHours} timmar)`,
      parttime: "Deltid",
      selfemployed: "Egenföretagare – se Min barsel",
      unemployed: "Arbetslös – se Min barsel",
      weeklyHours: "Veckoarbetstimmar",
      hoursUnit: "timmar",
      youAre: "Du är",
      mother: "Mamma",
      fatherCoMother: "Pappa/medförälder",
      plannedWeeks: "Planerade veckors ledighet:",
      weeksUnit: "veckor",
      weekUnit: "vecka",
      estimatedBenefits: "Uppskattad föräldrapenning",
      weeklyRateBeforeTax: "Veckobelopp (före skatt)",
      hourlyRateCapReached: "Maximal timlön nådd",
      monthlyBeforeTax: "Månadsbelopp (före skatt)",
      monthlyAfterTax: "Månadsbelopp (efter skatt)",
      totalForWeeks: "Totalt för",
      weeksAfterTax: "veckor (efter skatt)",
      incomeDrop: "Inkomstminskning:",
      benefitsCover: "Ersättningen täcker ca.",
      ofYourSalary: "av din lön",
      disclaimer: "* Beräkningen är vägledande och baserad på 2026-satser. Den faktiska utbetalningen kan variera beroende på din situation.",
      enterSalary: "Ange din månadslön för att se beräkningen",
      motherLeave: "Mammans ledighet",
      fatherLeave: "Pappans/medförälderns ledighet",
      motherWeek1: "4 veckor före beräknad förlossning",
      motherWeek2: "10 veckor efter förlossning (öronmärkta)",
      motherWeek3: "9 veckor ytterligare (öronmärkta)",
      motherWeek4: "Upp till 13 veckor att dela",
      fatherWeek1: "2 veckor direkt efter förlossning",
      fatherWeek2: "9 veckor ytterligare (öronmärkta)",
      fatherWeek3: "Upp till 13 veckor att dela",
      tip: "Tips",
      tipText: "Kolla ditt kollektivavtal eller anställningsavtal. Många arbetsgivare kompletterar föräldrapenningen med lön, så att du får full eller delvis lön under ledigheten.",
    },
    no: {
      monthlyGross: "Månedlig bruttolønn (kr)",
      placeholder: "F.eks. 35000",
      employmentType: "Beregningsgrunnlag",
      fulltime: `Fulltid (${BARSEL.fullTimeHours} timer)`,
      parttime: "Deltid",
      selfemployed: "Selvstendig – se Min barsel",
      unemployed: "Arbeidsledig – se Min barsel",
      weeklyHours: "Ukentlige arbeidstimer",
      hoursUnit: "timer",
      youAre: "Du er",
      mother: "Mor",
      fatherCoMother: "Far/medmor",
      plannedWeeks: "Planlagte ukers permisjon:",
      weeksUnit: "uker",
      weekUnit: "uke",
      estimatedBenefits: "Estimert foreldrepenger",
      weeklyRateBeforeTax: "Ukentlig sats (før skatt)",
      hourlyRateCapReached: "Maksimum timlønn nådd",
      monthlyBeforeTax: "Månedlig (før skatt)",
      monthlyAfterTax: "Månedlig (etter skatt)",
      totalForWeeks: "Totalt for",
      weeksAfterTax: "uker (etter skatt)",
      incomeDrop: "Inntektsnedgang:",
      benefitsCover: "Dagpenger dekker ca.",
      ofYourSalary: "av lønnen din",
      disclaimer: "* Beregningen er veiledende og basert på 2026-satser. Den faktiske utbetalingen kan variere basert på din situasjon.",
      enterSalary: "Skriv inn månedslønnen din for å se beregningen",
      motherLeave: "Mors permisjon",
      fatherLeave: "Fars/medmors permisjon",
      motherWeek1: "4 uker før termin",
      motherWeek2: "10 uker etter fødsel (øremerket)",
      motherWeek3: "9 uker ytterligere (øremerket)",
      motherWeek4: "Opptil 13 uker til deling",
      fatherWeek1: "2 uker rett etter fødsel",
      fatherWeek2: "9 uker ytterligere (øremerket)",
      fatherWeek3: "Opptil 13 uker til deling",
      tip: "Tips",
      tipText: "Sjekk tariffavtalen eller ansettelseskontrakten din. Mange arbeidsgivere supplerer foreldrepenger med lønn, slik at du får full eller delvis lønn under permisjonen.",
    },
  };
  const l = { ...labels.da, ...(locale === "da" ? {} : labels[locale as "se" | "no"] ?? {}) };

  const [monthlyIncome, setMonthlyIncome] = useState<string>('');
  const [employment, setEmployment] = useState<BarselEmployment>('fulltime');
  const [weeklyHours, setWeeklyHours] = useState<string>(`${BARSEL.fullTimeHours}`);
  const [parent, setParent] = useState<BarselParent>('mor');
  const [transfer, setTransfer] = useState<string>('0');
  const [weeksPlanned, setWeeksPlanned] = useState<string>(
    `${fordelBarselsUger('mor', 0, standardAar).total}`
  );
  const [employerPays, setEmployerPays] = useState<boolean>(false);
  const [employerWeeks, setEmployerWeeks] = useState<string>(DEFAULT_EMPLOYER_WEEKS);
  const [employerPercent, setEmployerPercent] = useState<string>('100');
  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;

    const urlState = getStateFromUrl();
    if (urlState && urlState.type === 'barsel') {
      const inputs = urlState.inputs;
      if (inputs.monthlyIncome !== undefined) setMonthlyIncome(String(inputs.monthlyIncome));
      if (isBarselEmployment(inputs.employment)) setEmployment(inputs.employment);
      if (inputs.weeklyHours !== undefined) setWeeklyHours(String(inputs.weeklyHours));
      if (isBarselParent(inputs.parent)) setParent(inputs.parent);
      if (inputs.weeksPlanned !== undefined) setWeeksPlanned(String(inputs.weeksPlanned));
      if (inputs.transfer !== undefined) setTransfer(String(inputs.transfer));
      if (typeof inputs.employerPays === 'boolean') setEmployerPays(inputs.employerPays);
      if (inputs.employerWeeks !== undefined) setEmployerWeeks(String(inputs.employerWeeks));
      if (inputs.employerPercent !== undefined) setEmployerPercent(String(inputs.employerPercent));
      if (erSatsAar(Number(inputs.aar))) setAar(Number(inputs.aar));
    }
  }, []);

  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking("barselsdagpenge");
    const timer = setTimeout(() => {
      trackCalculation("barselsdagpenge");
      hasTracked.current = true;
    }, 2000);
    return () => { clearTimeout(timer); cleanupScroll(); };
  }, []);

  const isEmployee = employment === 'fulltime' || employment === 'parttime';
  const split = useMemo(
    () => fordelBarselsUger(parent, Number.parseInt(transfer, 10), aar),
    [parent, transfer, aar]
  );

  // Weeks follow the split until the reader moves the slider themselves.
  const changeParent = useCallback((next: BarselParent) => {
    setParent(next);
    setWeeksPlanned(String(fordelBarselsUger(next, Number.parseInt(transfer, 10), aar).total));
  }, [transfer, aar]);

  const changeTransfer = useCallback((value: string) => {
    setTransfer(value);
    setWeeksPlanned(String(fordelBarselsUger(parent, Number.parseInt(value, 10), aar).total));
  }, [parent, aar]);

  const changeAar = useCallback((next: number) => {
    setAar(next);
    setWeeksPlanned(String(fordelBarselsUger(parent, Number.parseInt(transfer, 10), next).total));
  }, [parent, transfer]);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: 'barsel',
      inputs: {
        monthlyIncome, employment, weeklyHours, parent, weeksPlanned,
        transfer, employerPays, employerWeeks, employerPercent, aar,
      },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [monthlyIncome, employment, weeklyHours, parent, weeksPlanned, transfer, employerPays, employerWeeks, employerPercent, aar]);

  const handleReset = useCallback(() => {
    setMonthlyIncome('');
    setEmployment('fulltime');
    setWeeklyHours(`${BARSEL.fullTimeHours}`);
    setParent('mor');
    setTransfer('0');
    setWeeksPlanned(`${fordelBarselsUger('mor', 0, standardAar).total}`);
    setEmployerPays(false);
    setEmployerWeeks(DEFAULT_EMPLOYER_WEEKS);
    setEmployerPercent('100');
    setAar(standardAar);
  }, [BARSEL.fullTimeHours, standardAar]);

  const result = useMemo(() => {
    const income = Number.parseFloat(monthlyIncome);
    const parsedHours = Number.parseFloat(weeklyHours);
    const hours =
      employment === 'parttime' && Number.isFinite(parsedHours)
        ? parsedHours
        : BARSEL.fullTimeHours;
    const weeks = Number.parseInt(weeksPlanned, 10);
    const parsedEmployerWeeks = Number.parseInt(employerWeeks, 10);
    const parsedPercent = Number.parseFloat(employerPercent);

    if (!(income > 0)) return null;

    const withEmployer = isEmployee && employerPays && parsedEmployerWeeks > 0;
    const calculated = beregnBarselsdagpenge({
      monthlyIncome: income,
      weeklyHours: hours,
      weeks,
      employment,
      employerWeeks: withEmployer ? Math.min(parsedEmployerWeeks, weeks) : 0,
      employerPercent: withEmployer ? parsedPercent : 100,
      aar,
    });
    if (!calculated) return null;

    return {
      ...calculated,
      weeklyRate: Math.round(calculated.weeklyRate),
      monthlyAmount: Math.round(calculated.monthlyAmount),
      monthlyAfterTax: Math.round(calculated.monthlyAfterTax),
      totalAmount: Math.round(calculated.totalAmount),
      totalAfterTax: Math.round(calculated.totalAfterTax),
      averageMonthlyAfterTax: Math.round(calculated.averageMonthlyAfterTax),
      employerMonthlyAfterTax: Math.round(calculated.employerMonthlyAfterTax),
      coveragePercent: Math.round(calculated.coveragePercent),
      monthlyLoss: Math.round(calculated.monthlyLoss),
    };
  }, [monthlyIncome, weeklyHours, weeksPlanned, employment, isEmployee, employerPays, employerWeeks, employerPercent, aar, BARSEL.fullTimeHours]);

  const fmtNum = (n: number) => n.toLocaleString(locale === "se" ? "sv-SE" : locale === "no" ? "nb-NO" : "da-DK");

  const incomeLabel =
    employment === 'selfemployed' ? l.monthlyProfit
    : employment === 'unemployed' ? l.monthlyBenefit
    : l.monthlyGross;
  const incomeHint =
    employment === 'selfemployed' ? l.profitHint
    : employment === 'unemployed' ? l.benefitHint
    : null;
  const incomeSource =
    employment === 'selfemployed' ? BARSEL.sourceSelfEmployed
    : employment === 'unemployed' ? BARSEL.sourceUnemployed
    : BARSEL.source;

  const transferValue = split.transferred;
  const transferText =
    transferValue > 0 ? `${l.transferGive} ${transferValue} ${l.weeksUnit}`
    : transferValue < 0 ? `${l.transferTake} ${-transferValue} ${l.weeksUnit}`
    : l.transferNone;
  const maxEmployerWeeks = Math.max(1, Number.parseInt(weeksPlanned, 10) || 1);
  const shownEmployerWeeks = Math.min(Number.parseInt(employerWeeks, 10) || 1, maxEmployerWeeks);

  const inputClass = "block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-base text-ink focus:border-accent focus:outline-none";
  const labelClass = "mb-1.5 block text-[0.9375rem] font-medium text-ink";

  return (
    <div className="space-y-6">
      {locale === "da" && (
        <div>
          <AarVaelger aar={aar} valg={valgbareAar} onChange={changeAar} />
          <SatsGaelderFra ydelse="barsel" aar={aar} />
          <ForeloebigSats aar={aar} felter={["barsel.maxWeeklyRate", "barsel.maxHourlyRate", "barsel.selfEmployedProfitForMaxRate"]} />
        </div>
      )}
      <div className="space-y-6">
        {/* Input Section */}
        <div className="space-y-5">
          <div>
            <label htmlFor="barsel-employment" className={labelClass}>
              {l.employmentType}
            </label>
            <select
              id="barsel-employment"
              value={employment}
              onChange={(e) => setEmployment(e.target.value as BarselEmployment)}
              className={inputClass}
            >
              <option value="fulltime">{l.fulltime}</option>
              <option value="parttime">{l.parttime}</option>
              <option value="selfemployed">{l.selfemployed}</option>
              <option value="unemployed">{l.unemployed}</option>
            </select>
          </div>

          <div>
            <label htmlFor="barsel-monthly-income" className={labelClass}>
              {incomeLabel}
            </label>
            <NumberInput
              id="barsel-monthly-income"
              value={machineNumberOrNull(monthlyIncome)}
              onValueChange={(v) => setMonthlyIncome(v === null ? "" : String(v))}
              placeholder={l.placeholder}
              unit={getCurrencySuffix(locale)}
            />
            {incomeHint && (
              <p id="barsel-income-hint" className="mt-1.5 text-sm text-ink-3">
                {incomeHint}{' '}
                <a href={incomeSource} className="underline" target="_blank" rel="noopener noreferrer">Borger.dk</a>
              </p>
            )}
          </div>

          {employment === 'parttime' && (
            <div>
              <label htmlFor="barsel-weekly-hours" className={labelClass}>
                {l.weeklyHours}
              </label>
              <NumberInput
                id="barsel-weekly-hours"
                value={machineNumberOrNull(weeklyHours)}
                onValueChange={(v) => setWeeklyHours(v === null ? "" : String(v))}
                min={1}
                max={BARSEL.maxHoursForEstimate}
                unit={l.hoursUnit}
              />
            </div>
          )}

          <div>
            <label id="barsel-du-er-gruppe" className={labelClass}>
              {l.youAre}
            </label>
            <div role="group" aria-labelledby="barsel-du-er-gruppe" className="flex gap-2 rounded-md bg-surface-2 p-1">
              <button type="button"
                aria-pressed={parent === 'mor'}
                onClick={() => changeParent('mor')}
                className={`min-h-11 min-w-0 flex-1 rounded-sm px-3 font-medium hyphens-auto wrap-anywhere transition-colors ${
                  parent === 'mor' ? 'bg-surface text-ink shadow-raised' : 'text-ink-2 hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center justify-center gap-2"><User className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.mother}</span>
              </button>
              <button type="button"
                aria-pressed={parent === 'far'}
                onClick={() => changeParent('far')}
                className={`min-h-11 min-w-0 flex-1 rounded-sm px-3 font-medium hyphens-auto wrap-anywhere transition-colors ${
                  parent === 'far' ? 'bg-surface text-ink shadow-raised' : 'text-ink-2 hover:text-ink'
                }`}
              >
                <span className="inline-flex items-center justify-center gap-2"><UserRound className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.fatherCoMother}</span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="barsel-transfer" className={labelClass}>
              {l.transferLabel} <span className="font-bold">{transferText}</span>
            </label>
            <input
              id="barsel-transfer"
              type="range"
              min={-split.transferable}
              max={split.transferable}
              value={transferValue}
              onChange={(e) => changeTransfer(e.target.value)}
              className="mb-range"
              style={rangeFill(transferValue, -split.transferable, split.transferable)}
            />
            <div className="flex justify-between text-sm text-ink-3">
              <span>{l.transferTakeShort}</span>
              <span>{l.transferGiveShort}</span>
            </div>
          </div>

          <div>
            <label htmlFor="barsel-planned-weeks" className={labelClass}>
              {l.plannedWeeks} <span className="font-bold">{weeksPlanned} {l.weeksUnit}</span>
            </label>
            <input
              id="barsel-planned-weeks"
              type="range"
              min="1"
              max={BARSEL.maxWeeks}
              value={weeksPlanned}
              onChange={(e) => setWeeksPlanned(e.target.value)}
              className="mb-range"
              style={rangeFill(weeksPlanned, 1, BARSEL_2026.maxWeeks)}
            />
            <div className="flex justify-between text-sm text-ink-3">
              <span>1 {l.weekUnit}</span>
              <span>26 {l.weeksUnit}</span>
              <span>{BARSEL.maxWeeks} {l.weeksUnit}</span>
            </div>
          </div>

          {isEmployee && (
            <div className="rounded-md border border-line p-4">
              <label htmlFor="barsel-employer-pays" className="flex min-h-11 items-center gap-3 font-medium text-ink">
                <input
                  id="barsel-employer-pays"
                  type="checkbox"
                  checked={employerPays}
                  onChange={(e) => setEmployerPays(e.target.checked)}
                  className="size-5 accent-accent"
                />
                {l.employerPays}
              </label>
              {employerPays && (
                <div className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="barsel-employer-weeks" className={labelClass}>
                      {l.employerWeeksLabel} <span className="font-bold">{shownEmployerWeeks} {l.weeksUnit}</span>
                    </label>
                    <input
                      id="barsel-employer-weeks"
                      type="range"
                      min="1"
                      max={maxEmployerWeeks}
                      value={shownEmployerWeeks}
                      onChange={(e) => setEmployerWeeks(e.target.value)}
                      className="mb-range"
                      style={rangeFill(shownEmployerWeeks, 1, maxEmployerWeeks)}
                    />
                  </div>
                  <div>
                    <label htmlFor="barsel-employer-percent" className={labelClass}>
                      {l.employerPercentLabel}
                    </label>
                    <select
                      id="barsel-employer-percent"
                      value={employerPercent}
                      onChange={(e) => setEmployerPercent(e.target.value)}
                      className={inputClass}
                    >
                      {[100, 75, 50].map((pct) => (
                        <option key={pct} value={pct}>{pct} %</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-sm text-ink-3">{l.employerNote}</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Result */}
        <ResultCard
          label={l.weeklyRateBeforeTax}
          value={result ? fmtNum(result.weeklyRate) : null}
          unit="kr."
          emptyText={employment === 'unemployed' ? l.enterBenefit : employment === 'selfemployed' ? l.enterProfit : l.enterSalary}
          summary={result ? `${fmtNum(result.weeklyRate)} kr. pr. ${l.weekUnit}` : undefined}
          status={result && (result.isHourlyRateCapped || result.isWeeklyRateCapped) ? (result.isWeeklyRateCapped ? l.weeklyRateCapReached : l.hourlyRateCapReached) : undefined}
          statusTone="warn"
          breakdown={
            result
              ? [
                  { label: l.monthlyBeforeTax, value: `${fmtNum(result.monthlyAmount)} kr.` },
                  { label: l.monthlyAfterTax, value: `~${fmtNum(result.monthlyAfterTax)} kr.` },
                  ...(result.employerWeeks > 0
                    ? [
                        { label: <><strong>{result.employerWeeks} {l.weeksUnit}</strong> {l.withSalary}</>, value: `~${fmtNum(result.employerMonthlyAfterTax)} kr./md` },
                        { label: <><strong>{result.benefitWeeks} {l.weeksUnit}</strong> {l.withBenefit}</>, value: `~${fmtNum(result.monthlyAfterTax)} kr./md` },
                        { label: l.averageLabel, value: `~${fmtNum(result.averageMonthlyAfterTax)} kr.` },
                      ]
                    : []),
                  { label: l.incomeDrop, value: `~${fmtNum(result.monthlyLoss)} kr./md` },
                  { label: `${l.totalForWeeks} ${weeksPlanned} ${l.weeksAfterTax}`, value: `~${fmtNum(result.totalAfterTax)} kr.`, total: true },
                ]
              : undefined
          }
          explanation={result ? <>{l.benefitsCover} {result.coveragePercent} % {l.ofYourSalary}</> : undefined}
          actions={
            result ? (
              <>
                <CopyResultButton text={`${fmtNum(result.weeklyRate)} kr/${l.weekUnit} (${weeksPlanned} ${l.weeksUnit})`} />
                <ShareCalculation
                  getShareableLink={getShareableLink}
                  calculatorName="Barselsberegner"
                  resultSummary={`${fmtNum(result.weeklyRate)} kr/${l.weekUnit} (${weeksPlanned} ${l.weeksUnit})`}
                />
                <ResetButton onReset={handleReset} className="ml-auto" />
              </>
            ) : (
              // Without a result (a cleared income field) Nulstil must stay,
              // since it is how the other choices get their defaults back.
              <ResetButton onReset={handleReset} className="ml-auto" />
            )
          }
        >
          {result && (
            <p className="mt-3 text-sm text-ink-3">
              {l.disclaimer}{' '}
              <a href={incomeSource} className="underline" target="_blank" rel="noopener noreferrer">Borger.dk</a>
              {', '}{l.verified} {BARSEL.verifiedAt}.
            </p>
          )}
          <details className="mb-details mt-4 border-t border-line pt-1">
            <summary className="flex min-h-11 items-center justify-between gap-3 font-medium text-ink">
              {l.splitTitle}
              <ChevronDown aria-hidden="true" className="mb-chevron h-5 w-5 shrink-0 text-ink-3" />
            </summary>
                      <div className="grid gap-3 pt-3 sm:grid-cols-2">
                <div className="rounded-md bg-surface-2 p-4">
                  <h3 className="mb-2 font-semibold text-ink">
                    {parent === 'mor' ? (
                      <span className="inline-flex items-center gap-2"><User className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.motherLeave}</span>
                    ) : (
                      <span className="inline-flex items-center gap-2"><UserRound className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.fatherLeave}</span>
                    )}
                  </h3>
                  <ul className="space-y-1 text-[0.9375rem] text-ink-2">
                    {parent === 'mor' ? (
                      <>
                        <li>• {l.motherWeek1}</li>
                        <li>• {l.motherWeek2}</li>
                        <li>• {l.motherWeek3}</li>
                        <li>• {l.motherWeek4}</li>
                      </>
                    ) : (
                      <>
                        <li>• {l.fatherWeek1}</li>
                        <li>• {l.fatherWeek2}</li>
                        <li>• {l.fatherWeek3}</li>
                      </>
                    )}
                  </ul>
                </div>
                <div className="rounded-md bg-surface-2 p-4">
                  <h3 className="mb-2 flex items-center gap-2 font-semibold text-ink"><Lightbulb className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.splitTitle}</h3>
                  <ul className="space-y-1 text-[0.9375rem] text-ink-2">
                    <li>• {l.yourWeeks}: <strong>{split.total} {l.weeksUnit}</strong>
                      {split.beforeBirth > 0 ? ` (${split.beforeBirth} ${l.beforeBirth} + ${split.afterBirth - split.transferred} ${l.afterBirth})` : ` ${l.afterBirth}`}
                    </li>
                    <li>• {l.partnerWeeks}: <strong>{split.partnerTotal} {l.weeksUnit}</strong></li>
                    <li>• {split.earmarked} {l.earmarkedLine}</li>
                    <li>• {l.canTransferLine} {split.transferable} {l.weeksUnit}.</li>
                  </ul>
                </div>
              </div>
              <div className="mt-3 rounded-md bg-surface-2 p-4 text-[0.9375rem] text-ink-2">
                <p className="flex items-start gap-2"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" focusable="false" /><span><strong>{l.tip}:</strong> {l.tipText}</span></p>
              </div>

          </details>
        </ResultCard>
      </div>
    </div>
  );
}

/** The partner boxes, rendered by the page in its content area (after "Næste beregning"). */
export function BarselPartnere() {
  return (
    <div className="space-y-6">
      <AffiliateBox
        placement="akasse"
        title="Skal du være medlem af en a-kasse?"
        subtitle="Som ledig kræver barselsdagpenge, at du er medlem af en a-kasse"
        links={[{ name: "ASE", description: "A-kasse for alle, uanset job, med online tilmelding.", url: adtractionLink("1666137874", "https://www.ase.dk"), cta: "Se priser", highlight: true }]}
      />

      <AffiliateBox
        placement="babyudstyr"
        title="Forbered babyen"
        subtitle="Alt til den lille — barnevogn, autostol, tøj og udstyr"
        links={[{ name: "Babysam", description: "Danmarks store babyudstyrsbutik — barnevogne, autostole, tøj og legetøj.", url: partnerAdsLink("66806"), cta: "Se udstyr hos Babysam", highlight: true }]}
      />

      <AffiliateBox
        placement="familieforsikring"
        title="Forsikring til den nye familie"
        subtitle="Sammenlign børne-, familie- og ulykkesforsikring"
        links={[{ name: "Findforsikring.dk", description: "Danmarks største forsikringsportal — sammenlign børne-, familie- og ulykkesforsikring og sikr den nye familie bedst muligt.", url: partnerAdsLink("60068"), cta: "Sammenlign forsikringer", highlight: true }]}
      />
    </div>
  );
}
