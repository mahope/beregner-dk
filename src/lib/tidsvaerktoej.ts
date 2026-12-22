/**
 * Pure logic for the time tools: /stopur, /timer, /pomodoro and /nedtaelling.
 *
 * Every clock here is computed from timestamps (`Date.now()` passed in as
 * `nu`), never by counting ticks. A browser throttles `setInterval` in a
 * background tab (to once a second, and in Chrome to once a minute after a
 * while), so a tool that adds 1 per tick falls behind the real time. A tool
 * that stores "started at" and subtracts is right the moment it is looked at
 * again, however rarely it was updated in between.
 *
 * Nothing in this file reads the clock itself, so it is safe to import from
 * server components and the results are deterministic in tests.
 */

export const MS_PR_SEKUND = 1000;
export const MS_PR_MINUT = 60 * MS_PR_SEKUND;
export const MS_PR_TIME = 60 * MS_PR_MINUT;
export const MS_PR_DOEGN = 24 * MS_PR_TIME;

/* ------------------------------------------------------------- Formatting */

export interface VarighedDele {
  negativ: boolean;
  doegn: number;
  timer: number;
  minutter: number;
  sekunder: number;
  /** Hundredths of a second (0-99). */
  hundrededele: number;
}

/** Splits a duration in ms into whole parts. Rounds toward zero. */
export function varighedDele(ms: number): VarighedDele {
  const negativ = ms < 0;
  const abs = Math.floor(Math.abs(ms));
  return {
    negativ,
    doegn: Math.floor(abs / MS_PR_DOEGN),
    timer: Math.floor((abs % MS_PR_DOEGN) / MS_PR_TIME),
    minutter: Math.floor((abs % MS_PR_TIME) / MS_PR_MINUT),
    sekunder: Math.floor((abs % MS_PR_MINUT) / MS_PR_SEKUND),
    hundrededele: Math.floor((abs % MS_PR_SEKUND) / 10),
  };
}

const to = (n: number) => String(n).padStart(2, "0");

/**
 * A stopwatch reading: "mm:ss,hh" below an hour, "t:mm:ss,hh" above.
 * Danish decimal comma before the hundredths.
 */
export function formatStopur(ms: number): string {
  const d = varighedDele(Math.max(0, ms));
  const timer = d.doegn * 24 + d.timer;
  const hoved = timer > 0 ? `${timer}:${to(d.minutter)}:${to(d.sekunder)}` : `${to(d.minutter)}:${to(d.sekunder)}`;
  return `${hoved},${to(d.hundrededele)}`;
}

/**
 * A countdown reading in whole seconds: "mm:ss", or "t:mm:ss" from an hour.
 * Rounds the remaining time **up**, so "00:00" only shows when the time is
 * really out and the first second after start still reads the full duration.
 */
export function formatNedtaelling(ms: number): string {
  const sekunderIalt = Math.ceil(Math.max(0, ms) / MS_PR_SEKUND);
  const timer = Math.floor(sekunderIalt / 3600);
  const minutter = Math.floor((sekunderIalt % 3600) / 60);
  const sekunder = sekunderIalt % 60;
  return timer > 0 ? `${timer}:${to(minutter)}:${to(sekunder)}` : `${to(minutter)}:${to(sekunder)}`;
}

/** The duration as words for screen readers and notifications: "5 minutter og 3 sekunder". */
export function varighedSomTekst(ms: number): string {
  const sekunderIalt = Math.round(Math.max(0, ms) / MS_PR_SEKUND);
  const timer = Math.floor(sekunderIalt / 3600);
  const minutter = Math.floor((sekunderIalt % 3600) / 60);
  const sekunder = sekunderIalt % 60;
  const dele: string[] = [];
  if (timer) dele.push(`${timer} ${timer === 1 ? "time" : "timer"}`);
  if (minutter) dele.push(`${minutter} ${minutter === 1 ? "minut" : "minutter"}`);
  if (sekunder || dele.length === 0) dele.push(`${sekunder} ${sekunder === 1 ? "sekund" : "sekunder"}`);
  return dele.length > 1 ? `${dele.slice(0, -1).join(", ")} og ${dele[dele.length - 1]}` : dele[0];
}

