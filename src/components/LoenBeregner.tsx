"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { PrintResult } from "@/components/PrintResult";
import { InputField } from "@/components/InputField";
import { generateShareableLink, getStateFromUrl, CalculationState } from "@/lib/calculation-state";
import { trackCalculation, initScrollDepthTracking } from "@/lib/analytics";
import { setCalculationContext } from "@/lib/analytics-da";
import { bucketAmount, LOEN_SPAND_KR } from "@/lib/analytics-buckets";
import { erSatsAar, satserFor } from "@/lib/satser";
import { kommunerFor } from "@/lib/kommuner";
import { beregnSkat } from "@/lib/skattefordeling";
import { AarVaelger, AnimatedNumber, CopyResultButton, ForeloebigSats, ResetButton } from "@/components/ui";
import { useLocale } from '@/components/LocaleProvider';
import { formatCurrency, formatNumber } from '@/lib/format';

// Satserne for det valgte år fra sats-filerne (src/lib/satser/<år>.ts). Selve
// skatten regnes af den fælles skattemotor (src/lib/skattefordeling.ts).
function skattesatserFor(aar: number) {
  const s = satserFor(aar).skat;
  return {
    amBidrag: s.amBidrag,
    bundSkat: s.bundskat,
    kommuneSkatSnit: s.kommuneskatSnit,
    // Medlem af folkekirken uden valgt kommune: gennemsnittet for medlemmer.
    kirkeSkat: s.kirkeskatSnitMedlemmer,
  };
}

/** Forudindstillet kommuneskat i procent (landsgennemsnittet for `aar`). */
const kommuneskatStandard = (aar: number) =>
  Math.round(satserFor(aar).skat.kommuneskatSnit * 100 * 1000) / 1000;

/** Felter, som beregneren viser, til mærket for foreløbige satser. */
const VISTE_FELTER = ["skat.bundskat", "skat.mellemskatGraense", "skat.personfradrag", "skat.topskatGraense"] as const;

/**
 * Hvad «+ X kr mere i bruttoløn» regnes på. Stod håndskrevet som `1000` inde i
 * `useMemo` og som «1.000 kr» i den tekst, der henviser til det, så den samme
 * forhøjelse lå to steder. Én konstant, og teksten læser den.
 */
const EKSTRA_BRUTTO = 1000;

export interface LoenBeregnerProps {
  /** Rate year selected on first render (the page passes `AKTIVT_AAR`). */
  standardAar?: number;
  /** Years in the year selector (the page passes `valgbareAar()`). */
  valgbareAar?: readonly number[];
}

