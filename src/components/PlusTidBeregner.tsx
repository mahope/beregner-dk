"use client";

import { useMemo, useState } from "react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { CopyResultButton } from "@/components/ui";
import { ShareCalculation } from "@/components/ShareCalculation";
import { machineNumberOrNull } from "@/lib/parse-number";
import { Clock, Minus, Plus, Timer } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";
import { formatNumber } from "@/lib/format";
import { PLUS_TID_EKSEMPLER, plusTid, summerTidsrum, type Tidsrum } from "@/lib/plus-tid";
import { formatTidsvar } from "@/lib/tids-eksempler";

const labels = {
  da: {
    overskrift: "Hvad er klokken om X timer?",
    verktoejOverskrift: "Læg tid til et klokkeslæt",
    tilfoej: "Læg tid til klokkeslæt",
    summer: "Læg tidsrum sammen",
    klokkeslaet: "Hvad er klokken?",
    retning: "Retning",
    plus: "Læg til",
    minus: "Træk fra",
    timer: "Timer",
    minutter: "Minutter",
    resultat: "Klokkeslættet bliver",
    timerOgMinutter: "Timer og minutter",
    timerEnhed: "timer",
    minutterEnhed: "minutter",
    dageEfter: "dage efter",
    dageFor: "dage før",
    dagenEfter: "dagen efter",
    dagenFor: "dagen før",
    sammeDag: "samme dags klokkeslæt",
    decimalTimer: "Tilsat tid i decimaltimer",
    tomtResultat: "Udfyld klokkeslættet for at se, hvad klokken bliver.",
    ugyldigtResultat:
      "Skriv et gyldigt klokkeslæt, sådan som 09:30, for at se hvad klokken bliver.",
    sumOverskrift: "Læg flere tidsrum sammen",
    sumHint:
      "Hvert rum regnes fra start til slut, og pausen trækkes fra, før rummene lægges sammen.",
    start: "Start",
    slut: "Slut",
    pause: "Pause",
    sumIAlt: "I alt",
    sumDage: "Hele døgn",
    sumSpringetOver: "rum uden gyldigt klokkeslæt blev sprunget over",
    sumTom:
      "Udfyld mindst ét tidsrum med to gyldige klokkeslæt, så summerer jeg dem for dig.",
    presetHint: "Hurtige eksempler",
  },
  se: {
    overskrift: "Vad är klockan om X timmar?",
    verktoejOverskrift: "Lägg till tid till ett klockslag",
    tilfoej: "Lägg till tid på klockslag",
    summer: "Lägg ihop tidsintervall",
    klokkeslaet: "Vad är klockan?",
    retning: "Riktning",
    plus: "Lägg till",
    minus: "Dra av",
    timer: "Timmar",
    minutter: "Minuter",
    resultat: "Klockan blir",
    timerOgMinutter: "Timmar och minuter",
    timerEnhed: "timmar",
    minutterEnhed: "minuter",
    dageEfter: "dagar efter",
    dageFor: "dagar innan",
    dagenEfter: "dagen efter",
    dagenFor: "dagen innan",
    sammeDag: "samma klockslag som innan",
    decimalTimer: "Tillagd tid i decimaltimmar",
    tomtResultat: "Fyll i klockslaget för att se vad klockan blir.",
    ugyldigtResultat:
      "Skriv ett giltigt klockslag, till exempel 09:30, för att se vad klockan blir.",
    sumOverskrift: "Lägg ihop flera tidsintervall",
    sumHint:
      "Varje intervall räknas från start till slut, och rasten dras av innan intervallene läggs ihop.",
    start: "Start",
    slut: "Slut",
    pause: "Rast",
    sumIAlt: "Totalt",
    sumDage: "Hela dygn",
    sumSpringetOver: "intervall utan giltigt klockslag hoppades över",
    sumTom:
      "Fyll i minst ett tidsintervall med två giltiga klockslag, så lägger jag ihop dem.",
    presetHint: "Snabbexempel",
  },
} as const;

type Modus = "foej" | "sum";

const feltCls =
  "block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none";

/** The page itself: this calculator keeps no URL state. */
function pageLink() {
  return { fullUrl: typeof window === "undefined" ? "" : `${window.location.origin}${window.location.pathname}` };
}