/* --------------------------------------------------------------- Stopwatch */

export interface StopurTilstand {
  /** `Date.now()` when the current run started; null while stopped. */
  startetVed: number | null;
  /** Time from earlier runs (before the last stop). */
  akkumuleret: number;
  /** Split times: total elapsed at each lap press, oldest first. */
  mellemtider: number[];
}

export const STOPUR_START: StopurTilstand = { startetVed: null, akkumuleret: 0, mellemtider: [] };

export function stopurForloebet(s: StopurTilstand, nu: number): number {
  return s.akkumuleret + (s.startetVed === null ? 0 : Math.max(0, nu - s.startetVed));
}

export function stopurKoerer(s: StopurTilstand): boolean {
  return s.startetVed !== null;
}

export function stopurStart(s: StopurTilstand, nu: number): StopurTilstand {
  return s.startetVed === null ? { ...s, startetVed: nu } : s;
}

export function stopurStop(s: StopurTilstand, nu: number): StopurTilstand {
  return s.startetVed === null ? s : { ...s, startetVed: null, akkumuleret: stopurForloebet(s, nu) };
}

export function stopurSkift(s: StopurTilstand, nu: number): StopurTilstand {
  return stopurKoerer(s) ? stopurStop(s, nu) : stopurStart(s, nu);
}

/** Records a lap. Only while running, and never a zero-length lap. */
export function stopurOmgang(s: StopurTilstand, nu: number): StopurTilstand {
  if (!stopurKoerer(s)) return s;
  const t = stopurForloebet(s, nu);
  const sidste = s.mellemtider[s.mellemtider.length - 1] ?? 0;
  if (t <= sidste) return s;
  return { ...s, mellemtider: [...s.mellemtider, t] };
}

export interface Omgang {
  nr: number;
  /** This lap's own time. */
  tid: number;
  /** Total elapsed at the end of this lap. */
  mellemtid: number;
  hurtigst: boolean;
  langsomst: boolean;
}

/**
 * Lap times from split times, newest first (as a stopwatch app lists them).
 * Fastest and slowest are only marked once there are at least two laps, and
 * a tie marks the first lap that reached the time.
 */
export function omgange(mellemtider: number[]): Omgang[] {
  const tider = mellemtider.map((m, i) => m - (i === 0 ? 0 : mellemtider[i - 1]));
  const marker = tider.length >= 2;
  const min = Math.min(...tider);
  const max = Math.max(...tider);
  const hurtigIdx = tider.indexOf(min);
  const langsomIdx = tider.indexOf(max);
  return tider
    .map((tid, i) => ({
      nr: i + 1,
      tid,
      mellemtid: mellemtider[i],
      hurtigst: marker && min !== max && i === hurtigIdx,
      langsomst: marker && min !== max && i === langsomIdx,
    }))
    .reverse();
}

/* ------------------------------------------------------------------ Timer */

/** The timer's quick picks in minutes, and its default. */
export const TIMER_GENVALG = [1, 3, 5, 10, 15, 20, 30, 45, 60] as const;
export const TIMER_STANDARD_MIN = 5;

export interface TimerTilstand {
  /** The chosen duration. */
  varighed: number;
  /** `Date.now()` when the time runs out; null while paused or not started. */
  slutVed: number | null;
  /**
   * Remaining time while paused (equals `varighed` before the first start).
   * While running it is the remaining time at the last start or "+1 min", so
   * `slutVed - rest` is that moment.
   */
  rest: number;
}

export function nyTimer(varighed: number): TimerTilstand {
  const v = Math.max(0, Math.round(varighed));
  return { varighed: v, slutVed: null, rest: v };
}

export function timerRest(s: TimerTilstand, nu: number): number {
  return s.slutVed === null ? s.rest : Math.max(0, s.slutVed - nu);
}

export function timerKoerer(s: TimerTilstand): boolean {
  return s.slutVed !== null;
}

export function timerFaerdig(s: TimerTilstand, nu: number): boolean {
  return s.varighed > 0 && timerRest(s, nu) === 0;
}

