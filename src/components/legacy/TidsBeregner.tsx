"use client";
// Frozen pre-redesign copy for the non-Danish site (beraknare.se). Do not
// restyle or migrate; Danish pages use src/components/TidsBeregner.tsx.

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { ChartColumn, MoonStar, Zap } from "lucide-react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { generateShareableLink, getStateFromUrl, CalculationState } from "@/lib/calculation-state";
import { trackCalculation, initScrollDepthTracking } from "@/lib/analytics";
import { useLocale } from "@/components/LocaleProvider";
import { beregnTidsinterval } from "@/lib/tidsberegner";
import { formatNumber } from "@/lib/format";

const labels = {
  da: {
    starttidspunkt: "Starttidspunkt",
    sluttidspunkt: "Sluttidspunkt",
    startdato: "Startdato",
    slutdato: "Slutdato",
    valgfri: "(valgfri)",
    fratraekPause: "Fratræk pause (minutter)",
    pausePlaceholder: "F.eks. 30 min frokostpause",
    minSuffix: "min",
    tidIAlt: "Tid i alt",
    overMidnat: "Over midnat",
    decimalTimer: "Decimal timer",
    timerWord: "timer",
    arbejdsdage8t: "Arbejdsdage (8t)",
    dageWord: "dage",
    doegnWord: "hele døgn",
    datoHint:
      "Skal intervallet dække mere end ét døgn, indtast begge datoer — beregneren bruger dem til at tælle de fulde døgn med.",
    detaljeretVisning: "Detaljeret visning",
    minutterWord: "minutter",
    sekunderWord: "sekunder",
    timerDecimal: "timer (decimal)",
    timerAbbr: "t",
    minAbbr: "m",
    hurtigeEksempler: "Hurtige eksempler",
    presetNormal: "Normal arbejdsdag (8-16)",
    presetKontor: "Kontor (9-17, 1t pause)",
    presetNat: "Nattevagt (22-06)",
    calculatorName: "Tidsberegner",
  },
  se: {
    starttidspunkt: "Starttid",
    sluttidspunkt: "Sluttid",
    startdato: "Startdatum",
    slutdato: "Slutdatum",
    valgfri: "(valfri)",
    fratraekPause: "Dra av rast (minuter)",
    pausePlaceholder: "T.ex. 30 min lunchrast",
    minSuffix: "min",
    tidIAlt: "Total tid",
    overMidnat: "Över midnatt",
    decimalTimer: "Decimaltimmar",
    timerWord: "timmar",
    arbejdsdage8t: "Arbetsdagar (8h)",
    dageWord: "dagar",
    doegnWord: "hela dygn",
    datoHint:
      "Ska intervallet omfatta mer än ett dygn, fyll i båda datumen — verktyget räknar med dem för att lägga till de fulla dygnen.",
    detaljeretVisning: "Detaljerad vy",
    minutterWord: "minuter",
    sekunderWord: "sekunder",
    timerDecimal: "timmar (decimal)",
    timerAbbr: "h",
    minAbbr: "m",
    hurtigeEksempler: "Snabbexempel",
    presetNormal: "Normal arbetsdag (8-16)",
    presetKontor: "Kontor (9-17, 1h rast)",
    presetNat: "Nattskift (22-06)",
    calculatorName: "Tidsberäknare",
  },
} as const;

