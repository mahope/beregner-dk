"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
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
import { SU_2026 } from "@/lib/satser-2026";
import { AffiliateBox } from "./AffiliateBox";
import { partnerAdsLink } from "@/lib/partner-ads";

type Boligstatus = SuHousing;
type Uddannelsestype = SuEducation;

export default function SUBeregner() {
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

    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("s");
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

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
      }),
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
        <div className="space-y-8">
      <fieldset>
        <legend className="block text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
          Uddannelsestype
        </legend>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            type="button"
            aria-pressed={uddannelse === "videregaaende"}
            onClick={() => {
              setUddannelse("videregaaende");
              if (disabilityType === "erhverv") setDisabilityType("none");
            }}
            className={`p-4 rounded-lg border-2 text-left transition-colors ${
              uddannelse === "videregaaende"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400"
                : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
            }`}
          >
            <div className="font-medium text-gray-900 dark:text-white">Videregående uddannelse</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Universitet, professionsbachelor og erhvervsakademi
            </div>
          </button>
          <button
            type="button"
            aria-pressed={uddannelse === "ungdom"}
            onClick={() => {
              setUddannelse("ungdom");
              if (disabilityType === "videregaaende") setDisabilityType("none");
            }}
            className={`p-4 rounded-lg border-2 text-left transition-colors ${
              uddannelse === "ungdom"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400"
                : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
            }`}
          >
            <div className="font-medium text-gray-900 dark:text-white">Ungdomsuddannelse</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Gymnasium, HF, EUX og erhvervsuddannelse
            </div>
          </button>
        </div>
      </fieldset>

      {uddannelse === "ungdom" && (
        <fieldset>
          <legend className="block text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
            Alder
          </legend>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              aria-pressed={youthAgeGroup === "18to19"}
              onClick={() => {
                setYouthAgeGroup("18to19");
                setYouthAwayApproved(false);
              }}
              className={`p-4 rounded-lg border-2 text-left transition-colors ${
                youthAgeGroup === "18to19"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400"
                  : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
              }`}
            >
              <div className="font-medium text-gray-900 dark:text-white">18-19 år</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Udeboendesats kræver som udgangspunkt godkendelse</div>
            </button>
            <button
              type="button"
              aria-pressed={youthAgeGroup === "20plus"}
              onClick={() => setYouthAgeGroup("20plus")}
              className={`p-4 rounded-lg border-2 text-left transition-colors ${
                youthAgeGroup === "20plus"
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400"
                  : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
              }`}
            >
              <div className="font-medium text-gray-900 dark:text-white">20+ år</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Fuld udeboendesats ved godkendt bopæl</div>
            </button>
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="block text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">
          Boligsituation
        </legend>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            type="button"
            aria-pressed={boligstatus === "udeboende"}
            onClick={() => setBoligstatus("udeboende")}
            className={`p-4 rounded-lg border-2 text-left transition-colors ${
              boligstatus === "udeboende"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400"
                : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
            }`}
          >
            <div className="font-medium text-gray-900 dark:text-white">Udeboende</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Bor ikke hos forældre</div>
          </button>
          <button
            type="button"
            aria-pressed={boligstatus === "hjemmeboende"}
            onClick={() => setBoligstatus("hjemmeboende")}
            className={`p-4 rounded-lg border-2 text-left transition-colors ${
              boligstatus === "hjemmeboende"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-400"
                : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
            }`}
          >
            <div className="font-medium text-gray-900 dark:text-white">Hjemmeboende</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Bor hos forældre</div>
          </button>
        </div>
      </fieldset>

      {boligstatus === "hjemmeboende" && (
        <div className="flex items-start gap-2">
          <input
            type="checkbox"
            id="legacy-homeward"
            checked={homewardScheme === "legacy"}
            onChange={(event) =>
              setHomewardScheme(event.target.checked ? "legacy" : "current")
            }
            className="mt-1 w-4 h-4"
          />
          <label htmlFor="legacy-homeward" className="text-sm text-gray-700 dark:text-gray-300">
            Jeg er omfattet af en ordning, der startede før {SU_2026.currentHomewardSchemeStart}
          </label>
        </div>
      )}

      {uddannelse === "ungdom" &&
        youthAgeGroup === "18to19" &&
        boligstatus === "udeboende" &&
        !harBarnUnder18 && (
          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="youth-away-approved"
              checked={youthAwayApproved}
              onChange={(event) => setYouthAwayApproved(event.target.checked)}
              className="mt-1 w-4 h-4"
            />
            <label htmlFor="youth-away-approved" className="text-sm text-gray-700 dark:text-gray-300">
              Jeg har godkendelse til udeboendesats
            </label>
          </div>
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

      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          id="non-su-enrolled"
          checked={nonSuStatus === "enrolled"}
          onChange={(event) =>
            setNonSuStatus(event.target.checked ? "enrolled" : "notStudying")
          }
          className="mt-1 w-4 h-4"
        />
        <label htmlFor="non-su-enrolled" className="text-sm text-gray-700 dark:text-gray-300">
          Jeg er fortsat indskrevet i de øvrige måneder
        </label>
      </div>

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
        <div className="space-y-3 pt-1">
          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="child-under-18"
              checked={harBarnUnder18}
              onChange={(event) => {
                const checked = event.target.checked;
                setHarBarnUnder18(checked);
                if (!checked) setErEnligForsorger(false);
              }}
              className="mt-1 w-4 h-4"
            />
            <label htmlFor="child-under-18" className="text-sm text-gray-700 dark:text-gray-300">
              Jeg har ét barn under 18 år
            </label>
          </div>
          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="single-parent"
              checked={erEnligForsorger}
              disabled={!harBarnUnder18}
              onChange={(event) => setErEnligForsorger(event.target.checked)}
              className="mt-1 w-4 h-4 disabled:opacity-50"
            />
            <label htmlFor="single-parent" className="text-sm text-gray-700 dark:text-gray-300">
              Forsørgertillæg til enlige forsørgere
            </label>
          </div>
        </div>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Et barn under 18 år giver automatisk det maksimale indkomstafhængige SU-tillæg og hæver årsfribeløbet med {formatKr(SU_2026.freeAllowance.childUnder18Annual)}. Forsørgertillægget på {formatKr(SU_2026.singleParentSupplement)} pr. måned før skat er et separat tillæg til berettigede enlige forsørgere.{" "}
        <a href={SU_2026.sources.singleParentEligibility} target="_blank" rel="noopener noreferrer" className="underline">Se betingelserne på su.dk</a>.
      </p>

      <ResultCard
        label={antalMaaneder > 0 ? "Månedlig SU (før skat)" : "Ingen SU valgt i år"}
        value={hasLoadedUrlState ? (antalMaaneder > 0 ? formatKr(beregning.monthlyGross) : "0 kr.") : null}
        emptyText="Henter din beregning …"
        summary={hasLoadedUrlState ? `${formatKr(beregning.monthlyGross)} om måneden før skat` : undefined}
        status={hasLoadedUrlState ? (beregning.excess > 0 ? "Fribeløbet er overskredet" : "Under fribeløbet") : undefined}
        statusTone={beregning.excess > 0 ? "bad" : "good"}
        className="min-h-[15rem]"
        breakdown={
          hasLoadedUrlState
            ? [
                { label: `Årlig SU før skat (${antalMaaneder} mdr)`, value: formatKr(beregning.annualGross) },
                {
                  label: (
                    <>
                      Maks. SU-lån
                      <span className="block text-sm text-ink-3">
                        {harBarnUnder18
                          ? `Inkl. ${formatKr(SU_2026.loan.parentMonthly)} forældrelån`
                          : `pr. måned fra ${SU_2026.rules.minimumLoanAge} år`}
                      </span>
                    </>
                  ),
                  value: formatKr(beregning.studyLoan),
                },
              ]
            : undefined
        }
        actions={
          hasLoadedUrlState ? (
            <>
              <CopyResultButton text={`${formatKr(beregning.monthlyGross)}/md før skat`} />
              <ShareCalculation
                getShareableLink={getShareableLink}
                calculatorName="SU-beregner"
                resultSummary={`${formatKr(beregning.monthlyGross)}/md før skat`}
              />
              <ResetButton onReset={handleReset} className="ml-auto" />
            </>
          ) : undefined
        }
      >
        {hasLoadedUrlState && (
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
            En 18-19-årig får normalt hjemmeboende SU uden godkendelse. Beregningen bruger derfor den aktuelle hjemmeboende grundsats på {formatKr(SU_2026.homewardBase)}. Med godkendelse vises den godkendte ungdomssats på {formatKr(SU_2026.youthAway18To19Base)} før skat.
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
            Den valgte sats er et grundbeløb før skat. Det samlede beløb afhænger af forældrenes indkomstgrundlag i {SU_2026.parentalIncomeYear} og ligger mellem {formatKr(beregning.basisSU)} og {formatKr(beregning.maximumParentalIncomeSU ?? beregning.basisSU)} pr. måned. Beregningen bruger grundbeløbet og tilhørende fribeløbsscenario.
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
              ? `18-19-årige i den gamle ordning har en grundsats på ${formatKr(SU_2026.youthLegacy18To19Base)} og kan få et indkomstafhængigt tillæg op til ${formatKr(SU_2026.homewardLegacy)} før skat.`
              : `Visse studerende, hvis uddannelse startede før ${SU_2026.currentHomewardSchemeStart}, beholder den faste sats på ${formatKr(SU_2026.homewardLegacy)} Fribeløbet følger den normale status, fordi den faste sats ikke er en indkomstreduktion.`}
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
            Et barn under 18 år giver i den aktuelle ordning automatisk det maksimale indkomstafhængige SU-tillæg. I en ordning fra før {SU_2026.currentHomewardSchemeStart} bevares den ældre faste sats. Barnet hæver også årsfribeløbet med {formatKr(SU_2026.freeAllowance.childUnder18Annual)}. Det er ikke det samme som forsørgertillægget.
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
            Det separate forsørgertillæg er {formatKr(SU_2026.singleParentSupplement)} pr. måned før skat, når du er berettiget. Det er en beregnet sum sammen med den valgte SU og ikke én enkelt offentlig sats.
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
        )}
      </ResultCard>

        </div>
      )}
    </>
  );
}