export function timerStart(s: TimerTilstand, nu: number): TimerTilstand {
  if (s.slutVed !== null || s.rest <= 0) return s;
  return { ...s, slutVed: nu + s.rest };
}

export function timerPause(s: TimerTilstand, nu: number): TimerTilstand {
  if (s.slutVed === null) return s;
  return { ...s, slutVed: null, rest: timerRest(s, nu) };
}

export function timerSkift(s: TimerTilstand, nu: number): TimerTilstand {
  return timerKoerer(s) ? timerPause(s, nu) : timerStart(s, nu);
}

export function timerNulstil(s: TimerTilstand): TimerTilstand {
  return nyTimer(s.varighed);
}

/** Adds time to a running or paused timer ("+1 min"). */
export function timerTilfoej(s: TimerTilstand, ms: number, nu: number): TimerTilstand {
  if (s.slutVed !== null) {
    const rest = timerRest(s, nu);
    return { ...s, varighed: s.varighed + ms, slutVed: nu + rest + ms, rest: rest + ms };
  }
  return { ...s, varighed: s.varighed + ms, rest: s.rest + ms };
}

/** Share of the duration that has passed, 0-1, for a progress ring. */
export function timerAndel(s: TimerTilstand, nu: number): number {
  if (s.varighed <= 0) return 0;
  return Math.min(1, Math.max(0, 1 - timerRest(s, nu) / s.varighed));
}

/** Hours, minutes and seconds from the fields to ms. Empty fields count as 0. */
export function varighedFraFelter(timer: number | null, minutter: number | null, sekunder: number | null): number {
  const t = Math.max(0, timer ?? 0);
  const m = Math.max(0, minutter ?? 0);
  const s = Math.max(0, sekunder ?? 0);
  return Math.round(t * MS_PR_TIME + m * MS_PR_MINUT + s * MS_PR_SEKUND);
}

/** When the browser sources below were last checked. */
export const TID_KILDER_VERIFIED_AT = "2026-11-28";

/** The browser behaviour the page texts explain, for "Kilder". */
export const TID_KILDER = [
  { label: "W3C: Screen Wake Lock API", url: "https://www.w3.org/TR/screen-wake-lock/" },
  {
    label: "MDN: Hvorfor timere i baggrundsfaner bliver forsinket",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout#reasons_for_delays_longer_than_specified",
  },
];

/* --------------------------------------------------------------- Pomodoro */

/**
 * The Pomodoro Technique as Francesco Cirillo describes it: 25 minutes of
 * work, a short break of 3-5 minutes, and after four pomodoros a longer break
 * of 15-30 minutes. The tool uses the upper short break and the lower long
 * break as defaults; the page text reads every number from here.
 */
export const POMODORO_STANDARD = {
  arbejdMin: 25,
  kortPauseMin: 5,
  kortPauseMinMin: 3,
  langPauseMin: 15,
  langPauseMaxMin: 30,
  runderFoerLangPause: 4,
  source: "https://www.francescocirillo.com/products/the-pomodoro-technique",
  sourceLabel: "Francesco Cirillo: The Pomodoro Technique",
  verifiedAt: "2026-11-28",
} as const;

/** A Danish full-time working day: the 37-hour week over five days. */
export const NORMAL_ARBEJDSDAG_TIMER = 37 / 5;

export type PomodoroFaseType = "arbejde" | "kort-pause" | "lang-pause";

export interface PomodoroIndstillinger {
  arbejdMin: number;
  kortPauseMin: number;
  langPauseMin: number;
  runderFoerLangPause: number;
}

export const POMODORO_INDSTILLINGER: PomodoroIndstillinger = {
  arbejdMin: POMODORO_STANDARD.arbejdMin,
  kortPauseMin: POMODORO_STANDARD.kortPauseMin,
  langPauseMin: POMODORO_STANDARD.langPauseMin,
  runderFoerLangPause: POMODORO_STANDARD.runderFoerLangPause,
};

export interface PomodoroFase {
  /** 0-based position in the session: work, break, work, break … */
  indeks: number;
  type: PomodoroFaseType;
  /** Which pomodoro (1-based) this phase belongs to. */
  pomodoro: number;
  varighed: number;
}

