import { describe, expect, test } from "vitest";
import {
  beloebTabel,
  datoMinusDage,
  findPar,
  formatBeloeb,
  formatKursDato,
  formatKurs,
  historikStatistik,
  kursDecimaler,
  kursMellem,
  modsatPar,
  omregn,
  parSti,
  parseFrankfurterSerie,
  sparklinePunkter,
  typiskeBeloeb,
  valutaRaekkefoelge,
  VALUTA_PAR,
  VALUTAER,
  VEJLEDENDE_KURSER,
} from "./valuta";
import { parseFrankfurterLatest } from "./valutakurser-server";

// DKK per unit. EUR and SEK chosen so a swapped direction gives a clearly different number.
const kurser = { EUR: 7.5, SEK: 0.6, USD: 6.8, IDR: 0.000371 };

describe("kursMellem og omregn", () => {
  test("fra fremmed valuta til DKK ganger med kursen", () => {
    expect(omregn(100, "SEK", "DKK", kurser)).toBeCloseTo(60, 10);
    expect(omregn(100, "EUR", "DKK", kurser)).toBeCloseTo(750, 10);
  });

  test("fra DKK til fremmed valuta dividerer med kursen", () => {
    expect(omregn(750, "DKK", "EUR", kurser)).toBeCloseTo(100, 10);
    expect(omregn(60, "DKK", "SEK", kurser)).toBeCloseTo(100, 10);
  });

  test("krydskurs går via DKK", () => {
    // 1 EUR = 7,5 DKK = 12,5 SEK
    expect(kursMellem("EUR", "SEK", kurser)).toBeCloseTo(12.5, 10);
    expect(kursMellem("SEK", "EUR", kurser)).toBeCloseTo(0.08, 10);
  });

  test("samme valuta er 1, ukendt valuta er null", () => {
    expect(kursMellem("EUR", "EUR", kurser)).toBe(1);
    expect(kursMellem("XYZ", "DKK", kurser)).toBeNull();
    expect(omregn(Number.NaN, "EUR", "DKK", kurser)).toBeNull();
  });
});

describe("valutaRaekkefoelge", () => {
  test("mest brugte først i fast rækkefølge, resten alfabetisk på dansk", () => {
    const { mestBrugte, oevrige } = valutaRaekkefoelge(VEJLEDENDE_KURSER.kurser);
    expect(mestBrugte.map((v) => v.kode)).toEqual(["DKK", "EUR", "USD", "GBP", "SEK", "NOK", "CHF", "PLN"]);
    const navne = oevrige.map((v) => v.navn);
    expect(navne).toEqual([...navne].sort((a, b) => a.localeCompare(b, "da")));
    expect(oevrige.some((v) => v.kode === "EUR")).toBe(false);
  });

  test("valutaer uden kurs vises ikke", () => {
    const { mestBrugte, oevrige } = valutaRaekkefoelge({ EUR: 7.46 });
    expect(mestBrugte.map((v) => v.kode)).toEqual(["DKK", "EUR"]);
    expect(oevrige).toEqual([]);
  });

  test("de vejledende kurser dækker alle valutaer i listen", () => {
    for (const v of VALUTAER) {
      if (v.kode !== "DKK") expect(VEJLEDENDE_KURSER.kurser[v.kode], v.kode).toBeGreaterThan(0);
    }
  });
});

describe("formatering", () => {
  test("cirka fire betydende cifre i kursen", () => {
    expect(kursDecimaler(7.4737)).toBe(4);
    expect(formatKurs(7.4737)).toBe("7,4737");
    expect(formatKurs(0.6668)).toBe("0,6668");
    expect(formatKurs(13.3801)).toBe("13,38");
    expect(formatKurs(0.000371)).toBe("0,000371");
    expect(formatKurs(1462.65)).toBe("1.462,65");
  });

  test("beløb med to decimaler og tusindtalspunktum", () => {
    expect(formatBeloeb(1234.5)).toBe("1.234,50");
    expect(formatBeloeb(0.0371)).toBe("0,0371");
  });

  test("kursdato på dansk uden at læse uret", () => {
    expect(formatKursDato("2026-11-27")).toBe("27. november 2026");
    expect(formatKursDato("ikke-en-dato")).toBe("ikke-en-dato");
  });
});

