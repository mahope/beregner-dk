"use client";

import { useEffect, useId, useState } from "react";
import { Pause, Play } from "lucide-react";
import { CopyResultButton } from "@/components/ui/CopyResultButton";
import {
  NEDTAELLING_MAAL,
  kbhTidspunkt,
  nedtaellingMaalTidspunkt,
  nedtaellingTil,
} from "@/lib/tidsvaerktoej";
import { useGenveje, useNu, useWakeLock } from "./hooks";
import { Genvejstekst, KnapRaekke, Statuslinje, TidsKnap, TidsPanel } from "./ui";

const feltKlasse =
  "block min-h-12 w-full rounded-md border border-line-strong bg-surface px-3.5 py-2 text-lg text-ink focus:border-accent focus:outline-none";

const datoTekst = new Intl.DateTimeFormat("da-DK", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Copenhagen",
});

const tal = new Intl.NumberFormat("da-DK");

function ugerOgDage(dage: number): string {
  const uger = Math.floor(dage / 7);
  const rest = dage % 7;
  const u = `${tal.format(uger)} ${uger === 1 ? "uge" : "uger"}`;
  return rest === 0 ? u : `${u} og ${rest} ${rest === 1 ? "dag" : "dage"}`;
}

/**
 * Reads ?dato=YYYY-MM-DD&tid=HH:MM#navn=… so a countdown can be shared. The
 * free-text name lives in the hash: it never reaches the server or the
 * analytics scripts, which record the path and query string.
 */
function fraUrl(): { dato: string; tid: string; navn: string } | null {
  const p = new URLSearchParams(window.location.search);
  const dato = p.get("dato") ?? "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dato)) return null;
  const tid = /^\d{2}:\d{2}$/.test(p.get("tid") ?? "") ? p.get("tid")! : "00:00";
  const hash = new URLSearchParams(window.location.hash.slice(1));
  return { dato, tid, navn: (hash.get("navn") ?? "").slice(0, 60) };
}