/**
 * The phase at a position in the session. Even positions are work, odd ones
 * breaks; the break after every `runderFoerLangPause`-th pomodoro is long.
 */
export function pomodoroFase(indeks: number, ind: PomodoroIndstillinger = POMODORO_INDSTILLINGER): PomodoroFase {
  const i = Math.max(0, Math.floor(indeks));
  const pomodoro = Math.floor(i / 2) + 1;
  if (i % 2 === 0) return { indeks: i, type: "arbejde", pomodoro, varighed: ind.arbejdMin * MS_PR_MINUT };
  const runder = Math.max(1, Math.floor(ind.runderFoerLangPause));
  const lang = pomodoro % runder === 0;
  return {
    indeks: i,
    type: lang ? "lang-pause" : "kort-pause",
    pomodoro,
    varighed: (lang ? ind.langPauseMin : ind.kortPauseMin) * MS_PR_MINUT,
  };
}

/** Total time of one full set (work and breaks up to and including the long break). */
export function pomodoroSaetVarighed(ind: PomodoroIndstillinger = POMODORO_INDSTILLINGER): number {
  let ialt = 0;
  for (let i = 0; i < Math.max(1, ind.runderFoerLangPause) * 2; i++) ialt += pomodoroFase(i, ind).varighed;
  return ialt;
}

/** Work time in one full set. */
export function pomodoroSaetArbejde(ind: PomodoroIndstillinger = POMODORO_INDSTILLINGER): number {
  return Math.max(1, ind.runderFoerLangPause) * ind.arbejdMin * MS_PR_MINUT;
}

/** Pomodoros you finish (work phases ended) in a given amount of time. */
export function pomodorosPaa(ms: number, ind: PomodoroIndstillinger = POMODORO_INDSTILLINGER): number {
  let tid = 0;
  let faerdige = 0;
  for (let i = 0; i < 10_000; i++) {
    const fase = pomodoroFase(i, ind);
    if (fase.varighed <= 0) break;
    tid += fase.varighed;
    if (tid > ms) break;
    if (fase.type === "arbejde") faerdige++;
  }
  return faerdige;
}

/* ------------------------------------------------- Countdown to a moment */

const KBH = "Europe/Copenhagen";

const offsetFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: KBH,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Copenhagen's offset from UTC (ms) at an instant. */
function kbhOffset(epoch: number): number {
  const p = Object.fromEntries(offsetFormatter.formatToParts(new Date(epoch)).map((x) => [x.type, x.value]));
  const somUtc = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute), Number(p.second));
  return somUtc - Math.floor(epoch / 1000) * 1000;
}

/**
 * A Copenhagen wall-clock time ("2027-01-01", "00:00") as an instant.
 * Independent of the visitor's and the server's own time zone. A time that
 * does not exist (the hour skipped when summer time starts) moves forward
 * by that hour; an ambiguous one (the repeated hour in October) is read as
 * the first, summer-time, occurrence.
 */
export function kbhTidspunkt(dato: string, tid = "00:00"): number | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dato);
  const t = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(tid);
  if (!d || !t) return null;
  const [aar, maaned, dag] = [Number(d[1]), Number(d[2]), Number(d[3])];
  const [time, minut, sekund] = [Number(t[1]), Number(t[2]), Number(t[3] ?? 0)];
  if (time > 23 || minut > 59 || sekund > 59) return null;
  const somUtc = Date.UTC(aar, maaned - 1, dag, time, minut, sekund);
  const tjek = new Date(somUtc);
  if (tjek.getUTCFullYear() !== aar || tjek.getUTCMonth() !== maaned - 1 || tjek.getUTCDate() !== dag) return null;
  // The wall time read as UTC is off by Copenhagen's offset. The offsets that
  // can apply are the ones a few hours either side; a candidate is valid when
  // Copenhagen really has that offset at the candidate instant.
  const offsets = [...new Set([kbhOffset(somUtc - 3 * MS_PR_TIME), kbhOffset(somUtc + 3 * MS_PR_TIME)])];
  const gyldige = offsets.map((o) => somUtc - o).filter((g) => kbhOffset(g) === somUtc - g);
  // Ambiguous (October): the earliest instant, which is still summer time.
  if (gyldige.length > 0) return Math.min(...gyldige);
  // Skipped hour (March): read with the offset from before the change, which
  // lands the same distance after the jump (02:30 becomes 03:30).
  return somUtc - Math.min(...offsets);
}