export default function PlusTidBeregner() {
  const { locale } = useLocale();
  const lang = (locale === "se" ? "se" : "da") as "da" | "se";
  const l = labels[lang];

  const [modus, setModus] = useState<Modus>("foej");
  const [klokkeslaet, setKlokkeslaet] = useState<string>("09:00");
  const [retning, setRetning] = useState<"plus" | "minus">("plus");
  const [timer, setTimer] = useState<string>("8");
  const [minutter, setMinutter] = useState<string>("0");
  const [rum, setRum] = useState<Tidsrum[]>([
    { startTid: "08:00", slutTid: "16:00", fratraekPause: 0 },
    { startTid: "16:00", slutTid: "18:30", fratraekPause: 0 },
    { startTid: "", slutTid: "", fratraekPause: 0 },
  ]);

  const f2 = (n: number) =>
    formatNumber(n, lang, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const sumTekst = (r: { timer: number; minutter: number; decimalTimer: number }) =>
    `${l.sumIAlt}: ${r.timer}:${String(r.minutter).padStart(2, "0")} (${f2(r.decimalTimer)} ${l.timerEnhed})`;

  const foejResultat = useMemo(() => {
    const t = Number(timer);
    const m = Number(minutter);
    if (!Number.isFinite(t) || !Number.isFinite(m)) return null;
    return plusTid({
      klokkeslaet,
      timer: retning === "minus" ? -t : t,
      minutter: retning === "minus" ? -m : m,
    });
  }, [klokkeslaet, retning, timer, minutter]);

  const sumResultat = useMemo(() => summerTidsrum(rum), [rum]);

  const dag = (heleDage: number) => {
    if (heleDage === 0) return l.sammeDag;
    if (heleDage === 1) return l.dagenEfter;
    if (heleDage === -1) return l.dagenFor;
    return `${Math.abs(heleDage)} ${heleDage > 0 ? l.dageEfter : l.dageFor}`;
  };

  const setRumFelt = (i: number, felt: keyof Tidsrum, vaerdi: string) =>
    setRum((forrige) =>
      forrige.map((r, index) => {
        if (index !== i) return r;
        if (felt === "fratraekPause") return { ...r, fratraekPause: Number(vaerdi) || 0 };
        return { ...r, [felt]: vaerdi };
      }),
    );

  const modeKnap = (id: Modus, tekst: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setModus(id)}
      aria-pressed={modus === id}
      className={`min-h-[44px] px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
        modus === id
          ? "bg-blue-600 text-white border-blue-600 dark:bg-blue-600 dark:text-white"
          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-700"
      }`}
    >
      {tekst}
    </button>
  );

  return (
    <section
      aria-labelledby="plus-tid-overskrift"
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 md:p-8 mb-8"
    >
      <h2 id="plus-tid-overskrift" className="mb-4 text-xl font-semibold text-ink">
        {l.overskrift}
      </h2>

      <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label={l.tilfoej}>
        {modeKnap("foej", l.tilfoej)}
        {modeKnap("sum", l.summer)}
      </div>

      {modus === "foej" ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="plus-tid-klokkeslaet"
                className="mb-1.5 block text-[0.9375rem] font-medium text-ink"
              >
                {l.klokkeslaet}
              </label>
              <input
                id="plus-tid-klokkeslaet"
                type="time"
                value={klokkeslaet}
                onChange={(e) => setKlokkeslaet(e.target.value)}
                className={feltCls}
              />
            </div>
            <div>
              <span className="mb-1.5 block text-[0.9375rem] font-medium text-ink" id="plus-tid-retning-label">
                {l.retning}
              </span>
              <div
                className="flex gap-2"
                role="group"
                aria-labelledby="plus-tid-retning-label"
              >
                {(["plus", "minus"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRetning(r)}
                    aria-pressed={retning === r}
                    className={`flex-1 min-h-[44px] px-4 py-3 rounded-lg border text-base font-medium inline-flex items-center justify-center gap-2 transition-colors ${
                      retning === r
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-700"
                    }`}
                  >
                    {r === "plus" ? (
                      <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" focusable="false" />
                    ) : (
                      <Minus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" focusable="false" />
                    )}
                    {r === "plus" ? l.plus : l.minus}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label
                htmlFor="plus-tid-timer"
                className="mb-1.5 block text-[0.9375rem] font-medium text-ink"
              >
                {l.timer}
              </label>
              <NumberInput
                id="plus-tid-timer"
                decimal={false}
                value={machineNumberOrNull(timer)}
                onValueChange={(v) => setTimer(v === null ? "" : String(v))}
                min={0}
                max={9999}
              />
            </div>
            <div>
              <label
                htmlFor="plus-tid-minutter"
                className="mb-1.5 block text-[0.9375rem] font-medium text-ink"
              >
                {l.minutter}
              </label>
              <NumberInput
                id="plus-tid-minutter"
                decimal={false}
                value={machineNumberOrNull(minutter)}
                onValueChange={(v) => setMinutter(v === null ? "" : String(v))}
                min={0}
                max={59}
              />
            </div>
          </div>

          <div className="mt-6" aria-live="polite">
            {foejResultat ? (
              <ResultCard
                label={l.resultat}
                value={foejResultat.klokkeslaet}
                explanation={dag(foejResultat.heleDage)}
                breakdown={[
                  {
                    label: l.timerOgMinutter,
                    value: `${foejResultat.timer}:${String(foejResultat.minutter).padStart(2, "0")} (${formatNumber(foejResultat.totalMinutter, lang)} ${l.minutterEnhed})`,
                  },
                  { label: l.decimalTimer, value: f2(foejResultat.decimalTimer) },
                ]}
                actions={
                  <>
                    <CopyResultButton text={`${l.resultat}: ${foejResultat.klokkeslaet}`} />
                    <ShareCalculation
                      getShareableLink={pageLink}
                      calculatorName={l.overskrift}
                      resultSummary={`${l.resultat}: ${foejResultat.klokkeslaet}`}
                    />
                  </>
                }
              />
            ) : (
              <p className="rounded-lg border border-dashed border-line px-4 py-5 text-ink-3">
                {klokkeslaet.trim() === "" ? l.tomtResultat : l.ugyldigtResultat}
              </p>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="space-y-4">
            {rum.map((r, i) => (
              <div
                key={i}
                className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-700/40"
              >
                <div>
                  <label
                    htmlFor={`plus-tid-sum-start-${i}`}
                    className="mb-1.5 block text-[0.9375rem] font-medium text-ink"
                  >
                    {l.start}
                  </label>
                  <input
                    id={`plus-tid-sum-start-${i}`}
                    type="time"
                    value={r.startTid}
                    onChange={(e) => setRumFelt(i, "startTid", e.target.value)}
                    className={feltCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`plus-tid-sum-slut-${i}`}
                    className="mb-1.5 block text-[0.9375rem] font-medium text-ink"
                  >
                    {l.slut}
                  </label>
                  <input
                    id={`plus-tid-sum-slut-${i}`}
                    type="time"
                    value={r.slutTid}
                    onChange={(e) => setRumFelt(i, "slutTid", e.target.value)}
                    className={feltCls}
                  />
                </div>
                <div>
                  <label
                    htmlFor={`plus-tid-sum-pause-${i}`}
                    className="mb-1.5 block text-[0.9375rem] font-medium text-ink"
                  >
                    {l.pause} (min)
                  </label>
                  <NumberInput
                    id={`plus-tid-sum-pause-${i}`}
                    decimal={false}
                    value={r.fratraekPause ?? 0}
                    onValueChange={(v) => setRumFelt(i, "fratraekPause", String(v ?? 0))}
                    emptyValue={0}
                    min={0}
                    max={480}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6" aria-live="polite">
            {sumResultat ? (
              <ResultCard
                label={l.sumIAlt}
                value={`${sumResultat.timer}:${String(sumResultat.minutter).padStart(2, "0")}`}
                explanation={`${f2(sumResultat.decimalTimer)} ${l.timerEnhed}`}
                breakdown={[{ label: l.sumDage, value: `${f2(sumResultat.heleDoegn)} ${l.timerEnhed}` }]}
                actions={
                  <>
                    <CopyResultButton text={sumTekst(sumResultat)} />
                    <ShareCalculation
                      getShareableLink={pageLink}
                      calculatorName={l.overskrift}
                      resultSummary={sumTekst(sumResultat)}
                    />
                  </>
                }
              >
                {sumResultat.springteOver > 0 && (
                  <p className="mt-3 text-sm text-ink-3">
                    {sumResultat.springteOver} {l.sumSpringetOver}
                  </p>
                )}
              </ResultCard>
            ) : (
              <p className="rounded-lg border border-dashed border-line px-4 py-5 text-ink-3">{l.sumTom}</p>
            )}
          </div>
        </>
      )}

      {modus === "foej" && (
        <div className="mt-6">
          <p className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 mb-2">
            <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" focusable="false" />
            {l.presetHint}
          </p>
          <div className="flex flex-wrap gap-2">
            {PLUS_TID_EKSEMPLER.map((eksempel) => {
              const r = plusTid(eksempel)!;
              const fortegn =
                eksempel.timer < 0 || eksempel.minutter < 0 ? "\u2212" : "+";
              const tekst = `${eksempel.klokkeslaet} ${fortegn} ${formatTidsvar(
                {
                  timer: Math.abs(eksempel.timer),
                  minutter: Math.abs(eksempel.minutter),
                },
                lang,
              )} = ${r.klokkeslaet}`;
              return (
                <button
                  key={eksempel.id}
                  type="button"
                  onClick={() => {
                    const fortegn = eksempel.timer < 0 || eksempel.minutter < 0 ? -1 : 1;
                    setKlokkeslaet(eksempel.klokkeslaet);
                    setRetning(fortegn < 0 ? "minus" : "plus");
                    setTimer(String(Math.abs(eksempel.timer)));
                    setMinutter(String(Math.abs(eksempel.minutter)));
                  }}
                  className="min-h-[44px] px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm text-gray-700 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-700 tabular-nums"
                >
                  {tekst}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {modus === "sum" && (
        <p className="mt-6 flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500">
          <Timer className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" focusable="false" />
          {l.sumHint}
        </p>
      )}
    </section>
  );
}