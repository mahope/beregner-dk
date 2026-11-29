import { describe, expect, test } from "vitest";
import {
  MS_PR_MINUT,
  MS_PR_SEKUND,
  MS_PR_TIME,
  NEDTAELLING_MAAL,
  NORMAL_ARBEJDSDAG_TIMER,
  POMODORO_INDSTILLINGER,
  POMODORO_STANDARD,
  STOPUR_START,
  formatNedtaelling,
  formatStopur,
  genvejFor,
  kbhDato,
  kbhTidspunkt,
  nedtaellingMaalTidspunkt,
  nedtaellingTil,
  nyTimer,
  omgange,
  pomodoroFase,
  pomodoroSaetArbejde,
  pomodoroSaetVarighed,
  pomodorosPaa,
  stopurForloebet,
  stopurOmgang,
  stopurSkift,
  stopurStart,
  stopurStop,
  timerAndel,
  timerFaerdig,
  timerNulstil,
  timerPause,
  timerRest,
  timerStart,
  timerTilfoej,
  varighedDele,
  varighedFraFelter,
  varighedSomTekst,
} from "./tidsvaerktoej";

const T0 = Date.UTC(2026, 10, 28, 12, 0, 0);

describe("formatering", () => {
  test("stopuret viser minutter, sekunder og hundrededele med komma", () => {
    expect(formatStopur(0)).toBe("00:00,00");
    expect(formatStopur(83_456)).toBe("01:23,45");
    expect(formatStopur(MS_PR_TIME + 2 * MS_PR_MINUT + 3_070)).toBe("1:02:03,07");
  });

  test("stopuret runder ned, så 59,999 s ikke bliver til et helt minut", () => {
    expect(formatStopur(59_999)).toBe("00:59,99");
  });

  test("nedtællingen runder op, så 00:00 først vises når tiden er gået", () => {
    expect(formatNedtaelling(5 * MS_PR_MINUT)).toBe("05:00");
    expect(formatNedtaelling(5 * MS_PR_MINUT - 1)).toBe("05:00");
    expect(formatNedtaelling(4 * MS_PR_MINUT + 59_000)).toBe("04:59");
    expect(formatNedtaelling(1)).toBe("00:01");
    expect(formatNedtaelling(0)).toBe("00:00");
    expect(formatNedtaelling(90 * MS_PR_MINUT)).toBe("1:30:00");
  });

  test("varighed som tekst bøjer ental og flertal", () => {
    expect(varighedSomTekst(MS_PR_MINUT)).toBe("1 minut");
    expect(varighedSomTekst(5 * MS_PR_MINUT + 3_000)).toBe("5 minutter og 3 sekunder");
    expect(varighedSomTekst(MS_PR_TIME + MS_PR_MINUT + MS_PR_SEKUND)).toBe("1 time, 1 minut og 1 sekund");
    expect(varighedSomTekst(0)).toBe("0 sekunder");
  });

  test("varighedDele deler døgn, timer, minutter og sekunder", () => {
    expect(varighedDele(2 * 24 * MS_PR_TIME + 3 * MS_PR_TIME + 4 * MS_PR_MINUT + 5_670)).toEqual({
      negativ: false,
      doegn: 2,
      timer: 3,
      minutter: 4,
      sekunder: 5,
      hundrededele: 67,
    });
  });

  test("felterne lægges sammen, og tomme felter tæller som 0", () => {
    expect(varighedFraFelter(1, 2, 3)).toBe(MS_PR_TIME + 2 * MS_PR_MINUT + 3 * MS_PR_SEKUND);
    expect(varighedFraFelter(null, 10, null)).toBe(10 * MS_PR_MINUT);
    expect(varighedFraFelter(null, -5, null)).toBe(0);
  });
});