/** Today's date in Copenhagen ("YYYY-MM-DD") at an instant. */
export function kbhDato(epoch: number): string {
  const p = Object.fromEntries(offsetFormatter.formatToParts(new Date(epoch)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

export interface NedtaellingTil {
  /** Remaining ms (0 once the moment has passed). */
  rest: number;
  erPasseret: boolean;
  dele: VarighedDele;
  /** Whole calendar days between today and the target date in Copenhagen. */
  kalenderdage: number;
}

export function nedtaellingTil(maal: number, nu: number): NedtaellingTil {
  const rest = Math.max(0, maal - nu);
  const [a, b] = [kbhDato(nu), kbhDato(maal)];
  const kalenderdage = Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / MS_PR_DOEGN);
  return { rest, erPasseret: maal <= nu, dele: varighedDele(rest), kalenderdage };
}

export interface NedtaellingMaal {
  id: string;
  navn: string;
  /** Copenhagen wall-clock time of day. */
  tid: string;
  /** The next date (YYYY-MM-DD) on or after `iDag` (Copenhagen) the event falls on. */
  naesteDato: (iDag: string) => string;
}

function naesteAarligt(maaned: number, dag: number) {
  return (iDag: string) => {
    const aar = Number(iDag.slice(0, 4));
    const kandidat = `${aar}-${to(maaned)}-${to(dag)}`;
    return kandidat >= iDag ? kandidat : `${aar + 1}-${to(maaned)}-${to(dag)}`;
  };
}

/** Quick picks for /nedtaelling. Fixed dates only, so they need no calendar data. */
export const NEDTAELLING_MAAL: NedtaellingMaal[] = [
  { id: "nytaar", navn: "Nytår", tid: "00:00", naesteDato: naesteAarligt(1, 1) },
  { id: "juleaften", navn: "Juleaften", tid: "18:00", naesteDato: naesteAarligt(12, 24) },
  { id: "sankthans", navn: "Sankthans", tid: "21:00", naesteDato: naesteAarligt(6, 23) },
  { id: "halloween", navn: "Halloween", tid: "00:00", naesteDato: naesteAarligt(10, 31) },
];

/**
 * The instant of a quick pick. New Year's moment is midnight at the start of
 * 1 January, so «nytår» on 1 January itself already points at next year.
 */
export function nedtaellingMaalTidspunkt(maal: NedtaellingMaal, nu: number): { dato: string; tid: string; tidspunkt: number } {
  const iDag = kbhDato(nu);
  let dato = maal.naesteDato(iDag);
  let tidspunkt = kbhTidspunkt(dato, maal.tid) ?? nu;
  if (tidspunkt <= nu) {
    const naesteAar = `${Number(dato.slice(0, 4)) + 1}${dato.slice(4)}`;
    dato = maal.naesteDato(naesteAar);
    tidspunkt = kbhTidspunkt(dato, maal.tid) ?? nu;
  }
  return { dato, tid: maal.tid, tidspunkt };
}

/* ------------------------------------------------------ Keyboard shortcuts */

export type Genvej = "skift" | "omgang" | "nulstil";

/**
 * Which tool action a key press means, or null when the key belongs to the
 * element that has focus. Space only toggles when focus is on the page or a
 * non-interactive element: on a button it should press that button, and in a
 * field it should type a space.
 */
export function genvejFor(
  key: string,
  mal: { tagName?: string; isContentEditable?: boolean; type?: string } | null,
  modifier = false,
): Genvej | null {
  if (modifier) return null;
  const tag = (mal?.tagName ?? "").toUpperCase();
  if (mal?.isContentEditable) return null;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return null;
  const interaktiv = tag === "BUTTON" || tag === "A" || tag === "SUMMARY";
  if (key === " " || key === "Spacebar") return interaktiv ? null : "skift";
  const k = key.toLowerCase();
  if (k === "o") return "omgang";
  if (k === "n") return "nulstil";
  return null;
}
