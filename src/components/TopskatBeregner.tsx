'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { ChartColumn } from 'lucide-react';
import { ShareCalculation } from '@/components/ShareCalculation';
import { AarVaelger, CopyResultButton, ForeloebigSats, ResetButton } from '@/components/ui';
import { generateShareableLink, getStateFromUrl, CalculationState } from '@/lib/calculation-state';
import { trackCalculation, initScrollDepthTracking } from '@/lib/analytics';
import { erSatsAar, satserFor } from "@/lib/satser";
import { formatBelob } from "@/lib/format";
import { beregnSkat } from "@/lib/skattefordeling";
import { SKATTELOFT_MED_AM_PCT, SKATTELOFT_PCT, TOPTOPSKAT as TOP_TOPSKAT_PCT, bruttoGraense, marginalSkatPct } from "@/lib/topskat-eksempler";

// Satser pr. år fra sats-filerne (src/lib/satser/<år>.ts). Selve skatten regnes
// af den fælles skattemotor (src/lib/skattefordeling.ts).
const kommuneSnitPct = (aar: number) => (satserFor(aar).skat.kommuneskatSnit * 100).toFixed(3);
// Kirkeskat for et medlem uden valgt kommune: gennemsnittet for medlemmer.
const kirkeskatSnitPct = (aar: number) => (satserFor(aar).skat.kirkeskatSnitMedlemmer * 100).toFixed(3);

export interface TopskatBeregnerProps {
  /** Rate year selected on first render (the page passes `AKTIVT_AAR`). */
  standardAar?: number;
  /** Years in the year selector (the page passes `valgbareAar()`). */
  valgbareAar?: readonly number[];
}

