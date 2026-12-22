"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { MoonStar, Zap } from "lucide-react";
import { ShareCalculation } from "@/components/ShareCalculation";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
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

  const resultatTekst = beregning
    ? `${beregning.timer}${l.timerAbbr} ${beregning.minutter}${l.minAbbr} (${f2(beregning.decimalTimer)} ${l.timerWord})`
    : "";

  return (
    <div className="space-y-6">
      {/* Input */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label htmlFor="tid-start-tidspunkt" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">{l.starttidspunkt}</label>
            <input
              id="tid-start-tidspunkt"
              type="time"
              value={startTid}
              onChange={(e) => setStartTid(e.target.value)}
              className="block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tid-start-dato" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
              {l.startdato} <span className="font-normal text-ink-3">{l.valgfri}</span>
            </label>
            <input
              id="tid-start-dato"
              type="date"
              value={startDato}
              onChange={(e) => setStartDato(e.target.value)}
              className="block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="tid-slut-tidspunkt" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">{l.sluttidspunkt}</label>
            <input
              id="tid-slut-tidspunkt"
              type="time"
              value={slutTid}
              onChange={(e) => setSlutTid(e.target.value)}
              className="block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="tid-slut-dato" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
              {l.slutdato} <span className="font-normal text-ink-3">{l.valgfri}</span>
            </label>
            <input
              id="tid-slut-dato"
              type="date"
              value={slutDato}
              onChange={(e) => setSlutDato(e.target.value)}
              className="block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none"
            />
          </div>
        </div>
      </div>

      <p className="text-sm text-ink-3">
        {l.datoHint}
      </p>

      {/* Pause fratræk */}
      <div className="max-w-md">
        <label htmlFor="tid-fratraek-pause" className="mb-1.5 block text-[0.9375rem] font-medium text-ink">
          {l.fratraekPause}
        </label>
        <NumberInput
          id="tid-fratraek-pause"
          decimal={false}
          value={fratraekPause}
          emptyValue={0}
          onValueChange={(v) => setFratraekPause(Math.max(0, Math.round(v ?? 0)))}
          min={0}
          max={480}
          placeholder={l.pausePlaceholder}
          unit={l.minSuffix}
        />
      </div>

      {/* Quick presets */}
      <div>
        <p id="tidsberegner-eksempler-gruppe" className="mb-2 flex items-center gap-2 text-[0.9375rem] font-medium text-ink"><Zap className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.hurtigeEksempler}</p>
        <div role="group" aria-labelledby="tidsberegner-eksempler-gruppe" className="flex flex-wrap gap-2">
          <button type="button"
            onClick={() => { setStartTid("08:00"); setSlutTid("16:00"); setFratraekPause(30); }}
            className="min-h-11 rounded-md border border-line bg-surface px-3.5 text-[0.9375rem] text-ink-2 hover:border-line-strong hover:text-ink"
          >
            {l.presetNormal}
          </button>
          <button type="button"
            onClick={() => { setStartTid("09:00"); setSlutTid("17:00"); setFratraekPause(60); }}
            className="min-h-11 rounded-md border border-line bg-surface px-3.5 text-[0.9375rem] text-ink-2 hover:border-line-strong hover:text-ink"
          >
            {l.presetKontor}
          </button>
          <button type="button"
            onClick={() => { setStartTid("22:00"); setSlutTid("06:00"); setFratraekPause(30); }}
            className="min-h-11 rounded-md border border-line bg-surface px-3.5 text-[0.9375rem] text-ink-2 hover:border-line-strong hover:text-ink"
          >
            {l.presetNat}
          </button>
        </div>
      </div>

      {/* Resultat */}
      {beregning && (
        <ResultCard
            label={l.tidIAlt}
            value={`${beregning.timer}${l.timerAbbr} ${beregning.minutter}${l.minAbbr}`}
            summary={resultatTekst}
            status={beregning.overMidnat ? <span className="inline-flex items-center gap-1"><MoonStar className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" focusable="false" />{l.overMidnat}</span> : undefined}
            breakdown={[
              { label: l.decimalTimer, value: `${f2(beregning.decimalTimer)} ${l.timerWord}` },
              { label: l.arbejdsdage8t, value: `${f2(beregning.arbejdsdage)} ${l.dageWord}` },
              { label: l.minutterWord, value: beregning.totalMinutter },
              { label: l.sekunderWord, value: locale === "da" ? formatNumber(beregning.sekunder, locale) : beregning.sekunder.toLocaleString() },
              { label: l.doegnWord, value: f2(beregning.heleDoegn) },
            ]}
            actions={
              <>
                <CopyResultButton text={resultatTekst} />
                <ShareCalculation
                  getShareableLink={getShareableLink}
                  calculatorName={l.calculatorName}
                  resultSummary={resultatTekst}
                />
                <ResetButton onReset={handleReset} className="ml-auto" />
              </>
            }
          />
      )}
      {/* Without a result the card and its actions are gone; Nulstil must
          stay, since it is how a cleared or invalid field gets its defaults back. */}
      {!beregning && (
        <div className="flex justify-end">
          <ResetButton onReset={handleReset} />
        </div>
      )}
    </div>
  );
}