export default function NedtaellingUr() {
  const id = useId();
  const [dato, setDato] = useState("");
  const [tid, setTid] = useState("00:00");
  const [navn, setNavn] = useState("");
  // The quick pick the target came from; cleared when the date or time is edited.
  const [valgtId, setValgtId] = useState<string | null>(null);
  const [koerer, setKoerer] = useState(false);
  const [frosset, setFrosset] = useState<number | null>(null);
  const [link, setLink] = useState("");
  const nu = useNu(koerer, 250);
  useWakeLock(koerer);

  // The default target is set after mount: the server cannot know the
  // visitor's "now", and rendering it there would mismatch on hydration.
  useEffect(() => {
    const delt = fraUrl();
    if (delt) {
      setDato(delt.dato);
      setTid(delt.tid);
      setNavn(delt.navn);
    } else {
      const nytaar = nedtaellingMaalTidspunkt(NEDTAELLING_MAAL[0], Date.now());
      setDato(nytaar.dato);
      setTid(nytaar.tid);
      setNavn(NEDTAELLING_MAAL[0].navn);
      setValgtId(NEDTAELLING_MAAL[0].id);
    }
    setKoerer(true);
  }, []);

  const maal = dato ? kbhTidspunkt(dato, tid || "00:00") : null;

  useEffect(() => {
    if (!dato || maal === null) return;
    const url = new URL(window.location.href);
    url.searchParams.set("dato", dato);
    url.searchParams.set("tid", tid || "00:00");
    url.searchParams.delete("navn");
    url.hash = "";
    window.history.replaceState(null, "", url);
    if (navn.trim()) url.hash = new URLSearchParams({ navn: navn.trim() }).toString();
    setLink(url.toString());
  }, [dato, tid, navn, maal]);

  const laest = koerer ? nu : frosset;
  const r = maal !== null && laest ? nedtaellingTil(maal, laest) : null;

  const skift = () => {
    if (maal === null) return;
    if (koerer) {
      setFrosset(Date.now());
      setKoerer(false);
    } else {
      setFrosset(null);
      setKoerer(true);
    }
  };
  useGenveje({ skift });

  const vaelg = (i: number) => {
    const m = NEDTAELLING_MAAL[i];
    const t = nedtaellingMaalTidspunkt(m, Date.now());
    setDato(t.dato);
    setTid(t.tid);
    setNavn(m.navn);
    setValgtId(m.id);
    setFrosset(null);
    setKoerer(true);
  };

  const enheder: Array<[number, string, string]> = r
    ? [
        [r.dele.doegn, "dage", "dag"],
        [r.dele.timer, "timer", "time"],
        [r.dele.minutter, "minutter", "minut"],
        [r.dele.sekunder, "sekunder", "sekund"],
      ]
    : [];

  return (
    <div data-calculator="">
      <TidsPanel label="Nedtælling">
        {navn.trim() && <p className="text-center text-lg font-semibold text-ink">{navn.trim()}</p>}
        {r && !r.erPasseret ? (
          <dl className="mx-auto mt-3 grid max-w-xl grid-cols-4 gap-2 text-center sm:gap-4">
            {enheder.map(([v, flertal, ental]) => (
              <div key={flertal} className="flex min-w-0 flex-col-reverse">
                <dt className="mt-2 text-sm text-ink-3">{v === 1 ? ental : flertal}</dt>
                <dd data-tid-visning="" className="font-semibold leading-none tracking-tight text-ink tabular-nums text-[clamp(2.25rem,11vw,4.5rem)]">
                  {flertal === "dage" ? tal.format(v) : String(v).padStart(2, "0")}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-3 text-center text-[clamp(2rem,9vw,3.5rem)] font-semibold leading-tight text-ink">
            {r?.erPasseret ? "Tiden er nået" : "Vælg en dato"}
          </p>
        )}
        {r && maal !== null && (
          <p className="mx-auto mt-5 max-w-xl border-t-4 border-double border-accent pt-3 text-center text-base text-ink-2">
            {r.erPasseret ? "Det var" : "Til"} {datoTekst.format(new Date(maal))}
            {!r.erPasseret && r.kalenderdage > 0 && (
              <>
                {". "}
                {r.kalenderdage === 1 ? "Det er i morgen" : `Datoen ligger ${tal.format(r.kalenderdage)} dage fremme i kalenderen`}
                {r.kalenderdage >= 7 && ` (${ugerOgDage(r.kalenderdage)})`}.
              </>
            )}
          </p>
        )}
        <KnapRaekke>
          <TidsKnap variant="primaer" onClick={skift} disabled={maal === null} aria-keyshortcuts="Space">
            {koerer ? <Pause aria-hidden="true" size={20} /> : <Play aria-hidden="true" size={20} />}
            {koerer ? "Stop" : "Start"}
          </TidsKnap>
          {link && <CopyResultButton text={link} />}
        </KnapRaekke>
        <Statuslinje>{!koerer && r ? "Nedtællingen er stoppet. Tryk Start for at fortsætte." : ""}</Statuslinje>
        <Genvejstekst dele={[["Mellemrum", "start og stop"]]} />
      </TidsPanel>

      <section aria-labelledby={`${id}-maal`} className="mt-6 rounded-lg border border-line bg-surface p-5 sm:p-6">
        <h2 id={`${id}-maal`} className="text-base font-semibold text-ink">
          Hvad tæller du ned til?
        </h2>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Hurtigvalg">
          {NEDTAELLING_MAAL.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => vaelg(i)}
              aria-pressed={valgtId === m.id}
              className={`min-h-11 rounded-md border px-3 text-[0.9375rem] font-medium transition-colors ${
                valgtId === m.id ? "border-accent bg-accent-soft text-accent-ink" : "border-line-strong bg-surface text-ink hover:bg-surface-2"
              }`}
            >
              {m.navn}
            </button>
          ))}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_10rem]">
          <div>
            <label htmlFor={`${id}-dato`} className="mb-1.5 block text-base font-medium text-ink">
              Dato
            </label>
            <input
              id={`${id}-dato`}
              type="date"
              value={dato}
              onChange={(e) => {
                setDato(e.target.value);
                setValgtId(null);
              }}
              className={feltKlasse}
            />
          </div>
          <div>
            <label htmlFor={`${id}-tid`} className="mb-1.5 block text-base font-medium text-ink">
              Klokkeslæt
            </label>
            <input
              id={`${id}-tid`}
              type="time"
              value={tid}
              onChange={(e) => {
                setTid(e.target.value);
                setValgtId(null);
              }}
              className={feltKlasse}
            />
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor={`${id}-navn`} className="mb-1.5 block text-base font-medium text-ink">
            Navn på nedtællingen <span className="font-normal text-ink-3">(valgfrit)</span>
          </label>
          <input
            id={`${id}-navn`}
            type="text"
            maxLength={60}
            value={navn}
            onChange={(e) => setNavn(e.target.value)}
            placeholder="Fx sommerferie eller eksamen"
            className={feltKlasse}
          />
        </div>
        <p className="mt-3 text-sm text-ink-3">Tiden regnes i dansk tid. Kopiér linket for at dele nedtællingen.</p>
      </section>
    </div>
  );
}