export default function TidsBeregner() {
  const { locale } = useLocale();
  const l = labels[locale as keyof typeof labels] || labels.da;
  const [startTid, setStartTid] = useState<string>("09:00");
  const [slutTid, setSlutTid] = useState<string>("17:00");
  const [startDato, setStartDato] = useState<string>("");
  const [slutDato, setSlutDato] = useState<string>("");
  const [fratraekPause, setFratraekPause] = useState<number>(0);

  const hasLoadedUrl = useRef(false);
  const hasTracked = useRef(false);

  // Load state from URL on mount
  useEffect(() => {
    if (hasLoadedUrl.current) return;
    hasLoadedUrl.current = true;

    const urlState = getStateFromUrl();
    if (urlState && urlState.type === 'tidsberegner') {
      const inputs = urlState.inputs;
      if (inputs.startTid) setStartTid(inputs.startTid);
      if (inputs.slutTid) setSlutTid(inputs.slutTid);
      if (inputs.startDato) setStartDato(inputs.startDato);
      if (inputs.slutDato) setSlutDato(inputs.slutDato);
      if (inputs.fratraekPause !== undefined) setFratraekPause(inputs.fratraekPause);
    }
  }, []);

  // Get shareable link for current calculation
  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking("tidsberegner");
    const timer = setTimeout(() => {
      trackCalculation("tidsberegner");
      hasTracked.current = true;
    }, 2000);
    return () => { clearTimeout(timer); cleanupScroll(); };
  }, []);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: 'tidsberegner',
      inputs: { startTid, slutTid, startDato, slutDato, fratraekPause },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [startTid, slutTid, startDato, slutDato, fratraekPause]);

  const handleReset = useCallback(() => {
    setStartTid("09:00");
    setSlutTid("17:00");
    setStartDato("");
    setSlutDato("");
    setFratraekPause(0);
  }, []);

  const beregning = useMemo(
    () => beregnTidsinterval({ startTid, slutTid, startDato, slutDato, fratraekPause }),
    [startTid, slutTid, startDato, slutDato, fratraekPause],
  );

  // `beregnTidsinterval` returnerer tal, så notationen vælges her og ikke i
  // beregningsmodulet — samme mønster som C76/C77's `formatPct`.
  const f2 = (n: number) =>
    formatNumber(n, locale as "da" | "se" | "no", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="space-y-8">
      {/* Input */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="tid-start-tidspunkt" className="block text-sm font-medium mb-2 dark:text-gray-200">{l.starttidspunkt}</label>
            <input
              id="tid-start-tidspunkt"
              type="time"
              value={startTid}
              onChange={(e) => setStartTid(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg text-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="tid-start-dato" className="block text-sm font-medium mb-2 dark:text-gray-200">
              {l.startdato} <span className="text-gray-400 dark:text-gray-500">{l.valgfri}</span>
            </label>
            <input
              id="tid-start-dato"
              type="date"
              value={startDato}
              onChange={(e) => setStartDato(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg text-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="tid-slut-tidspunkt" className="block text-sm font-medium mb-2 dark:text-gray-200">{l.sluttidspunkt}</label>
            <input
              id="tid-slut-tidspunkt"
              type="time"
              value={slutTid}
              onChange={(e) => setSlutTid(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg text-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="tid-slut-dato" className="block text-sm font-medium mb-2 dark:text-gray-200">
              {l.slutdato} <span className="text-gray-400 dark:text-gray-500">{l.valgfri}</span>
            </label>
            <input
              id="tid-slut-dato"
              type="date"
              value={slutDato}
              onChange={(e) => setSlutDato(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg text-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400">
        {l.datoHint}
      </p>

      {/* Pause fratræk */}
      <div className="max-w-md">
        <label htmlFor="tid-fratraek-pause" className="block text-sm font-medium mb-2 dark:text-gray-200">
          {l.fratraekPause}
        </label>
        <div className="relative">
          <input
            id="tid-fratraek-pause"
            type="number"
            min="0"
            max="480"
            step="5"
            value={fratraekPause}
            onChange={(e) => setFratraekPause(parseInt(e.target.value) || 0)}
            className="w-full px-4 py-3 pr-12 border rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            placeholder={l.pausePlaceholder}
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-400">{l.minSuffix}</span>
        </div>
      </div>

      <div className="flex justify-end">
        <ResetButton onReset={handleReset} />
      </div>

      {/* Resultater */}
      {beregning && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-6 bg-blue-100 rounded-xl text-center dark:bg-blue-900/20">
              <p className="text-sm text-gray-600 mb-1 dark:text-gray-400">{l.tidIAlt}</p>
              <p className="text-4xl font-bold text-blue-700 dark:text-blue-300">
                {beregning.timer}{l.timerAbbr} {beregning.minutter}{l.minAbbr}
              </p>
              {beregning.overMidnat && (
                <p className="text-xs text-blue-500 mt-1 dark:text-blue-400 inline-flex items-center gap-1"><MoonStar className="h-3 w-3" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.overMidnat}</p>
              )}
            </div>
            <div className="p-6 bg-green-100 rounded-xl text-center dark:bg-green-900/20">
              <p className="text-sm text-gray-600 mb-1 dark:text-gray-400">{l.decimalTimer}</p>
              <p className="text-4xl font-bold text-green-700 dark:text-green-400">
                {f2(beregning.decimalTimer)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{l.timerWord}</p>
            </div>
            <div className="p-6 bg-purple-100 rounded-xl text-center dark:bg-purple-900/20">
              <p className="text-sm text-gray-600 mb-1 dark:text-gray-400">{l.arbejdsdage8t}</p>
              <p className="text-4xl font-bold text-purple-700 dark:text-purple-300">
                {f2(beregning.arbejdsdage)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{l.dageWord}</p>
            </div>
          </div>

          {/* Detaljeret breakdown */}
          <div className="bg-gray-50 rounded-lg p-6 dark:bg-gray-800 dark:border dark:border-gray-700">
            <h3 className="font-semibold mb-4 dark:text-white flex items-center gap-2"><ChartColumn className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.detaljeretVisning}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-3xl font-bold text-gray-700 dark:text-gray-200">{beregning.totalMinutter}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{l.minutterWord}</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-700 dark:text-gray-200">{locale === "da" ? formatNumber(beregning.sekunder, locale) : beregning.sekunder.toLocaleString()}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{l.sekunderWord}</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-700 dark:text-gray-200">{f2(beregning.totalTimer)}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{l.timerDecimal}</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-700 dark:text-gray-200">
                  {f2(beregning.heleDoegn)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{l.doegnWord}</p>
              </div>
            </div>
          </div>

          {/* Share button */}
          <div className="flex flex-wrap justify-center gap-3">
            <CopyResultButton text={`${beregning.timer}${l.timerAbbr} ${beregning.minutter}${l.minAbbr} (${f2(beregning.decimalTimer)} ${l.timerWord})`} />
            <ShareCalculation
              getShareableLink={getShareableLink}
              calculatorName={l.calculatorName}
              resultSummary={`${beregning.timer}${l.timerAbbr} ${beregning.minutter}${l.minAbbr} (${f2(beregning.decimalTimer)} ${l.timerWord})`}
            />
          </div>

          {/* Quick presets */}
          <div className="p-4 bg-blue-50 rounded-lg dark:bg-blue-900/20">
            <h3 id="tidsberegner-eksempler-gruppe" className="font-medium mb-3 dark:text-white flex items-center gap-2"><Zap className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.hurtigeEksempler}</h3>
            <div role="group" aria-labelledby="tidsberegner-eksempler-gruppe" className="flex flex-wrap gap-2">
              <button type="button"
                onClick={() => { setStartTid("08:00"); setSlutTid("16:00"); setFratraekPause(30); }}
                className="px-3 py-1 bg-white border rounded hover:bg-gray-50 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                {l.presetNormal}
              </button>
              <button type="button"
                onClick={() => { setStartTid("09:00"); setSlutTid("17:00"); setFratraekPause(60); }}
                className="px-3 py-1 bg-white border rounded hover:bg-gray-50 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                {l.presetKontor}
              </button>
              <button type="button"
                onClick={() => { setStartTid("22:00"); setSlutTid("06:00"); setFratraekPause(30); }}
                className="px-3 py-1 bg-white border rounded hover:bg-gray-50 text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                {l.presetNat}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