/** The official rate overview and the partner box: page content, below the calculator. */
export function SuSatser() {
  const formatKr = (beloeb: number) => formatCurrency(beloeb, "da", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  return (
    <div className="space-y-6">
      <div className="not-prose rounded-md bg-surface-2 p-4">
        <h3 className="mb-3 text-lg font-semibold text-ink">
          Officielle SU-satser 2026
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Videregående</p>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>Udeboende</span>
              <span>{formatKr(SU_2026.udeboende)}/md</span>
            </div>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>Hjemmeboende, samlet sats</span>
              <span>
                {formatKr(SU_2026.homewardBase)}-{formatKr(SU_2026.homewardMaximum)}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>Fribeløb med SU</span>
              <span>{formatKr(SU_2026.freeAllowance.videregaaendeWithSu)}/md</span>
            </div>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>Handicaptillæg</span>
              <span>{formatKr(SU_2026.disabilitySupplement.videregaaende)}/md</span>
            </div>
          </div>
          <div className="space-y-1">
            <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">
              Ungdomsuddannelse og fælles satser
            </p>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>Udeboende (20+)</span>
              <span>{formatKr(SU_2026.udeboende)}/md</span>
            </div>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>Udeboende (18-19, godkendt)</span>
              <span>{formatKr(SU_2026.youthAway18To19Base)} + tillæg</span>
            </div>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>Fribeløb med handicaptillæg</span>
              <span>{formatKr(SU_2026.freeAllowance.disabilityMonth)}/md</span>
            </div>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>Forsørgertillæg</span>
              <span>{formatKr(SU_2026.singleParentSupplement)}/md</span>
            </div>
            <div className="flex justify-between gap-4 text-gray-700 dark:text-gray-300">
              <span>SU-lån</span>
              <span>{formatKr(SU_2026.loan.ordinaryMonthly)}/md</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
            Visse uddannelser, der startede før {SU_2026.currentHomewardSchemeStart}, kan følge en ældre ordning. På ungdomsuddannelse er 18-19-åriges grundsats {formatKr(SU_2026.youthLegacy18To19Base)}, mens den faste sats fra 20 år er {formatKr(SU_2026.homewardLegacy)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Kilder:{" "}
          <a href={SU_2026.sources.homewardVideregaaende} target="_blank" rel="noopener noreferrer" className="underline">hjemmeboende VU</a>,{" "}
          <a href={SU_2026.sources.homewardUngdomsuddannelse} target="_blank" rel="noopener noreferrer" className="underline">hjemmeboende ungdom</a>,{" "}
          <a href={SU_2026.sources.udeboendeVideregaaende} target="_blank" rel="noopener noreferrer" className="underline">udeboende VU</a>,{" "}
          <a href={SU_2026.sources.udeboendeUngdomsuddannelse} target="_blank" rel="noopener noreferrer" className="underline">ungdom</a>,{" "}
          <a href={SU_2026.sources.freeAllowance} target="_blank" rel="noopener noreferrer" className="underline">fribeløb</a>,{" "}
          <a href={SU_2026.sources.parents} target="_blank" rel="noopener noreferrer" className="underline">forsørgertillæg</a>,{" "}
          <a href={SU_2026.sources.disability} target="_blank" rel="noopener noreferrer" className="underline">handicaptillæg</a> og{" "}
          <a href={SU_2026.sources.loan} target="_blank" rel="noopener noreferrer" className="underline">SU-lån</a>. Alle beløb er verificeret {SU_2026.verifiedAt}.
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