describe("par-sider", () => {
  test("de otte par fra SEO-auditten", () => {
    expect(VALUTA_PAR.map((p) => p.slug)).toEqual([
      "sek-til-dkk", "dkk-til-eur", "usd-til-dkk", "nok-til-dkk",
      "dkk-til-nok", "eur-til-dkk", "gbp-til-dkk", "dkk-til-usd",
    ]);
    for (const p of VALUTA_PAR) {
      expect(p.slug).toBe(`${p.fra.toLowerCase()}-til-${p.til.toLowerCase()}`);
    }
  });

  test("findPar, parSti og modsat retning", () => {
    expect(findPar("sek-til-dkk")).toEqual({ slug: "sek-til-dkk", fra: "SEK", til: "DKK" });
    expect(findPar("sek-til-eur")).toBeUndefined();
    expect(parSti("EUR", "DKK")).toBe("/valuta/eur-til-dkk");
    expect(parSti("CHF", "DKK")).toBeNull();
    expect(modsatPar(findPar("usd-til-dkk")!)?.slug).toBe("dkk-til-usd");
    expect(modsatPar(findPar("gbp-til-dkk")!)).toBeUndefined();
  });

  test("typiske beløb følger valutaens værdi", () => {
    expect(typiskeBeloeb("EUR", kurser)[0]).toBe(1);
    expect(typiskeBeloeb("EUR", kurser)).toContain(5);
    expect(typiskeBeloeb("SEK", kurser)).toContain(10000);
    expect(typiskeBeloeb("IDR", kurser)).toContain(1000000);
  });

  test("beløbstabel regner i den rigtige retning", () => {
    const rows = beloebTabel("SEK", "DKK", kurser);
    expect(rows.find((r) => r.fra === 100)?.til).toBeCloseTo(60, 10);
    const omvendt = beloebTabel("DKK", "SEK", kurser);
    expect(omvendt.find((r) => r.fra === 100)?.til).toBeCloseTo(166.6667, 3);
    expect(beloebTabel("XYZ", "DKK", kurser)).toEqual([]);
  });
});

describe("kurshistorik", () => {
  test("datoMinusDage er ren datoregning, også hen over måneder og skudår", () => {
    expect(datoMinusDage("2026-11-27", 30)).toBe("2026-10-28");
    expect(datoMinusDage("2028-03-01", 1)).toBe("2028-02-29");
    expect(datoMinusDage("2026-01-15", 30)).toBe("2025-12-16");
    expect(datoMinusDage("27-11-2026", 30)).toBeNull();
  });

  test("frankfurter-serie med base EUR bliver til 'til pr. fra'", () => {
    const json = {
      base: "EUR",
      rates: {
        "2026-11-03": { DKK: 7.46, SEK: 11.0 },
        "2026-11-02": { DKK: 7.47, SEK: 11.5 },
        "2026-11-04": { DKK: 7.46 }, // SEK missing: skipped
      },
    };
    const serie = parseFrankfurterSerie(json, "SEK", "DKK")!;
    expect(serie.map((p) => p.dato)).toEqual(["2026-11-02", "2026-11-03"]);
    expect(serie[0].kurs).toBeCloseTo(7.47 / 11.5, 10);
    expect(serie[1].kurs).toBeCloseTo(7.46 / 11.0, 10);

    const eur = parseFrankfurterSerie(json, "DKK", "EUR")!;
    expect(eur[0].kurs).toBeCloseTo(1 / 7.47, 10);
  });

  test("ugyldige svar giver null, ikke en tom graf", () => {
    expect(parseFrankfurterSerie(null, "SEK", "DKK")).toBeNull();
    expect(parseFrankfurterSerie({ base: "DKK", rates: {} }, "SEK", "DKK")).toBeNull();
    expect(parseFrankfurterSerie({ base: "EUR", rates: { "2026-11-02": { DKK: 7.4, SEK: 11 } } }, "SEK", "DKK")).toBeNull();
  });

  test("statistik: laveste, højeste og ændring fra første til sidste dag", () => {
    const s = historikStatistik([
      { dato: "2026-11-01", kurs: 0.64 },
      { dato: "2026-11-02", kurs: 0.62 },
      { dato: "2026-11-03", kurs: 0.68 },
      { dato: "2026-11-04", kurs: 0.672 },
    ])!;
    expect(s.laveste.dato).toBe("2026-11-02");
    expect(s.hoejeste.dato).toBe("2026-11-03");
    expect(s.aendringPct).toBeCloseTo(5, 10);
    expect(historikStatistik([{ dato: "2026-11-01", kurs: 1 }])).toBeNull();
  });

  test("sparkline: første punkt til venstre, højeste kurs øverst", () => {
    const pts = sparklinePunkter(
      [
        { dato: "a", kurs: 1 },
        { dato: "b", kurs: 3 },
        { dato: "c", kurs: 2 },
      ],
      100,
      40,
    );
    expect(pts).toBe("0.0,40.0 50.0,0.0 100.0,20.0");
    expect(sparklinePunkter([{ dato: "a", kurs: 1 }], 100, 40)).toBe("");
  });
});

describe("parseFrankfurterLatest", () => {
  test("omregner base EUR til DKK pr. enhed", () => {
    const r = parseFrankfurterLatest({ base: "EUR", date: "2026-11-27", rates: { DKK: 7.4737, SEK: 11.208, USD: 1.0957 } })!;
    expect(r.kilde).toBe("ecb");
    expect(r.dato).toBe("2026-11-27");
    expect(r.kurser.EUR).toBeCloseTo(7.4737, 10);
    expect(r.kurser.SEK).toBeCloseTo(7.4737 / 11.208, 10);
    expect(r.kurser.USD).toBeCloseTo(6.8209, 3);
    expect(r.kurser.DKK).toBeUndefined();
  });

  test("afviser svar uden DKK eller dato", () => {
    expect(parseFrankfurterLatest({ base: "EUR", date: "2026-11-27", rates: { SEK: 11 } })).toBeNull();
    expect(parseFrankfurterLatest({ base: "EUR", rates: { DKK: 7.4 } })).toBeNull();
    expect(parseFrankfurterLatest("x")).toBeNull();
  });
});
