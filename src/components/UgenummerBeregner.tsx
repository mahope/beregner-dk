"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { generateShareableLink, getStateFromUrl, CalculationState } from "@/lib/calculation-state";
import { trackCalculation, initScrollDepthTracking } from "@/lib/analytics";
import { useLocale } from "@/components/LocaleProvider";
import { useRenderTid } from "@/components/RenderTidProvider";
import { getIntlLocale } from "@/lib/format";
import { isoUge, antalUgerIIsoAar, datoerIUge, IsoUgeResultat } from "@/lib/ugenummer";
import { tilIsoDato } from "@/lib/lokal-dato";

const labels = {
  da: {
    dato: "Vælg en dato",
    ugenummer: "Ugenummer",
    isoAar: "ISO-år",
    ugedag: "Ugedag",
    ugerIAaret: "Uger i året",
    ugeAf: "Uge {x} af {y} i {aar}",
    isoAarAfviger: "Denne dato ligger i uge 1 af det følgende ISO-år",
    isoAarAfvigerTilbage: "Denne dato hører til det foregående ISO-år",
    langtAar: "{aar} er et langt år med {n} uger",
    ugensDatoer: "Ugens datoer",
    calcName: "Ugenummer-beregner",
  },
} as const;

export default function UgenummerBeregner() {
  const { locale } = useLocale();
  const l = labels[locale as keyof typeof labels] || labels.da;

  // `toISOString()` skriver dagen i UTC, så en dansk læser kl. 01.00 ville få
  // i går som standard — og dermed ugenummeret for i går. Se `lokal-dato.ts`.
  //
  // The first render uses the day the server rendered the (cached) HTML, so
  // hydration matches it; after mount the reader's own today takes over.
  const renderTid = useRenderTid();
  const [datoStr, setDatoStr] = useState<string>(renderTid.iDag);
  useEffect(() => {
    const iDag = tilIsoDato(new Date());
    setDatoStr((nu) => (nu === renderTid.iDag ? iDag : nu));
  }, [renderTid.iDag]);

  const hasTracked = useRef(false);

  useEffect(() => {
    if (hasTracked.current) return;
    const cleanupScroll = initScrollDepthTracking("ugenummer");
    const timer = setTimeout(() => {
      trackCalculation("ugenummer");
      hasTracked.current = true;
    }, 2000);
    return () => { clearTimeout(timer); cleanupScroll(); };
  }, []);

  const handleReset = useCallback(() => {
    setDatoStr(tilIsoDato(new Date()));
  }, []);

  const getShareableLink = useCallback(() => {
    const state: CalculationState = {
      type: "ugenummer",
      inputs: { dato: datoStr },
      timestamp: Date.now(),
    };
    return generateShareableLink(state);
  }, [datoStr]);

  const r = useMemo((): (IsoUgeResultat & { ugerIAaret: number }) | null => {
    const res = isoUge(datoStr);
    if (!res) return null;
    const ugerIAaret = antalUgerIIsoAar(res.isoAar);
    return ugerIAaret ? { ...res, ugerIAaret } : null;
  }, [datoStr]);

  const intlLocale = getIntlLocale(locale as "da");
  const ugedagNavn = useMemo(() => {
    if (!r) return "";
    const [y, m, d] = datoStr.split("-").map(Number);
    return new Date(y, m - 1, d)
      .toLocaleDateString(intlLocale, { weekday: "long" });
  }, [r, datoStr, intlLocale]);

  const fmtUgeAf = l.ugeAf
    .replace("{x}", String(r?.uge ?? ""))
    .replace("{y}", String(r?.ugerIAaret ?? ""))
    .replace("{aar}", String(r?.isoAar ?? ""));

  // The seven dates of the week the chosen date falls in. "datoer i uge 42" is
  // a Danish autocomplete completion (5. of 10 under "dato"), and before this
  // the calculator only answered the other direction: date → week number.
  // `datoerIUge` computes them, so they can never disagree with `isoUge`.
  const ugensDatoer = useMemo(() => {
    if (!r) return [];
    return datoerIUge(r.uge, r.isoAar)?.map((dag) => {
      const [y, m, d] = dag.isoDato.split("-").map(Number);
      const dato = new Date(y, m - 1, d);
      return {
        ugedag: dato.toLocaleDateString(intlLocale, { weekday: "long" }),
        dato: dato.toLocaleDateString(intlLocale, { day: "numeric", month: "long" }),
      };
    }) ?? [];
  }, [r, intlLocale]);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
        <div>
          <label htmlFor="ugenummer-dato" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
            {l.dato}
          </label>
          <input
            id="ugenummer-dato"
            type="date"
            value={datoStr}
            onChange={(e) => setDatoStr(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />
        </div>
      </div>

      <div className="flex justify-end mt-4">
        <ResetButton onReset={handleReset} />
      </div>

      {r && (
        <div className="mt-6 bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 rounded-xl p-6">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 text-center">{l.ugenummer}</p>
          <div className="rounded-lg p-6 text-center bg-teal-100 dark:bg-teal-900/30 mb-4">
            <p className="text-5xl font-bold text-teal-700 dark:text-teal-300">
              {l.ugenummer} {r.uge}
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
            <div className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm">
              <p className="text-xs text-gray-500 dark:text-gray-400">{l.ugedag}</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white capitalize">{ugedagNavn}</p>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm">
              <p className="text-xs text-gray-500 dark:text-gray-400">{l.isoAar}</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{r.isoAar}</p>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded-lg p-4 shadow-sm col-span-2 md:col-span-1">
              <p className="text-xs text-gray-500 dark:text-gray-400">{l.ugerIAaret}</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{r.ugerIAaret}</p>
            </div>
          </div>

          {(r.isoAar !== Number(datoStr.split("-")[0]) || r.ugerIAaret === 53) && (
            <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-4">
              {r.isoAar !== Number(datoStr.split("-")[0])
                ? r.isoAar > Number(datoStr.split("-")[0])
                  ? l.isoAarAfviger
                  : l.isoAarAfvigerTilbage
                : l.langtAar.replace("{aar}", String(r.isoAar)).replace("{n}", String(r.ugerIAaret))}
            </p>
          )}
          <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-1">{fmtUgeAf}</p>

          {ugensDatoer.length > 0 && (
            <div className="mt-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 text-center">
                {l.ugensDatoer}
              </p>
              <ul aria-label={l.ugensDatoer} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {ugensDatoer.map((dag) => (
                  <li
                    key={dag.dato}
                    className="bg-white dark:bg-gray-700 rounded-lg p-2 shadow-sm text-center"
                  >
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {dag.ugedag}
                    </p>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      {dag.dato}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap justify-center mt-4 gap-3">
            <CopyResultButton text={`Uge ${r.uge}, ${r.isoAar}`} />
            <ShareCalculation
              getShareableLink={getShareableLink}
              calculatorName={l.calcName}
              resultSummary={`Uge ${r.uge}, ${r.isoAar}`}
            />
          </div>
        </div>
      )}
    </div>
  );
}