describe("stopur", () => {
  test("regner tiden ud fra tidsstempler, ikke antal tik", () => {
    const s = stopurStart(STOPUR_START, T0);
    // A background tab may not have run a single tick in ten minutes.
    expect(stopurForloebet(s, T0 + 10 * MS_PR_MINUT)).toBe(10 * MS_PR_MINUT);
  });

  test("stop og start lægger løbene sammen", () => {
    let s = stopurStart(STOPUR_START, T0);
    s = stopurStop(s, T0 + 3_000);
    expect(stopurForloebet(s, T0 + 60_000)).toBe(3_000);
    s = stopurSkift(s, T0 + 60_000);
    expect(stopurForloebet(s, T0 + 62_500)).toBe(5_500);
  });

  test("start på et kørende stopur nulstiller ikke starttiden", () => {
    const s = stopurStart(STOPUR_START, T0);
    expect(stopurStart(s, T0 + 5_000)).toBe(s);
  });

  test("omgange gemmer mellemtider og regner hver omgangs egen tid", () => {
    let s = stopurStart(STOPUR_START, T0);
    s = stopurOmgang(s, T0 + 10_000);
    s = stopurOmgang(s, T0 + 18_000);
    s = stopurOmgang(s, T0 + 30_000);
    expect(s.mellemtider).toEqual([10_000, 18_000, 30_000]);
    const liste = omgange(s.mellemtider);
    expect(liste.map((o) => o.nr)).toEqual([3, 2, 1]);
    expect(liste.map((o) => o.tid)).toEqual([12_000, 8_000, 10_000]);
    expect(liste.find((o) => o.hurtigst)?.nr).toBe(2);
    expect(liste.find((o) => o.langsomst)?.nr).toBe(3);
  });

  test("en enkelt omgang og ens omgange markeres ikke", () => {
    expect(omgange([5_000]).some((o) => o.hurtigst || o.langsomst)).toBe(false);
    expect(omgange([5_000, 10_000]).some((o) => o.hurtigst || o.langsomst)).toBe(false);
  });

  test("omgang virker kun mens uret kører og aldrig med nul tid", () => {
    expect(stopurOmgang(STOPUR_START, T0)).toBe(STOPUR_START);
    const s = stopurStart(STOPUR_START, T0);
    const en = stopurOmgang(s, T0 + 1_000);
    expect(stopurOmgang(en, T0 + 1_000)).toBe(en);
  });
});

describe("timer", () => {
  test("resten regnes fra sluttidspunktet", () => {
    const s = timerStart(nyTimer(5 * MS_PR_MINUT), T0);
    expect(s.slutVed).toBe(T0 + 5 * MS_PR_MINUT);
    expect(timerRest(s, T0 + 2 * MS_PR_MINUT)).toBe(3 * MS_PR_MINUT);
    expect(timerFaerdig(s, T0 + 5 * MS_PR_MINUT - 1)).toBe(false);
    expect(timerFaerdig(s, T0 + 5 * MS_PR_MINUT)).toBe(true);
    expect(timerRest(s, T0 + 60 * MS_PR_MINUT)).toBe(0);
  });

  test("pause fryser resten, og start fortsætter derfra", () => {
    let s = timerStart(nyTimer(60_000), T0);
    s = timerPause(s, T0 + 20_000);
    expect(s.rest).toBe(40_000);
    expect(timerRest(s, T0 + 999_000)).toBe(40_000);
    s = timerStart(s, T0 + 100_000);
    expect(timerRest(s, T0 + 110_000)).toBe(30_000);
  });

  test("en timer på 0 kan ikke startes og er ikke færdig", () => {
    const s = nyTimer(0);
    expect(timerStart(s, T0)).toBe(s);
    expect(timerFaerdig(s, T0)).toBe(false);
  });

  test("nulstil giver den valgte varighed tilbage", () => {
    const s = timerPause(timerStart(nyTimer(60_000), T0), T0 + 10_000);
    expect(timerNulstil(s)).toEqual(nyTimer(60_000));
  });

  test("+1 minut forlænger både en kørende og en sat timer", () => {
    const koerer = timerTilfoej(timerStart(nyTimer(60_000), T0), MS_PR_MINUT, T0 + 30_000);
    expect(timerRest(koerer, T0 + 30_000)).toBe(90_000);
    // The view estimates "now" as at least `slutVed - rest`, so `rest` must
    // follow the extension, or the display stands still for the added minute.
    expect(koerer.rest).toBe(90_000);
    expect((koerer.slutVed ?? 0) - koerer.rest).toBe(T0 + 30_000);
    const sat = timerTilfoej(nyTimer(60_000), MS_PR_MINUT, T0);
    expect(sat.rest).toBe(120_000);
  });

  test("andel går fra 0 til 1", () => {
    const s = timerStart(nyTimer(100_000), T0);
    expect(timerAndel(s, T0)).toBe(0);
    expect(timerAndel(s, T0 + 25_000)).toBe(0.25);
    expect(timerAndel(s, T0 + 500_000)).toBe(1);
  });
});

