"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { AarVaelger, CopyResultButton, ForeloebigSats, ResetButton } from "@/components/ui";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { Checkbox } from "@/components/ui/controls";
import { generateShareableLink, getStateFromUrl, CalculationState } from "@/lib/calculation-state";
import { trackCalculation, initScrollDepthTracking } from "@/lib/analytics";
import { useLocale } from "@/components/LocaleProvider";
import { formatCurrency, getCurrencySuffix } from "@/lib/format";
import {
  beregnSu,
  normaliserSuInputs,
  type SuDisabilityType,
  type SuEducation,
  type SuHomewardScheme,
  type SuHousing,
  type SuNonSuStatus,
  type SuYouthAgeGroup,
} from "@/lib/su";
import { erSatsAar, satserFor } from "@/lib/satser";
import { AffiliateBox } from "./AffiliateBox";
import { partnerAdsLink } from "@/lib/partner-ads";

type Boligstatus = SuHousing;
type Uddannelsestype = SuEducation;

export interface SUBeregnerProps {
  /** Rate year selected on first render (the page passes `AKTIVT_AAR`). */
  standardAar?: number;
  /** Years in the year selector (the page passes `valgbareAar()`). */
  valgbareAar?: readonly number[];
}

export default function SUBeregner({ standardAar = 2026, valgbareAar = [] }: SUBeregnerProps = {}) {
  const [aar, setAar] = useState(standardAar);
  const SU = satserFor(aar).su;
  const { locale } = useLocale();
  const [uddannelse, setUddannelse] = useState<Uddannelsestype>("videregaaende");
  const [youthAgeGroup, setYouthAgeGroup] = useState<SuYouthAgeGroup>("20plus");
  const [boligstatus, setBoligstatus] = useState<Boligstatus>("udeboende");
  const [homewardScheme, setHomewardScheme] = useState<SuHomewardScheme>("current");
  const [youthAwayApproved, setYouthAwayApproved] = useState(false);
  const [arbejdsindkomst, setArbejdsindkomst] = useState(5000);
  const [antalMaaneder, setAntalMaaneder] = useState(12);
  const [nonSuStatus, setNonSuStatus] = useState<SuNonSuStatus>("enrolled");
  const [disabilityType, setDisabilityType] = useState<SuDisabilityType>("none");
  const [harBarnUnder18, setHarBarnUnder18] = useState(false);
  const [erEnligForsorger, setErEnligForsorger] = useState(false);
  const [hasLoadedUrlState, setHasLoadedUrlState] = useState(false);
  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;

    const urlState = getStateFromUrl();
    if (urlState && urlState.type === "su") {
      const parsed = normaliserSuInputs(urlState.inputs);
      setUddannelse(parsed.education);
      setYouthAgeGroup(parsed.youthAgeGroup);
      setBoligstatus(parsed.housing);
      setHomewardScheme(parsed.homewardScheme);
      setYouthAwayApproved(parsed.youthAwayApproved);
      setArbejdsindkomst(parsed.monthlyWorkIncome);
      setAntalMaaneder(parsed.suMonths);
      setNonSuStatus(parsed.nonSuStatus);
      setDisabilityType(parsed.disabilityType);
      setHarBarnUnder18(parsed.hasChildUnder18);
      setErEnligForsorger(parsed.singleParentEligible);
      const delt = urlState.inputs as { aar?: unknown } | null;
      if (delt && typeof delt === "object" && erSatsAar(Number(delt.aar))) setAar(Number(delt.aar));
    }
    setHasLoadedUrlState(true);
  }, []);

  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking("su");
    const timer = setTimeout(() => {
      trackCalculation("su");
      hasTracked.current = true;
    }, 2000);
    return () => {
      clearTimeout(timer);
      cleanupScroll();
    };
  }, []);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: "su",
      inputs: {
        uddannelse,
        youthAgeGroup,
        boligstatus,
        homewardScheme,
        youthAwayApproved,
        arbejdsindkomst,
        antalMaaneder,
        nonSuStatus,
        harHandicap: disabilityType !== "none",
        handicapType: disabilityType,
        harBarnUnder18,
        erEnligForsorger,
        aar,
      },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [
    uddannelse,
    youthAgeGroup,
    boligstatus,
    homewardScheme,
    youthAwayApproved,
    arbejdsindkomst,
    antalMaaneder,
    nonSuStatus,
    disabilityType,
    harBarnUnder18,
    erEnligForsorger,
    aar,
  ]);

  const handleReset = useCallback(() => {
    setUddannelse("videregaaende");
    setYouthAgeGroup("20plus");
    setBoligstatus("udeboende");
    setHomewardScheme("current");
    setYouthAwayApproved(false);
    setArbejdsindkomst(5000);
    setAntalMaaneder(12);
    setNonSuStatus("enrolled");
    setDisabilityType("none");
    setHarBarnUnder18(false);
    setErEnligForsorger(false);
    setAar(standardAar);

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("s");
      window.history.replaceState({}, "", url.toString());
    }
  }, [standardAar]);

  const beregning = useMemo(
    () =>
      beregnSu({
        education: uddannelse,
        youthAgeGroup,
        housing: boligstatus,
        homewardScheme,
        youthAwayApproved,
        monthlyWorkIncome: arbejdsindkomst,
        suMonths: antalMaaneder,
        nonSuStatus,
        disabilityType,
        hasChildUnder18: harBarnUnder18,
        singleParentEligible: erEnligForsorger,
      }, aar),
    [
      uddannelse,
      youthAgeGroup,
      boligstatus,
      homewardScheme,
      youthAwayApproved,
      arbejdsindkomst,
      antalMaaneder,
      nonSuStatus,
      disabilityType,
      harBarnUnder18,
      erEnligForsorger,
      aar,
    ],
  );

  const formatKr = (beloeb: number) =>
    formatCurrency(beloeb, locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  const resultStatus = !hasLoadedUrlState || !beregning
    ? ""
    : antalMaaneder > 0
      ? `Månedlig SU før skat ${formatKr(beregning.monthlyGross)}. Årlig SU ${formatKr(beregning.annualGross)}. Maksimalt SU-lån ${formatKr(beregning.studyLoan)}.`
      : "Ingen SU valgt i år.";

  return (
    <>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {resultStatus}
      </p>
      {!beregning ? null : (
        <div className="space-y-6">
      <div>
        <AarVaelger aar={aar} valg={valgbareAar} onChange={setAar} />
        <ForeloebigSats aar={aar} felter={["su.loan.afterGraduationRate"]} />
      </div>
      <fieldset>
        <legend className="mb-2 block text-[0.9375rem] font-medium text-ink">
          Uddannelsestype
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <button
            type="button"
            aria-pressed={uddannelse === "videregaaende"}
            onClick={() => {
              setUddannelse("videregaaende");
              if (disabilityType === "erhverv") setDisabilityType("none");
            }}
            className={`min-h-11 min-w-0 rounded-md border-2 px-3 py-2.5 text-left hyphens-auto wrap-anywhere transition-colors ${
              uddannelse === "videregaaende"
                ? "border-accent bg-accent-soft"
                : "border-line hover:border-line-strong"
            }`}
          >
            <div className="font-medium leading-snug text-ink">Videregående uddannelse</div>
            <div className="mt-0.5 text-sm leading-snug text-ink-3">
              Universitet, professions&shy;bachelor og erhvervs&shy;akademi
            </div>
          </button>
          <button
            type="button"
            aria-pressed={uddannelse === "ungdom"}
            onClick={() => {
              setUddannelse("ungdom");
              if (disabilityType === "videregaaende") setDisabilityType("none");
            }}
            className={`min-h-11 min-w-0 rounded-md border-2 px-3 py-2.5 text-left hyphens-auto wrap-anywhere transition-colors ${
              uddannelse === "ungdom"
                ? "border-accent bg-accent-soft"
                : "border-line hover:border-line-strong"
            }`}
          >
            <div className="font-medium leading-snug text-ink">Ungdoms&shy;uddannelse</div>
            <div className="mt-0.5 text-sm leading-snug text-ink-3">
              Gymnasium, HF, EUX og erhvervs&shy;uddannelse
            </div>
          </button>
        </div>
      </fieldset>

      {uddannelse === "ungdom" && (
        <fieldset>
          <legend className="mb-2 block text-[0.9375rem] font-medium text-ink">
            Alder
          </legend>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <button
              type="button"
              aria-pressed={youthAgeGroup === "18to19"}
              onClick={() => {
                setYouthAgeGroup("18to19");
                setYouthAwayApproved(false);
              }}
              className={`min-h-11 min-w-0 rounded-md border-2 px-3 py-2.5 text-left hyphens-auto wrap-anywhere transition-colors ${
                youthAgeGroup === "18to19"
                  ? "border-accent bg-accent-soft"
                  : "border-line hover:border-line-strong"
              }`}
            >
              <div className="font-medium leading-snug text-ink">18-19 år</div>
              <div className="mt-0.5 text-sm leading-snug text-ink-3">Udeboendesats kræver som udgangspunkt godkendelse</div>
            </button>
            <button
              type="button"
              aria-pressed={youthAgeGroup === "20plus"}
              onClick={() => setYouthAgeGroup("20plus")}
              className={`min-h-11 min-w-0 rounded-md border-2 px-3 py-2.5 text-left hyphens-auto wrap-anywhere transition-colors ${
                youthAgeGroup === "20plus"
                  ? "border-accent bg-accent-soft"
                  : "border-line hover:border-line-strong"
              }`}
            >
              <div className="font-medium leading-snug text-ink">20+ år</div>
              <div className="mt-0.5 text-sm leading-snug text-ink-3">Fuld udeboendesats ved godkendt bopæl</div>
            </button>
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2 block text-[0.9375rem] font-medium text-ink">
          Boligsituation
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          <button
            type="button"
            aria-pressed={boligstatus === "udeboende"}
            onClick={() => setBoligstatus("udeboende")}
            className={`min-h-11 min-w-0 rounded-md border-2 px-3 py-2.5 text-left hyphens-auto wrap-anywhere transition-colors ${
              boligstatus === "udeboende"
                ? "border-accent bg-accent-soft"
                : "border-line hover:border-line-strong"
            }`}
          >
            <div className="font-medium leading-snug text-ink">Udeboende</div>
            <div className="mt-0.5 text-sm leading-snug text-ink-3">Bor ikke hos forældre</div>
          </button>
          <button
            type="button"
            aria-pressed={boligstatus === "hjemmeboende"}
            onClick={() => setBoligstatus("hjemmeboende")}
            className={`min-h-11 min-w-0 rounded-md border-2 px-3 py-2.5 text-left hyphens-auto wrap-anywhere transition-colors ${
              boligstatus === "hjemmeboende"
                ? "border-accent bg-accent-soft"
                : "border-line hover:border-line-strong"
            }`}
          >
            <div className="font-medium leading-snug text-ink">Hjemme&shy;boende</div>
            <div className="mt-0.5 text-sm leading-snug text-ink-3">Bor hos forældre</div>
          </button>
        </div>
      </fieldset>

      {boligstatus === "hjemmeboende" && (
        <Checkbox
          id="legacy-homeward"
          label={<>Jeg er omfattet af en ordning, der startede før {SU.currentHomewardSchemeStart}</>}
          checked={homewardScheme === "legacy"}
          onChange={(checked) => setHomewardScheme(checked ? "legacy" : "current")}
        />
      )}

      {uddannelse === "ungdom" &&
        youthAgeGroup === "18to19" &&
        boligstatus === "udeboende" &&
        !harBarnUnder18 && (
          <Checkbox
            id="youth-away-approved"
            label="Jeg har godkendelse til udeboendesats"
            checked={youthAwayApproved}
            onChange={setYouthAwayApproved}
          />
        )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="monthly-work-income"
            className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300"
          >
            Forventet arbejdsindkomst (pr. måned, før skat og AM-bidrag)
          </label>
          <NumberInput
            id="monthly-work-income"
            value={arbejdsindkomst}
            emptyValue={0}
            onValueChange={(value) => setArbejdsindkomst(value !== null && Number.isFinite(value) ? Math.max(0, value) : 0)}
            unit={getCurrencySuffix(locale)}
            helpText="Fribeløbet sammenlignes med indkomsten efter AM-bidrag."
          />
        </div>
        <div>
          <label
            htmlFor="su-months"
            className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300"
          >
            Antal SU-måneder i år
          </label>
          <NumberInput
            id="su-months"
            decimal={false}
            value={antalMaaneder}
            emptyValue={0}
            onValueChange={(value) => setAntalMaaneder(Math.min(12, Math.max(0, Math.round(value ?? 0))))}
            min={0}
            max={12}
            unit="mdr"
          />
        </div>
      </div>

      <Checkbox
        id="non-su-enrolled"
        label="Jeg er fortsat indskrevet i de øvrige måneder"
        checked={nonSuStatus === "enrolled"}
        onChange={(checked) => setNonSuStatus(checked ? "enrolled" : "notStudying")}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="disability-type"
            className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300"
          >
            Handicaptillæg
          </label>
          <select
            id="disability-type"
            value={disabilityType}
            onChange={(event) =>
              setDisabilityType(event.target.value as SuDisabilityType)
            }
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          >
            <option value="none">Ingen</option>
            {uddannelse === "videregaaende" ? (
              <option value="videregaaende">Videregående uddannelse</option>
            ) : (
              <option value="erhverv">Dansk erhvervsuddannelse</option>
            )}
          </select>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Vælg kun det tillæg, der passer til din uddannelse.
          </p>
        </div>
        <div className="pt-1">
          <Checkbox
            id="child-under-18"
            label="Jeg har ét barn under 18 år"
            checked={harBarnUnder18}
            onChange={(checked) => {
              setHarBarnUnder18(checked);
              if (!checked) setErEnligForsorger(false);
            }}
          />
          <Checkbox
            id="single-parent"
            label="Forsørgertillæg til enlige forsørgere"
            checked={erEnligForsorger}
            disabled={!harBarnUnder18}
            onChange={setErEnligForsorger}
          />
        </div>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Et barn under 18 år giver automatisk det maksimale indkomstafhængige SU-tillæg og hæver årsfribeløbet med {formatKr(SU.freeAllowance.childUnder18Annual)}. Forsørgertillægget på {formatKr(SU.singleParentSupplement)} pr. måned før skat er et separat tillæg til berettigede enlige forsørgere.{" "}
        <a href={SU.sources.singleParentEligibility} target="_blank" rel="noopener noreferrer" className="underline">Se betingelserne på su.dk</a>.
      </p>

      <ResultCard
        label={antalMaaneder > 0 ? "Månedlig SU (før skat)" : "Ingen SU valgt i år"}
        value={antalMaaneder > 0 ? formatKr(beregning.monthlyGross) : "0 kr."}
        summary={antalMaaneder > 0 ? `${formatKr(beregning.monthlyGross)} om måneden før skat` : "Ingen SU valgt i år"}
        status={beregning.excess > 0 ? "Fribeløbet er overskredet" : "Under fribeløbet"}
        statusTone={beregning.excess > 0 ? "bad" : "good"}
        breakdown={
          [
                { label: `Årlig SU før skat (${antalMaaneder} mdr)`, value: formatKr(beregning.annualGross) },
                {
                  label: (
                    <>
                      Maks. SU-lån
                      <span className="block text-sm text-ink-3">
                        {harBarnUnder18
                          ? `Inkl. ${formatKr(SU.loan.parentMonthly)} forældrelån`
                          : `pr. måned fra ${SU.rules.minimumLoanAge} år`}
                      </span>
                    </>
                  ),
                  value: formatKr(beregning.studyLoan),
                },
              ]
        }
        actions={
            <>
              <CopyResultButton text={`${formatKr(beregning.monthlyGross)}/md før skat`} />
              <ShareCalculation
                getShareableLink={getShareableLink}
                calculatorName="SU-beregner"
                resultSummary={`${formatKr(beregning.monthlyGross)}/md før skat`}
              />
              <ResetButton onReset={handleReset} className="ml-auto" />
            </>
        }
      >
        <div className="mt-5 space-y-3">
      {beregning.youthAwayApprovalMissing && (
        <div
          role="note"
          className="rounded-md border-l-4 border-warn bg-warn-soft p-4 text-[0.9375rem]"
        >
          <p className="font-semibold text-ink">
            Udeboendesats kræver godkendelse
          </p>
          <p className="text-ink-2">
            En 18-19-årig får normalt hjemmeboende SU uden godkendelse. Beregningen bruger derfor den aktuelle hjemmeboende grundsats på {formatKr(SU.homewardBase)}. Med godkendelse vises den godkendte ungdomssats på {formatKr(SU.youthAway18To19Base)} før skat.
          </p>
        </div>
      )}

      {beregning.isParentalIncomeEstimate && !beregning.youthAwayApprovalMissing && (
        <div
          role="note"
          className="rounded-md border-l-4 border-warn bg-warn-soft p-4 text-[0.9375rem]"
        >
          <p className="font-semibold text-ink">
            Forældreindkomst påvirker satsen
          </p>
          <p className="text-ink-2">
            Den valgte sats er et grundbeløb før skat. Det samlede beløb afhænger af forældrenes indkomstgrundlag i {SU.parentalIncomeYear} og ligger mellem {formatKr(beregning.basisSU)} og {formatKr(beregning.maximumParentalIncomeSU ?? beregning.basisSU)} pr. måned. Beregningen bruger grundbeløbet og tilhørende fribeløbsscenario.
          </p>
        </div>
      )}

      {beregning.isLegacyEstimate && (
        <div
          role="note"
          className="rounded-md border-l-4 border-warn bg-warn-soft p-4 text-[0.9375rem]"
        >
          <p className="font-semibold text-ink">
            Sats fra den ældre ordning
          </p>
          <p className="text-ink-2">
            {uddannelse === "ungdom" && youthAgeGroup === "18to19" && !harBarnUnder18
              ? `18-19-årige i den gamle ordning har en grundsats på ${formatKr(SU.youthLegacy18To19Base)} og kan få et indkomstafhængigt tillæg op til ${formatKr(SU.homewardLegacy)} før skat.`
              : `Visse studerende, hvis uddannelse startede før ${SU.currentHomewardSchemeStart}, beholder den faste sats på ${formatKr(SU.homewardLegacy)} Fribeløbet følger den normale status, fordi den faste sats ikke er en indkomstreduktion.`}
          </p>
        </div>
      )}

      {harBarnUnder18 && (
        <div
          role="note"
          className="rounded-md border-l-4 border-accent bg-accent-soft p-4 text-[0.9375rem]"
        >
          <p className="font-semibold text-ink">
            Barnets påvirkning på SU og fribeløb
          </p>
          <p className="text-ink-2">
            Et barn under 18 år giver i den aktuelle ordning automatisk det maksimale indkomstafhængige SU-tillæg. I en ordning fra før {SU.currentHomewardSchemeStart} bevares den ældre faste sats. Barnet hæver også årsfribeløbet med {formatKr(SU.freeAllowance.childUnder18Annual)}. Det er ikke det samme som forsørgertillægget.
          </p>
        </div>
      )}

      {erEnligForsorger && (
        <div
          role="note"
          className="rounded-md border-l-4 border-accent bg-accent-soft p-4 text-[0.9375rem]"
        >
          <p className="font-semibold text-ink">
            Forsørgertillæg
          </p>
          <p className="text-ink-2">
            Det separate forsørgertillæg er {formatKr(SU.singleParentSupplement)} pr. måned før skat, når du er berettiget. Det er en beregnet sum sammen med den valgte SU og ikke én enkelt offentlig sats.
          </p>
        </div>
      )}

      <div aria-live="polite" aria-atomic="true">
        {beregning.excess > 0 ? (
          <div className="rounded-md border-l-4 border-bad bg-bad-soft p-4 text-[0.9375rem]">
            <p className="font-semibold text-ink">
              Dit beregnede fribeløb er overskredet
            </p>
            <p className="text-ink-2">
              Din bruttoarbejdsindkomst svarer til {formatKr(beregning.annualWorkIncomeAfterAM)} efter AM-bidrag for året. Det overstiger det beregnede årlige fribeløb på {formatKr(beregning.annualFreeAllowance)} med {formatKr(beregning.excess)}.
            </p>
            <p className="mt-1 text-ink-2">
              Overskridelsen kan føre til nedsættelse eller tilbagebetaling af SU og SU-lån. Udbetaling Danmark beregner det endelige beløb ud fra den enkelte situation.
            </p>
          </div>
        ) : (
          <div className="rounded-md bg-good-soft p-4 text-[0.9375rem]">
            <p className="text-ink">
              Du er under det beregnede fribeløb. Resterende efter AM-bidrag: {formatKr(beregning.annualFreeAllowance - beregning.annualWorkIncomeAfterAM)}
            </p>
          </div>
        )}
      </div>

        </div>
      </ResultCard>

        </div>
      )}
    </>
  );
}

/** The official rate overview and the partner box: page content, below the calculator. */
export function SuSatser({ aar = 2026 }: { aar?: number } = {}) {
  const SU = satserFor(aar).su;
  const formatKr = (beloeb: number) => formatCurrency(beloeb, "da", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  return (
    <div className="space-y-6">
      <div className="not-prose rounded-md bg-surface-2 p-4">
        <h3 className="mb-3 text-lg font-semibold text-ink">
          Officielle SU-satser {aar}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Videregående</p>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>Udeboende</span>
              <span>{formatKr(SU.udeboende)}/md</span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>Hjemmeboende, samlet sats</span>
              <span>
                {formatKr(SU.homewardBase)}-{formatKr(SU.homewardMaximum)}
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>Fribeløb med SU</span>
              <span>{formatKr(SU.freeAllowance.videregaaendeWithSu)}/md</span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>Handicaptillæg</span>
              <span>{formatKr(SU.disabilitySupplement.videregaaende)}/md</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ungdomsuddannelse og fælles satser
            </p>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>Udeboende (20+)</span>
              <span>{formatKr(SU.udeboende)}/md</span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>Udeboende (18-19, godkendt)</span>
              <span>{formatKr(SU.youthAway18To19Base)} + tillæg</span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>Fribeløb med handicaptillæg</span>
              <span>{formatKr(SU.freeAllowance.disabilityMonth)}/md</span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>Forsørgertillæg</span>
              <span>{formatKr(SU.singleParentSupplement)}/md</span>
            </div>
            <div className="flex flex-wrap justify-between gap-x-4 text-gray-700 dark:text-gray-300">
              <span>SU-lån</span>
              <span>{formatKr(SU.loan.ordinaryMonthly)}/md</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
            Visse uddannelser, der startede før {SU.currentHomewardSchemeStart}, kan følge en ældre ordning. På ungdomsuddannelse er 18-19-åriges grundsats {formatKr(SU.youthLegacy18To19Base)}, mens den faste sats fra 20 år er {formatKr(SU.homewardLegacy)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Kilder:{" "}
          <a href={SU.sources.homewardVideregaaende} target="_blank" rel="noopener noreferrer" className="underline">hjemmeboende VU</a>,{" "}
          <a href={SU.sources.homewardUngdomsuddannelse} target="_blank" rel="noopener noreferrer" className="underline">hjemmeboende ungdom</a>,{" "}
          <a href={SU.sources.udeboendeVideregaaende} target="_blank" rel="noopener noreferrer" className="underline">udeboende VU</a>,{" "}
          <a href={SU.sources.udeboendeUngdomsuddannelse} target="_blank" rel="noopener noreferrer" className="underline">ungdom</a>,{" "}
          <a href={SU.sources.freeAllowance} target="_blank" rel="noopener noreferrer" className="underline">fribeløb</a>,{" "}
          <a href={SU.sources.parents} target="_blank" rel="noopener noreferrer" className="underline">forsørgertillæg</a>,{" "}
          <a href={SU.sources.disability} target="_blank" rel="noopener noreferrer" className="underline">handicaptillæg</a> og{" "}
          <a href={SU.sources.loan} target="_blank" rel="noopener noreferrer" className="underline">SU-lån</a>. Alle beløb er verificeret {SU.verifiedAt}.
        </p>
      </div>
      <AffiliateBox
        placement="studiebooger"
        title="Spar på studiebøgerne"
        subtitle="Køb dit pensum billigere"
        links={[{ name: "Plusbog", description: "Stort udvalg af fag- og studiebøger til skarpe priser og hurtig levering.", url: partnerAdsLink("100622"), cta: "Se studiebøger hos Plusbog", highlight: true }]}
      />
    </div>
  );
}