export default function LoenBeregner({ standardAar = 2026, valgbareAar = [] }: LoenBeregnerProps = {}) {
  const { locale } = useLocale();
  const [aar, setAar] = useState(standardAar);
  const SATSER = useMemo(() => satserFor(aar).skat, [aar]);
  const SKATTESATSER = useMemo(() => skattesatserFor(aar), [aar]);
  const KOMMUNER = useMemo(() => kommunerFor(aar), [aar]);
  const [bruttoLoen, setBruttoLoen] = useState<number>(40000);
  const [periode, setPeriode] = useState<"maaned" | "aar">("maaned");
  const [medKirkeskat, setMedKirkeskat] = useState(true);
  const [kommuneSkat, setKommuneSkat] = useState(() => kommuneskatStandard(standardAar));
  const [valgtKommune, setValgtKommune] = useState("");
  const [pension, setPension] = useState(0);
  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  // Load state from URL on mount
  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;

    const urlState = getStateFromUrl();
    if (urlState && urlState.type === 'loen') {
      const inputs = urlState.inputs;
      if (inputs.bruttoLoen !== undefined) setBruttoLoen(inputs.bruttoLoen);
      if (inputs.periode) setPeriode(inputs.periode);
      if (inputs.medKirkeskat !== undefined) setMedKirkeskat(inputs.medKirkeskat);
      if (inputs.kommuneSkat !== undefined) setKommuneSkat(inputs.kommuneSkat);
      if (inputs.pension !== undefined) setPension(inputs.pension);
      if (inputs.aar !== undefined && erSatsAar(Number(inputs.aar))) setAar(Number(inputs.aar));
    }
  }, []);

  // Get shareable link for current calculation
  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking("loen-efter-skat");
    const timer = setTimeout(() => {
      trackCalculation("loen-efter-skat");
      hasTracked.current = true;
    }, 2000);
    return () => { clearTimeout(timer); cleanupScroll(); };
  }, []);

  // Analytics: yearly salary in 100.000 kr. intervals, never the amount.
  useEffect(() => {
    setCalculationContext({ loen_spand: bucketAmount(periode === "aar" ? bruttoLoen : bruttoLoen * 12, LOEN_SPAND_KR) });
  }, [bruttoLoen, periode]);

  const handleReset = useCallback(() => {
    setBruttoLoen(40000);
    setPeriode("maaned");
    setMedKirkeskat(true);
    setAar(standardAar);
    setKommuneSkat(kommuneskatStandard(standardAar));
    setValgtKommune("");
    setPension(0);
  }, [standardAar]);

  // Et nyt år giver den valgte kommunes sats for det år, eller årets gennemsnit,
  // hvis brugeren stadig har gennemsnittet.
  const skiftAar = useCallback((nyt: number) => {
    const kommune = valgtKommune ? kommunerFor(nyt).find((k) => k.navn === valgtKommune) : undefined;
    if (kommune) setKommuneSkat(kommune.kommuneskat);
    else if (kommuneSkat === kommuneskatStandard(aar)) setKommuneSkat(kommuneskatStandard(nyt));
    setAar(nyt);
  }, [aar, kommuneSkat, valgtKommune]);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: 'loen',
      inputs: { bruttoLoen, periode, medKirkeskat, kommuneSkat, pension, aar },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [bruttoLoen, periode, medKirkeskat, kommuneSkat, pension, aar]);

  const kirkeSkatPct = valgtKommune
    ? (KOMMUNER.find(k => k.navn === valgtKommune)?.kirkeskat ?? SKATTESATSER.kirkeSkat * 100) / 100
    : SKATTESATSER.kirkeSkat;

  const beregning = useMemo(() => {
    // Konverter til årlig
    const aarligBrutto = periode === "maaned" ? bruttoLoen * 12 : bruttoLoen;
    const pensionsBidrag = aarligBrutto * (pension / 100);
    const skat = beregnSkat({
      bruttoloen: aarligBrutto,
      pensionsbidrag: pensionsBidrag,
      kommuneskat: kommuneSkat / 100,
      kirkeskat: medKirkeskat ? kirkeSkatPct : 0,
    }, SATSER);

    const amBidrag = skat?.amBidrag ?? 0;
    const loenEfterAM = skat?.indkomstEfterAm ?? 0;
    const samletSkat = skat ? skat.samletSkat - skat.amBidrag : 0;
    const aarligNetto = skat ? skat.nettoAar : 0;

    // Effektiv skatteprocent (AM-bidrag, skat og pension af bruttolønnen)
    const effektivSkat = aarligBrutto > 0
      ? ((amBidrag + samletSkat + pensionsBidrag) / aarligBrutto) * 100
      : 0;

    return {
      aarligBrutto,
      maanedligBrutto: aarligBrutto / 12,
      pensionsBidrag,
      amBidrag,
      loenEfterAM,
      beskaeftigelsesfradrag: skat?.beskFradrag ?? 0,
      jobfradrag: skat?.jobFradrag ?? 0,
      personfradrag: SATSER.personfradrag,
      bundGrundlag: skat?.bundGrundlag ?? 0,
      skattepligtigIndkomst: skat?.skattepligtig ?? 0,
      bundSkat: skat?.bundSkat ?? 0,
      kommuneSkatBeloeb: skat?.kommuneSkat ?? 0,
      kirkeSkatBeloeb: skat?.kirkeSkat ?? 0,
      mellemSkat: skat?.mellemSkat ?? 0,
      topSkat: skat?.topSkat ?? 0,
      topTopSkat: skat?.topTopSkat ?? 0,
      samletSkat,
      aarligNetto,
      maanedligNetto: aarligNetto / 12,
      effektivSkat,
      kirkeSkatPct,
    };
  }, [bruttoLoen, periode, medKirkeskat, kommuneSkat, kirkeSkatPct, pension, SATSER]);

  // Beregn gevinst ved den forhøjede bruttoløn
  const ekstraBeregning = useMemo(() => {
    if (periode !== "maaned") return null;
    const nyBrutto = (bruttoLoen + EKSTRA_BRUTTO) * 12;
    const skat = beregnSkat({
      bruttoloen: nyBrutto,
      pensionsbidrag: nyBrutto * (pension / 100),
      kommuneskat: kommuneSkat / 100,
      kirkeskat: medKirkeskat ? kirkeSkatPct : 0,
    }, SATSER);
    if (!skat) return null;
    return Math.round(skat.nettoAar / 12 - beregning.maanedligNetto);
  }, [bruttoLoen, periode, medKirkeskat, kommuneSkat, kirkeSkatPct, pension, beregning.maanedligNetto, SATSER]);

  const formatKr = (beloeb: number) => formatCurrency(beloeb, locale, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const formatPct = (pct: number) => formatNumber(pct, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className="space-y-8 print-area">
      <div>
        <AarVaelger aar={aar} valg={valgbareAar} onChange={skiftAar} />
        <ForeloebigSats aar={aar} felter={VISTE_FELTER} />
      </div>
      {/* Input */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <InputField
            label={`Bruttoløn (${periode === "maaned" ? "pr. måned" : "pr. år"})`}
            value={bruttoLoen}
            onChange={setBruttoLoen}
            min={0}
            max={periode === "maaned" ? 500000 : 6000000}
            step={1000}
            required
            unit="kr"
            helpText={periode === "maaned" ? "Din månedlige løn før skat" : "Din årlige løn før skat"}
          />

          <div>
            <label id="loen-periode-gruppe" className="block text-sm font-medium mb-2 dark:text-gray-200">Periode</label>
            <div className="flex gap-4" role="group" aria-labelledby="loen-periode-gruppe">
              <button type="button"
                onClick={() => setPeriode("maaned")}
                className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                  periode === "maaned"
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                    : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 dark:text-gray-300"
                }`}
              >
                Månedlig
              </button>
              <button type="button"
                onClick={() => setPeriode("aar")}
                className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                  periode === "aar"
                    ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                    : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 dark:text-gray-300"
                }`}
              >
                Årlig
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="loen-kommune" className="block text-sm font-medium mb-2 dark:text-gray-200">
              Kommune
            </label>
            <select
              id="loen-kommune"
              value={valgtKommune}
              onChange={(e) => {
                const kommuneNavn = e.target.value;
                setValgtKommune(kommuneNavn);
                if (kommuneNavn) {
                  const kommune = KOMMUNER.find(k => k.navn === kommuneNavn);
                  if (kommune) {
                    setKommuneSkat(kommune.kommuneskat);
                    setMedKirkeskat(true);
                  }
                }
              }}
              className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">Manuel indtastning (gennemsnit)</option>
              {KOMMUNER.map(k => (
                <option key={k.navn} value={k.navn}>
                  {k.navn} ({formatNumber(k.kommuneskat, locale)} %)
                </option>
              ))}
            </select>
            {valgtKommune && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Kirkeskat: {formatNumber(KOMMUNER.find(k => k.navn === valgtKommune)?.kirkeskat ?? SKATTESATSER.kirkeSkat * 100, locale)} %
              </p>
            )}
            {!valgtKommune && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Vælg kommune for præcis beregning
              </p>
            )}
          </div>

          {!valgtKommune && (
            <InputField
              label="Kommuneskat (%)"
              value={kommuneSkat}
              onChange={setKommuneSkat}
              min={20}
              max={30}
              step={0.01}
              unit="%"
              helpText={`Forudindstillet: ${formatNumber(
                SKATTESATSER.kommuneSkatSnit * 100,
                locale,
                { maximumFractionDigits: 3 }
              )} %`}
            />
          )}

          <InputField
            label="Arbejdsgiver pension (%)"
            value={pension}
            onChange={setPension}
            min={0}
            max={20}
            step={1}
            unit="%"
          />

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="kirkeskat"
              checked={medKirkeskat}
              onChange={(e) => setMedKirkeskat(e.target.checked)}
              className="w-4 h-4"
            />
            <label htmlFor="kirkeskat" className="text-sm dark:text-gray-300">
              Medlem af folkekirken (kirkeskat)
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <ResetButton onReset={handleReset} />
      </div>

      {/* Resultat */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-green-100 dark:bg-green-900/30 rounded-xl text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Du får udbetalt (måned)</p>
          <p className="text-4xl font-bold text-green-700 dark:text-green-400">
            <AnimatedNumber value={beregning.maanedligNetto} formatFn={formatKr} />
          </p>
        </div>
        <div className="p-6 bg-green-50 dark:bg-green-900/20 rounded-xl text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Du får udbetalt (år)</p>
          <p className="text-4xl font-bold text-green-600 dark:text-green-400">
            <AnimatedNumber value={beregning.aarligNetto} formatFn={formatKr} />
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Effektiv skatteprocent: <strong className="dark:text-white">{formatPct(beregning.effektivSkat)} %</strong>
          </p>
        </div>
        {ekstraBeregning !== null && (
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {formatNumber(EKSTRA_BRUTTO, locale)} kr mere i bruttoløn ={" "}
              <strong className="text-green-700 dark:text-green-400">+{ekstraBeregning} kr</strong>{" "}
              netto/md
            </p>
          </div>
        )}
      </div>

      {/* Share, Copy and Print buttons */}
      <div className="flex flex-wrap justify-center gap-3">
        <CopyResultButton text={`${formatKr(beregning.maanedligBrutto)} brutto → ${formatKr(beregning.maanedligNetto)} netto`} />
        <ShareCalculation
          getShareableLink={getShareableLink}
          calculatorName="Lønberegner"
          resultSummary={`${formatKr(beregning.maanedligBrutto)} brutto → ${formatKr(beregning.maanedligNetto)} netto`}
        />
        <PrintResult
          calculatorName="Lønberegner"
          resultSummary={`${formatKr(beregning.maanedligBrutto)} brutto → ${formatKr(beregning.maanedligNetto)} netto`}
        />
      </div>

      {/* Detaljeret breakdown */}
      <details className="bg-gray-50 dark:bg-gray-800 rounded-lg">
        <summary className="p-4 cursor-pointer font-medium dark:text-gray-200">
          Se detaljeret beregning
        </summary>
        <div className="p-4 pt-0 space-y-2 text-sm dark:text-gray-300">
          <div className="flex justify-between">
            <span>Årlig bruttoløn</span>
            <span>{formatKr(beregning.aarligBrutto)}</span>
          </div>
          {beregning.pensionsBidrag > 0 && (
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>- Pension</span>
              <span>{formatKr(beregning.pensionsBidrag)}</span>
            </div>
          )}
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>- AM-bidrag (8 %)</span>
            <span>{formatKr(beregning.amBidrag)}</span>
          </div>
          <div className="flex justify-between font-medium border-t dark:border-gray-600 pt-2">
            <span>A-indkomst før skat</span>
            <span>{formatKr(beregning.loenEfterAM)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>- Personfradrag</span>
            <span>{formatKr(beregning.personfradrag)}</span>
          </div>
          <div className="flex justify-between border-t dark:border-gray-600 pt-2">
            <span>Grundlag for bundskat</span>
            <span>{formatKr(beregning.bundGrundlag)}</span>
          </div>
          <div className="flex justify-between text-red-600 dark:text-red-400">
            <span>Bundskat (12,01 %)</span>
            <span>{formatKr(beregning.bundSkat)}</span>
          </div>
          <div className="flex justify-between text-gray-600 dark:text-gray-400">
            <span>- Beskæftigelsesfradrag</span>
            <span>{formatKr(beregning.beskaeftigelsesfradrag)}</span>
          </div>
          {beregning.jobfradrag > 0 && (
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>- Jobfradrag</span>
              <span>{formatKr(beregning.jobfradrag)}</span>
            </div>
          )}
          <div className="flex justify-between border-t dark:border-gray-600 pt-2">
            <span>Grundlag for kommune- og kirkeskat</span>
            <span>{formatKr(beregning.skattepligtigIndkomst)}</span>
          </div>
          <div className="flex justify-between text-red-600 dark:text-red-400">
            <span>Kommuneskat ({formatNumber(kommuneSkat, "da")} %)</span>
            <span>{formatKr(beregning.kommuneSkatBeloeb)}</span>
          </div>
          {medKirkeskat && (
            <div className="flex justify-between text-red-600 dark:text-red-400">
              <span>Kirkeskat ({(beregning.kirkeSkatPct * 100).toFixed(2).replace('.', ',')} %)</span>
              <span>{formatKr(beregning.kirkeSkatBeloeb)}</span>
            </div>
          )}
          {beregning.mellemSkat > 0 && (
            <div className="flex justify-between text-red-600 dark:text-red-400">
              <span>Mellemskat (7,5 %)</span>
              <span>{formatKr(beregning.mellemSkat)}</span>
            </div>
          )}
          {beregning.topSkat > 0 && (
            <div className="flex justify-between text-red-600 dark:text-red-400">
              <span>Topskat (7,5 %)</span>
              <span>{formatKr(beregning.topSkat)}</span>
            </div>
          )}
          {beregning.topTopSkat > 0 && (
            <div className="flex justify-between text-red-600 dark:text-red-400">
              <span>Top-topskat (5 %)</span>
              <span>{formatKr(beregning.topTopSkat)}</span>
            </div>
          )}
          <div className="flex justify-between font-medium border-t dark:border-gray-600 pt-2 text-red-700 dark:text-red-400">
            <span>Samlet skat</span>
            <span>{formatKr(beregning.samletSkat)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg border-t dark:border-gray-600 pt-2 text-green-700 dark:text-green-400">
            <span>Årlig nettoløn</span>
            <span>{formatKr(beregning.aarligNetto)}</span>
          </div>
        </div>
      </details>
    </div>
  );
}