describe("pomodoro", () => {
  test("standardtallene følger Cirillos teknik og har kilde", () => {
    expect(POMODORO_STANDARD.arbejdMin).toBe(25);
    expect(POMODORO_STANDARD.runderFoerLangPause).toBe(4);
    expect(POMODORO_STANDARD.source).toMatch(/^https:\/\//);
    expect(POMODORO_STANDARD.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("arbejde og pause skifter, og hver fjerde pause er lang", () => {
    const typer = Array.from({ length: 10 }, (_, i) => pomodoroFase(i).type);
    expect(typer).toEqual([
      "arbejde", "kort-pause", "arbejde", "kort-pause", "arbejde", "kort-pause",
      "arbejde", "lang-pause", "arbejde", "kort-pause",
    ]);
    expect(pomodoroFase(7).varighed).toBe(POMODORO_INDSTILLINGER.langPauseMin * MS_PR_MINUT);
    expect(pomodoroFase(8).pomodoro).toBe(5);
  });

  test("egne indstillinger flytter den lange pause", () => {
    const ind = { arbejdMin: 50, kortPauseMin: 10, langPauseMin: 30, runderFoerLangPause: 2 };
    expect(pomodoroFase(3, ind)).toEqual({ indeks: 3, type: "lang-pause", pomodoro: 2, varighed: 30 * MS_PR_MINUT });
    expect(pomodoroFase(1, ind).varighed).toBe(10 * MS_PR_MINUT);
  });

  test("et sæt varer fire pomodoros, tre korte og en lang pause", () => {
    // 4 × 25 + 3 × 5 + 15 = 130 minutter.
    expect(pomodoroSaetVarighed()).toBe(130 * MS_PR_MINUT);
    expect(pomodoroSaetArbejde()).toBe(100 * MS_PR_MINUT);
  });

  test("antal pomodoros på en arbejdsdag", () => {
    expect(pomodorosPaa(25 * MS_PR_MINUT)).toBe(1);
    expect(pomodorosPaa(25 * MS_PR_MINUT - 1)).toBe(0);
    expect(pomodorosPaa(130 * MS_PR_MINUT)).toBe(4);
    // 2 sets (260 min) plus a 25-minute pomodoro within 285.
    expect(pomodorosPaa(285 * MS_PR_MINUT)).toBe(9);
  });

  test("en dansk arbejdsdag på 7,4 timer giver 13 pomodoros med pauser", () => {
    // 3 sets (390 min) + one pomodoro (415) + a break (420); the next ends at 445 > 444.
    expect(NORMAL_ARBEJDSDAG_TIMER * 60).toBeCloseTo(444, 10);
    expect(pomodorosPaa(NORMAL_ARBEJDSDAG_TIMER * MS_PR_TIME)).toBe(13);
  });
});

describe("nedtælling til et tidspunkt i dansk tid", () => {
  test("vintertid er UTC+1 og sommertid UTC+2", () => {
    expect(kbhTidspunkt("2027-01-01", "00:00")).toBe(Date.UTC(2026, 11, 31, 23, 0));
    expect(kbhTidspunkt("2027-06-23", "21:00")).toBe(Date.UTC(2027, 5, 23, 19, 0));
  });

  test("timen der springes over i marts flyttes en time frem", () => {
    // Summer time starts 28 March 2027 at 02:00 → 03:00.
    expect(kbhTidspunkt("2027-03-28", "02:30")).toBe(Date.UTC(2027, 2, 28, 1, 30));
    expect(kbhTidspunkt("2027-03-28", "03:30")).toBe(Date.UTC(2027, 2, 28, 1, 30));
  });

  test("den dobbelte time i oktober læses som den første", () => {
    // Winter time starts 31 October 2027 at 03:00 → 02:00.
    expect(kbhTidspunkt("2027-10-31", "02:30")).toBe(Date.UTC(2027, 9, 31, 0, 30));
    expect(kbhTidspunkt("2027-10-31", "03:30")).toBe(Date.UTC(2027, 9, 31, 2, 30));
  });

  test("umulige datoer og klokkeslæt giver null", () => {
    expect(kbhTidspunkt("2027-02-30", "12:00")).toBeNull();
    expect(kbhTidspunkt("2027-01-01", "24:00")).toBeNull();
    expect(kbhTidspunkt("", "12:00")).toBeNull();
  });

  test("dagens dato læses i dansk tid, ikke serverens", () => {
    // 23:30 UTC on 31 December is already New Year's Day in Copenhagen.
    expect(kbhDato(Date.UTC(2026, 11, 31, 23, 30))).toBe("2027-01-01");
    expect(kbhDato(Date.UTC(2026, 11, 31, 22, 30))).toBe("2026-12-31");
  });

  test("resten deles i døgn, timer, minutter og sekunder", () => {
    const maal = kbhTidspunkt("2027-01-01", "00:00")!;
    const nu = maal - (3 * 24 * MS_PR_TIME + 4 * MS_PR_TIME + 5 * MS_PR_MINUT + 6_000);
    const r = nedtaellingTil(maal, nu);
    expect(r.erPasseret).toBe(false);
    expect([r.dele.doegn, r.dele.timer, r.dele.minutter, r.dele.sekunder]).toEqual([3, 4, 5, 6]);
    expect(r.kalenderdage).toBe(4);
    const efter = nedtaellingTil(maal, maal + 1);
    expect(efter.erPasseret).toBe(true);
    expect(efter.rest).toBe(0);
  });

  test("hurtigvalget nytår peger på næste årsskifte, også på selve nytårsdag", () => {
    const nytaar = NEDTAELLING_MAAL.find((m) => m.id === "nytaar")!;
    expect(nedtaellingMaalTidspunkt(nytaar, T0).dato).toBe("2027-01-01");
    const nytaarsdag = Date.UTC(2027, 0, 1, 10, 0);
    expect(nedtaellingMaalTidspunkt(nytaar, nytaarsdag).dato).toBe("2028-01-01");
  });

  test("juleaften kl. 18 samme dag peger på næste år, når klokken er over 18", () => {
    const jul = NEDTAELLING_MAAL.find((m) => m.id === "juleaften")!;
    expect(nedtaellingMaalTidspunkt(jul, Date.UTC(2026, 11, 24, 10, 0)).dato).toBe("2026-12-24");
    expect(nedtaellingMaalTidspunkt(jul, Date.UTC(2026, 11, 24, 18, 0)).dato).toBe("2027-12-24");
  });
});

describe("tastaturgenveje", () => {
  test("mellemrum på siden starter og stopper", () => {
    expect(genvejFor(" ", { tagName: "BODY" })).toBe("skift");
    expect(genvejFor(" ", { tagName: "DIV" })).toBe("skift");
    expect(genvejFor(" ", null)).toBe("skift");
  });

  test("mellemrum på en knap trykker knappen i stedet", () => {
    expect(genvejFor(" ", { tagName: "BUTTON" })).toBeNull();
    expect(genvejFor(" ", { tagName: "A" })).toBeNull();
  });

  test("i et felt skrives der, og genveje gælder ikke", () => {
    expect(genvejFor(" ", { tagName: "INPUT" })).toBeNull();
    expect(genvejFor("o", { tagName: "INPUT" })).toBeNull();
    expect(genvejFor("n", { tagName: "DIV", isContentEditable: true })).toBeNull();
  });

  test("O er omgang og N nulstil, også fra en knap, men ikke med Ctrl/Cmd", () => {
    expect(genvejFor("o", { tagName: "BUTTON" })).toBe("omgang");
    expect(genvejFor("N", { tagName: "BODY" })).toBe("nulstil");
    expect(genvejFor("n", { tagName: "BODY" }, true)).toBeNull();
  });
});
