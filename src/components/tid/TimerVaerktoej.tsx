"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, BellOff, Pause, Play, Plus, RotateCcw } from "lucide-react";
import { NumberInput } from "@/components/ui/NumberInput";
import { Checkbox } from "@/components/ui/controls";
import {
  MS_PR_MINUT,
  MS_PR_SEKUND,
  TIMER_GENVALG,
  TIMER_STANDARD_MIN,
  formatNedtaelling,
  nyTimer,
  timerAndel,
  timerFaerdig,
  timerKoerer,
  timerNulstil,
  timerRest,
  timerSkift,
  timerTilfoej,
  varighedFraFelter,
  varighedSomTekst,
  type TimerTilstand,
} from "@/lib/tidsvaerktoej";
import { useAlarmLyd, useGenveje, useNotifikation, useNu, useVedSlut, useWakeLock } from "./hooks";
import { Genvejstekst, KnapRaekke, Statuslinje, StorVisning, TidsKnap, TidsPanel } from "./ui";

function felterFra(ms: number) {
  const s = Math.round(ms / MS_PR_SEKUND);
  return { t: Math.floor(s / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export default function TimerVaerktoej() {
  const [timer, setTimer] = useState<TimerTilstand>(() => nyTimer(TIMER_STANDARD_MIN * MS_PR_MINUT));
  const [felter, setFelter] = useState(() => felterFra(TIMER_STANDARD_MIN * MS_PR_MINUT));
  const [synk, setSynk] = useState(0);
  const [lyd, setLyd] = useState(true);
  const [faerdig, setFaerdig] = useState(false);
  const koerer = timerKoerer(timer);
  const nu = useNu(koerer, 200);
  useWakeLock(koerer);
  const alarm = useAlarmLyd();
  const notifikation = useNotifikation();

  const kanStarte = timer.rest > 0 || koerer;
  const startetFoer = !koerer && timer.rest > 0 && timer.rest < timer.varighed;
  const felterLaast = koerer || startetFoer;

  const rest = koerer ? timerRest(timer, Math.max(nu, (timer.slutVed ?? 0) - timer.rest)) : timer.rest;
  const andel = koerer ? timerAndel(timer, Math.max(nu, (timer.slutVed ?? 0) - timer.rest)) : timer.varighed > 0 ? 1 - timer.rest / timer.varighed : 0;

  useVedSlut(timer.slutVed, () => {
    const slut = Date.now();
    setTimer((x) => (timerFaerdig(x, slut) ? { ...x, slutVed: null, rest: 0 } : x));
    setFaerdig(true);
    if (lyd) alarm.spil(4);
    notifikation.send("Tiden er gået", `Din timer på ${varighedSomTekst(timer.varighed)} er slut.`);
  });

  // The remaining time in the tab title, so it is readable from another tab.
  const oprindeligTitel = useRef<string | null>(null);
  useEffect(() => {
    if (oprindeligTitel.current === null) oprindeligTitel.current = document.title;
    if (koerer) document.title = `${formatNedtaelling(rest)} tilbage | Timer`;
    else if (faerdig) document.title = "Tiden er gået | Timer";
    else document.title = oprindeligTitel.current;
  }, [koerer, faerdig, rest]);
  useEffect(
    () => () => {
      if (oprindeligTitel.current !== null) document.title = oprindeligTitel.current;
    },
    [],
  );

  const saetVarighed = (ms: number) => {
    setTimer(nyTimer(ms));
    setFelter(felterFra(ms));
    setSynk((n) => n + 1);
    setFaerdig(false);
  };

  const visFelter = (ms: number) => {
    setFelter(felterFra(ms));
    setSynk((n) => n + 1);
  };

  const opdaterFelt = (felt: "t" | "m" | "s", v: number | null) => {
    // The fields are disabled while the timer runs or is paused; this guards
    // against a late change event resetting a timer that is in use.
    if (felterLaast) return;
    const ny = { ...felter, [felt]: v ?? 0 };
    setFelter(ny);
    setTimer(nyTimer(varighedFraFelter(ny.t, ny.m, ny.s)));
    setFaerdig(false);
  };

  const skift = () => {
    alarm.forbered();
    setFaerdig(false);
    setTimer((x) => (x.rest <= 0 && !timerKoerer(x) ? x : timerSkift(x, Date.now())));
  };
  const nulstil = () => {
    // "+1 min" may have extended the duration; show what Nulstil returns to.
    visFelter(timer.varighed);
    setTimer((x) => timerNulstil(x));
    setFaerdig(false);
  };
  const plusMinut = () => {
    alarm.forbered();
    setFaerdig(false);
    const ny = timerTilfoej(timer.rest <= 0 && !koerer ? nyTimer(0) : timer, MS_PR_MINUT, Date.now());
    setTimer(ny);
    if (!timerKoerer(ny) && ny.rest === ny.varighed) visFelter(ny.varighed);
  };

  useGenveje({ skift, nulstil });

  return (
    <div data-calculator="">
      <TidsPanel label="Timer">
        <div className="mx-auto mb-6 h-2 max-w-md overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
          <div className="h-full bg-accent transition-[width] duration-200 ease-linear" style={{ width: `${Math.round(andel * 1000) / 10}%` }} />
        </div>
        <StorVisning testId="timer-visning" under={faerdig ? <strong className="text-ink">Tiden er gået</strong> : undefined}>
          {formatNedtaelling(rest)}
        </StorVisning>

        <KnapRaekke>
          <TidsKnap variant="primaer" onClick={skift} disabled={!kanStarte} aria-keyshortcuts="Space">
            {koerer ? <Pause aria-hidden="true" size={20} /> : <Play aria-hidden="true" size={20} />}
            {koerer ? "Pause" : startetFoer ? "Fortsæt" : "Start"}
          </TidsKnap>
          <TidsKnap onClick={plusMinut} aria-label="Læg et minut til">
            <Plus aria-hidden="true" size={18} />1 min.
          </TidsKnap>
          <TidsKnap variant="stille" onClick={nulstil} aria-keyshortcuts="N">
            <RotateCcw aria-hidden="true" size={18} />
            Nulstil
          </TidsKnap>
        </KnapRaekke>
        <Statuslinje>
          {faerdig
            ? `Din timer på ${varighedSomTekst(timer.varighed)} er slut.`
            : koerer
              ? `Timeren kører: ${varighedSomTekst(rest)} tilbage.`
              : ""}
        </Statuslinje>
        <Genvejstekst dele={[["Mellemrum", "start og pause"], ["N", "nulstil"]]} />
      </TidsPanel>

      <section aria-labelledby="timer-indstil" className="mt-6 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 id="timer-indstil" className="text-base font-semibold text-ink">
          Indstil tid
        </h2>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Hurtigvalg">
          {TIMER_GENVALG.map((min) => {
            const valgt = timer.varighed === min * MS_PR_MINUT && !felterLaast;
            return (
              <button
                key={min}
                type="button"
                disabled={koerer}
                aria-pressed={valgt}
                onClick={() => saetVarighed(min * MS_PR_MINUT)}
                className={`min-h-11 min-w-14 rounded-md border px-3 text-[0.9375rem] font-medium transition-colors disabled:opacity-50 ${
                  valgt ? "border-accent bg-accent-soft text-accent-ink" : "border-line-strong bg-surface text-ink hover:bg-surface-2"
                }`}
              >
                {min === 60 ? "1 time" : `${min} min.`}
              </button>
            );
          })}
        </div>
        <fieldset disabled={felterLaast} className="mt-5 grid grid-cols-3 gap-3 disabled:opacity-60">
          <legend className="sr-only">Varighed</legend>
          <NumberInput label="Timer" value={felter.t} onValueChange={(v) => opdaterFelt("t", v)} decimal={false} min={0} max={99} valueSyncKey={synk} />
          <NumberInput label="Minutter" value={felter.m} onValueChange={(v) => opdaterFelt("m", v)} decimal={false} min={0} max={59} valueSyncKey={synk} />
          <NumberInput label="Sekunder" value={felter.s} onValueChange={(v) => opdaterFelt("s", v)} decimal={false} min={0} max={59} valueSyncKey={synk} />
        </fieldset>
        {felterLaast && <p className="mt-2 text-sm text-ink-3">Tryk Nulstil for at indstille en ny tid.</p>}

        <div className="mt-5 space-y-2 border-t border-line pt-4">
          <Checkbox label="Afspil lyd, når tiden er gået" checked={lyd} onChange={setLyd} />
          <NotifikationsValg status={notifikation.status} onSpoerg={notifikation.spoerg} />
        </div>
      </section>
    </div>
  );
}

function NotifikationsValg({ status, onSpoerg }: { status: ReturnType<typeof useNotifikation>["status"]; onSpoerg: () => void }) {
  if (status === "ukendt" || status === "ikke-understoettet") return null;
  if (status === "granted") {
    return (
      <p className="flex min-h-11 items-center gap-2 text-[0.9375rem] text-ink-2">
        <Bell aria-hidden="true" size={18} className="text-good" />
        Du får en notifikation, når tiden er gået, også hvis fanen ligger i baggrunden.
      </p>
    );
  }
  if (status === "denied") {
    return (
      <p className="flex min-h-11 items-center gap-2 text-[0.9375rem] text-ink-3">
        <BellOff aria-hidden="true" size={18} />
        Notifikationer er slået fra for siden i din browser. Lyden virker stadig.
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={onSpoerg}
      className="inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-[0.9375rem] font-medium text-accent underline underline-offset-2 hover:text-accent-hover"
    >
      <Bell aria-hidden="true" size={18} />
      Få en notifikation, når tiden er gået
    </button>
  );
}


