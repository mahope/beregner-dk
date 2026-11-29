"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { NumberInput } from "@/components/ui/NumberInput";
import { Checkbox } from "@/components/ui/controls";
import {
  MS_PR_MINUT,
  POMODORO_INDSTILLINGER,
  formatNedtaelling,
  nyTimer,
  pomodoroFase,
  timerKoerer,
  timerRest,
  timerSkift,
  timerStart,
  type PomodoroFaseType,
  type PomodoroIndstillinger,
  type TimerTilstand,
} from "@/lib/tidsvaerktoej";
import { useAlarmLyd, useGenveje, useNotifikation, useNu, useVedSlut, useWakeLock } from "./hooks";
import { Genvejstekst, KnapRaekke, Statuslinje, StorVisning, TidsKnap, TidsPanel } from "./ui";

const FASE_NAVN: Record<PomodoroFaseType, string> = {
  arbejde: "Fokus",
  "kort-pause": "Kort pause",
  "lang-pause": "Lang pause",
};

export default function PomodoroVaerktoej() {
  const [ind, setInd] = useState<PomodoroIndstillinger>(POMODORO_INDSTILLINGER);
  const [indeks, setIndeks] = useState(0);
  const [timer, setTimer] = useState<TimerTilstand>(() => nyTimer(pomodoroFase(0, POMODORO_INDSTILLINGER).varighed));
  const [autostart, setAutostart] = useState(true);
  const [lyd, setLyd] = useState(true);
  const [faerdige, setFaerdige] = useState(0);
  const koerer = timerKoerer(timer);
  const nu = useNu(koerer, 250);
  useWakeLock(koerer);
  const alarm = useAlarmLyd();
  const notifikation = useNotifikation();

  const fase = pomodoroFase(indeks, ind);
  const rest = koerer ? timerRest(timer, Math.max(nu, (timer.slutVed ?? 0) - timer.rest)) : timer.rest;

  const gaaTil = (nyIndeks: number, start: boolean, nyInd = ind) => {
    const f = pomodoroFase(nyIndeks, nyInd);
    setIndeks(nyIndeks);
    const t = nyTimer(f.varighed);
    setTimer(start ? timerStart(t, Date.now()) : t);
  };

  useVedSlut(timer.slutVed, () => {
    if (fase.type === "arbejde") setFaerdige((n) => n + 1);
    const naeste = pomodoroFase(indeks + 1, ind);
    if (lyd) alarm.spil(fase.type === "arbejde" ? 3 : 2);
    const minutter = naeste.varighed / MS_PR_MINUT;
    notifikation.send(
      fase.type === "arbejde" ? "Tid til pause" : "Tilbage til arbejdet",
      `${FASE_NAVN[naeste.type]}: ${minutter} ${minutter === 1 ? "minut" : "minutter"}.`,
    );
    gaaTil(indeks + 1, autostart);
  });

  const oprindeligTitel = useRef<string | null>(null);
  useEffect(() => {
    if (oprindeligTitel.current === null) oprindeligTitel.current = document.title;
    document.title = koerer ? `${formatNedtaelling(rest)} ${FASE_NAVN[fase.type].toLowerCase()} | Pomodoro` : oprindeligTitel.current;
  }, [koerer, rest, fase.type]);
  useEffect(
    () => () => {
      if (oprindeligTitel.current !== null) document.title = oprindeligTitel.current;
    },
    [],
  );

  const skift = () => {
    alarm.forbered();
    setTimer((x) => timerSkift(x, Date.now()));
  };
  const springOver = () => {
    alarm.forbered();
    gaaTil(indeks + 1, koerer);
  };
  const nulstil = () => {
    setFaerdige(0);
    gaaTil(0, false);
  };

  useGenveje({ skift, nulstil });

  const opdater = (felt: keyof PomodoroIndstillinger, v: number | null) => {
    // An empty field is the user typing a new number: keep the old setting
    // instead of turning the phase into 1 minute.
    if (v === null) return;
    const ny = { ...ind, [felt]: Math.max(1, v) };
    setInd(ny);
    // A changed length applies to the current phase only while it has not started.
    if (!koerer && timer.rest === timer.varighed) setTimer(nyTimer(pomodoroFase(indeks, ny).varighed));
  };

  const iSaet = ((Math.floor(indeks / 2) % ind.runderFoerLangPause) + 1);
  const startet = timer.rest < timer.varighed;

  return (
    <div data-calculator="">
      <TidsPanel label="Pomodoro-timer">
        <p className="text-center">
          <span
            className={`inline-flex items-center rounded-sm px-2.5 py-1 text-[0.9375rem] font-semibold ${
              fase.type === "arbejde" ? "bg-accent-soft text-accent-ink" : "bg-good-soft text-good"
            }`}
          >
            {FASE_NAVN[fase.type]}
          </span>
        </p>
        <div className="mt-4">
          <StorVisning
            testId="pomodoro-visning"
            under={
              fase.type === "arbejde"
                ? `Pomodoro ${iSaet} af ${ind.runderFoerLangPause} i sættet`
                : fase.type === "lang-pause"
                  ? "Lang pause efter et helt sæt"
                  : `Næste: pomodoro ${Math.min(iSaet + 1, ind.runderFoerLangPause)} af ${ind.runderFoerLangPause}`
            }
          >
            {formatNedtaelling(rest)}
          </StorVisning>
        </div>
        <KnapRaekke>
          <TidsKnap variant="primaer" onClick={skift} aria-keyshortcuts="Space">
            {koerer ? <Pause aria-hidden="true" size={20} /> : <Play aria-hidden="true" size={20} />}
            {koerer ? "Pause" : startet ? "Fortsæt" : "Start"}
          </TidsKnap>
          <TidsKnap onClick={springOver}>
            <SkipForward aria-hidden="true" size={18} />
            Spring over
          </TidsKnap>
          <TidsKnap variant="stille" onClick={nulstil} aria-keyshortcuts="N">
            <RotateCcw aria-hidden="true" size={18} />
            Nulstil
          </TidsKnap>
        </KnapRaekke>
        <Statuslinje>
          {faerdige > 0 ? `${faerdige} ${faerdige === 1 ? "pomodoro færdig" : "pomodoros færdige"} i denne omgang.` : koerer ? `${FASE_NAVN[fase.type]} er i gang.` : ""}
        </Statuslinje>
        <Genvejstekst dele={[["Mellemrum", "start og pause"], ["N", "nulstil"]]} />
      </TidsPanel>

      <section aria-labelledby="pomodoro-indstil" className="mt-6 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 id="pomodoro-indstil" className="text-base font-semibold text-ink">
          Dine intervaller
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <NumberInput label="Fokus" unit="min." value={ind.arbejdMin} onValueChange={(v) => opdater("arbejdMin", v)} decimal={false} min={1} max={180} />
          <NumberInput label="Kort pause" unit="min." value={ind.kortPauseMin} onValueChange={(v) => opdater("kortPauseMin", v)} decimal={false} min={1} max={60} />
          <NumberInput label="Lang pause" unit="min." value={ind.langPauseMin} onValueChange={(v) => opdater("langPauseMin", v)} decimal={false} min={1} max={120} />
          <NumberInput label="Runder pr. sæt" value={ind.runderFoerLangPause} onValueChange={(v) => opdater("runderFoerLangPause", v)} decimal={false} min={1} max={12} />
        </div>
        <div className="mt-4 space-y-1 border-t border-line pt-3">
          <Checkbox label="Start næste fase automatisk" checked={autostart} onChange={setAutostart} />
          <Checkbox label="Afspil lyd ved skift" checked={lyd} onChange={setLyd} />
          {notifikation.status === "default" && (
            <button
              type="button"
              onClick={notifikation.spoerg}
              className="inline-flex min-h-11 items-center rounded-md px-1 text-[0.9375rem] font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
            >
              Få en notifikation ved hvert skift
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