export default function TopskatBeregner({ standardAar = 2026, valgbareAar = [] }: TopskatBeregnerProps = {}) {
  const [aar, setAar] = useState(standardAar);
  const SATSER = satserFor(aar).skat;
  const MELLEMSKAT_GRAENSE = SATSER.mellemskatGraense;
  const TOPSKAT_GRAENSE = SATSER.topskatGraense;
  const TOP_TOPSKAT_GRAENSE = SATSER.topTopskatGraense;
  const KOMMUNE_SNIT = SATSER.kommuneskatSnit;
  const KIRKESKAT_SNIT = SATSER.kirkeskatSnitMedlemmer;
  const [aarsindkomst, setAarsindkomst] = useState<string>('600000');
  const [kommuneSkat, setKommuneSkat] = useState<string>(() => kommuneSnitPct(standardAar));
  const [kirkeskat, setKirkeskat] = useState(false);
  const [kirkeSkatPct, setKirkeSkatPct] = useState<string>(() => kirkeskatSnitPct(standardAar));

  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;
    const urlState = getStateFromUrl();
    if (urlState && urlState.type === 'topskat') {
      const inputs = urlState.inputs;
      if (inputs.aarsindkomst !== undefined) setAarsindkomst(inputs.aarsindkomst);
      if (inputs.kommuneSkat !== undefined) setKommuneSkat(inputs.kommuneSkat);
      if (inputs.kirkeskat !== undefined) setKirkeskat(inputs.kirkeskat);
      if (inputs.kirkeSkatPct !== undefined) setKirkeSkatPct(inputs.kirkeSkatPct);
      if (inputs.aar !== undefined && erSatsAar(Number(inputs.aar))) setAar(Number(inputs.aar));
    }
  }, []);

  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking('topskat');
    const timer = setTimeout(() => {
      trackCalculation('topskat');
      hasTracked.current = true;
    }, 2000);
    return () => { clearTimeout(timer); cleanupScroll(); };
  }, []);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: 'topskat',
      inputs: { aarsindkomst, kommuneSkat, kirkeskat, kirkeSkatPct, aar },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [aarsindkomst, kommuneSkat, kirkeskat, kirkeSkatPct, aar]);

  const handleReset = useCallback(() => {
    setAarsindkomst('600000');
    setKommuneSkat(kommuneSnitPct(standardAar));
    setKirkeskat(false);
    setKirkeSkatPct(kirkeskatSnitPct(standardAar));
    setAar(standardAar);
  }, [standardAar]);

  // Står satserne stadig på årets gennemsnit, følger de med til det nye år.
  const skiftAar = useCallback((nyt: number) => {
    if (kommuneSkat === kommuneSnitPct(aar)) setKommuneSkat(kommuneSnitPct(nyt));
    if (kirkeSkatPct === kirkeskatSnitPct(aar)) setKirkeSkatPct(kirkeskatSnitPct(nyt));
    setAar(nyt);
  }, [aar, kommuneSkat, kirkeSkatPct]);

  const result = useMemo(() => {
    const brutto = parseFloat(aarsindkomst) || 0;
    if (brutto <= 0) return null;

    // Tomme felter falder tilbage til snittet. Snittene er brøker, så de
    // ganges med 100 før divisionen (ellers blev skatten 0,25 %).
    const komPct = (parseFloat(kommuneSkat) || KOMMUNE_SNIT * 100) / 100;
    const kirPct = kirkeskat ? (parseFloat(kirkeSkatPct) || KIRKESKAT_SNIT * 100) / 100 : 0;

    const skat = beregnSkat({ bruttoloen: brutto, kommuneskat: komPct, kirkeskat: kirPct }, SATSER);
    if (!skat) return null;
    const {
      amBidrag,
      indkomstEfterAm,
      beskFradrag,
      jobFradrag,
      samletSkat,
    } = skat;
    const bundSkatBeloeb = skat.bundSkat;
    const kommuneSkatBeloeb = skat.kommuneSkat;
    const kirkeSkatBeloeb = skat.kirkeSkat;
    const mellemSkatBeloeb = skat.mellemSkat;
    const topSkatBeloeb = skat.topSkat;
    const topTopSkatBeloeb = skat.topTopSkat;
    const betalerMellemskat = skat.betalerMellemskat;
    const betalerTopskat = skat.betalerTopskat;
    const betalerTopTopskat = indkomstEfterAm > TOP_TOPSKAT_GRAENSE;
    const nettoLoen = skat.nettoAar;
    const effektivSkat = skat.effektivSkat;

    // Marginal skatteprocent (skat af den sidst tjente krone). AM-bidraget
    // tages først, og resten af kronen beskattes med indkomstskatterne.
    // Formlen har sin egen forfatter i modulet, fordi `samletSkat` regnes trin
    // for trin ovenfor og derfor ikke må kappes — en kappet procent ville
    // modsige beløbet i samme kort.
    const marginalPct = marginalSkatPct(indkomstEfterAm, komPct, kirPct, SATSER);

    // Hvad skal du tjene før topskat?
    // Samme omregning som brødteksten og FAQ-svaret bruger, så værktøjet og
    // teksten ikke kan vise to forskellige bruttoindkomster for samme grænse.
    const topSkatBruttoGraense = bruttoGraense(TOPSKAT_GRAENSE, 1, SATSER.amBidrag);
    const mellemSkatBruttoGraense = bruttoGraense(MELLEMSKAT_GRAENSE, 1, SATSER.amBidrag);

    return {
      brutto,
      amBidrag: Math.round(amBidrag),
      indkomstEfterAm: Math.round(indkomstEfterAm),
      beskFradrag: Math.round(beskFradrag),
      jobFradrag: Math.round(jobFradrag),
      bundSkatBeloeb: Math.round(bundSkatBeloeb),
      kommuneSkatBeloeb: Math.round(kommuneSkatBeloeb),
      kirkeSkatBeloeb: Math.round(kirkeSkatBeloeb),
      mellemSkatBeloeb: Math.round(mellemSkatBeloeb),
      betalerMellemskat,
      topSkatBeloeb: Math.round(topSkatBeloeb),
      betalerTopskat,
      topTopSkatBeloeb: Math.round(topTopSkatBeloeb),
      betalerTopTopskat,
      samletSkat: Math.round(samletSkat),
      nettoLoen: Math.round(nettoLoen),
      effektivSkat: Math.round(effektivSkat * 10) / 10,
      marginalPct,
      topSkatBruttoGraense,
      mellemSkatBruttoGraense,
      overMellemskat: Math.max(0, Math.round(indkomstEfterAm - MELLEMSKAT_GRAENSE)),
      overTopskat: Math.max(0, Math.round(indkomstEfterAm - TOPSKAT_GRAENSE)),
    };
  }, [aarsindkomst, kommuneSkat, kirkeskat, kirkeSkatPct, SATSER, KOMMUNE_SNIT, KIRKESKAT_SNIT, MELLEMSKAT_GRAENSE, TOPSKAT_GRAENSE, TOP_TOPSKAT_GRAENSE]);

  const formatKr = (n: number) => n.toLocaleString('da-DK');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 md:p-8">
      <AarVaelger aar={aar} valg={valgbareAar} onChange={skiftAar} />
      <ForeloebigSats aar={aar} felter={["skat.mellemskatGraense"]} />
      <div className="grid md:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <div>
            <label htmlFor="topskat-aarsindkomst" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">Bruttoindkomst (pr. år)</label>
            <div className="relative">
              <input id="topskat-aarsindkomst" type="number" value={aarsindkomst} onChange={(e) => setAarsindkomst(e.target.value)} className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">kr</span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              = {formatKr(Math.round((parseFloat(aarsindkomst) || 0) / 12))} kr./md
            </p>
          </div>

          <div>
            <label htmlFor="topskat-kommuneskat" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">Kommuneskat (%)</label>
            <div className="relative">
              <input id="topskat-kommuneskat" type="number" step="0.01" value={kommuneSkat} onChange={(e) => setKommuneSkat(e.target.value)} className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white" />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">%</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="kirkeskat"
              checked={kirkeskat}
              onChange={(e) => setKirkeskat(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
            <label htmlFor="kirkeskat" className="text-sm text-gray-700 dark:text-gray-200">
              Betaler kirkeskat ({kirkeSkatPct} %)
            </label>
          </div>

          <div className="flex justify-end">
            <ResetButton onReset={handleReset} />
          </div>
        </div>

        {/* Results */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6">
          {result ? (
            <div className="space-y-4 animate-fade-in">
              {/* Status */}
              {result.betalerTopskat ? (
                <div className="bg-red-100 dark:bg-red-900/30 rounded-lg p-4 text-center">
                  <div className="text-sm font-medium text-red-800 dark:text-red-300">Du betaler topskat</div>
                  <div className="text-2xl font-bold text-red-600 dark:text-red-400">{formatKr(result.topSkatBeloeb)} kr./år</div>
                  <div className="text-xs text-red-700 dark:text-red-400 mt-1">
                    {formatKr(result.overTopskat)} kr. over topskattegrænsen
                  </div>
                </div>
              ) : result.betalerMellemskat ? (
                <div className="bg-yellow-100 dark:bg-yellow-900/30 rounded-lg p-4 text-center">
                  <div className="text-sm font-medium text-yellow-800 dark:text-yellow-300">Du betaler mellemskat, men ikke topskat</div>
                  <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{formatKr(result.mellemSkatBeloeb)} kr./år</div>
                  <div className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                    Du mangler {formatKr(Math.round(TOPSKAT_GRAENSE - result.indkomstEfterAm))} kr. i at nå topskattegrænsen
                  </div>
                </div>
              ) : (
                <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-4 text-center">
                  <div className="text-sm font-medium text-green-800 dark:text-green-300">Du betaler hverken mellemskat eller topskat</div>
                  <div className="text-xs text-green-700 dark:text-green-400 mt-1">
                    Du kan tjene {formatKr(result.mellemSkatBruttoGraense - result.brutto)} kr. mere årligt før mellemskat
                  </div>
                </div>
              )}

              {/* Nøgletal */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white dark:bg-gray-700 rounded-lg p-3 shadow-sm">
                  <div className="text-xs text-gray-500 dark:text-gray-400">Effektiv skat</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">{result.effektivSkat} %</div>
                </div>
                <div className="bg-white dark:bg-gray-700 rounded-lg p-3 shadow-sm">
                  <div className="text-xs text-gray-500 dark:text-gray-400">Marginalskat</div>
                  <div className="text-xl font-bold text-gray-900 dark:text-white">{result.marginalPct} %</div>
                </div>
              </div>

              {/* Breakdown */}
              <div className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm text-sm space-y-1.5">
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">AM-bidrag (8 %)</span><span className="dark:text-gray-200">{formatKr(result.amBidrag)} kr.</span></div>
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">Bundskat (12,01 %)</span><span className="dark:text-gray-200">{formatKr(result.bundSkatBeloeb)} kr.</span></div>
                <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">Kommuneskat ({kommuneSkat} %)</span><span className="dark:text-gray-200">{formatKr(result.kommuneSkatBeloeb)} kr.</span></div>
                {kirkeskat && (
                  <div className="flex justify-between"><span className="text-gray-600 dark:text-gray-400">Kirkeskat ({kirkeSkatPct} %)</span><span className="dark:text-gray-200">{formatKr(result.kirkeSkatBeloeb)} kr.</span></div>
                )}
                {result.betalerMellemskat && (
                  <div className="flex justify-between text-yellow-700 dark:text-yellow-400"><span>Mellemskat (7,5 %)</span><span>{formatKr(result.mellemSkatBeloeb)} kr.</span></div>
                )}
                {result.betalerTopskat && (
                  <div className="flex justify-between text-red-600 dark:text-red-400"><span>Topskat (7,5 %)</span><span>{formatKr(result.topSkatBeloeb)} kr.</span></div>
                )}
                {result.betalerTopTopskat && (
                  <div className="flex justify-between text-red-700 dark:text-red-300"><span>Top-topskat (5 %)</span><span>{formatKr(result.topTopSkatBeloeb)} kr.</span></div>
                )}
                <div className="flex justify-between font-medium border-t pt-2 dark:border-gray-600"><span className="dark:text-gray-200">Samlet skat</span><span className="dark:text-gray-200">{formatKr(result.samletSkat)} kr.</span></div>
                <div className="flex justify-between font-bold text-green-600 dark:text-green-400 border-t pt-2 dark:border-gray-600"><span>Netto (udbetalt)</span><span>{formatKr(result.nettoLoen)} kr./år</span></div>
              </div>

              <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-3 text-xs text-blue-700 dark:text-blue-400">
                <strong>Grænser {aar}:</strong> Mellemskat fra {formatKr(result.mellemSkatBruttoGraense)} kr./år brutto. Topskat fra {formatKr(result.topSkatBruttoGraense)} kr./år brutto.
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              <div className="mb-3 flex justify-center">
                <ChartColumn className="h-10 w-10 text-gray-300 dark:text-gray-600" strokeWidth={1.75} aria-hidden="true" focusable="false" />
              </div>
              <p>Indtast din årsindkomst for at se din skat</p>
            </div>
          )}
        </div>
      </div>

      {/* Share */}
      <div className="flex flex-wrap justify-center mt-6 gap-3">
        <CopyResultButton text={result ? `Skat: ${formatKr(result.samletSkat)} kr./år (effektiv ${result.effektivSkat} %, marginal ${result.marginalPct} %)` : ''} />
        <ShareCalculation
          getShareableLink={getShareableLink}
          calculatorName="Topskat Beregner"
          resultSummary={result ? `Effektiv skat: ${result.effektivSkat} % — Netto: ${formatKr(result.nettoLoen)} kr./år` : ''}
        />
      </div>

      {/* Info */}
      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <h2 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">Skattemodellen {aar}</h2>
          <p className="text-sm text-blue-700 dark:text-blue-400">
            Siden 2026 er den gamle topskat erstattet af tre trin. I {aar}: mellemskat (7,5 % over {formatKr(MELLEMSKAT_GRAENSE)} kr.), topskat (7,5 % over {formatKr(TOPSKAT_GRAENSE)} kr.) og top-topskat (5 % over {formatKr(TOP_TOPSKAT_GRAENSE)} kr.).
          </p>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
          <h2 className="font-semibold text-green-800 dark:text-green-300 mb-2">Højeste marginalskat</h2>
          <p className="text-sm text-green-700 dark:text-green-400">
            Skatteloftet på {formatBelob(SATSER.skatteloft * 100, "da", 2)} % begrænser summen af bundskat, mellemskat og kommuneskat af personlig indkomst. Er summen højere, sættes mellemskatten ned. Topskatten lægges oveni. Under top-topskat-grænsen er bundskat, kommuneskat, mellemskat og topskat tilsammen {SKATTELOFT_PCT} (ekskl. AM-bidrag og kirkeskat). Med AM-bidrag er din marginalskat dér {SKATTELOFT_MED_AM_PCT}. Over top-topskat-grænsen lægges yderligere {TOP_TOPSKAT_PCT} oveni.
          </p>
        </div>
      </div>
    </div>
  );
}
