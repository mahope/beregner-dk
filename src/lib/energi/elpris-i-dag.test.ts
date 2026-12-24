import { describe, expect, it } from "vitest";
import fallDay from "./__fixtures__/dayahead-2026-10-25-25-timer.json";
import springDay from "./__fixtures__/dayahead-2026-03-29-23-timer.json";
import today from "./__fixtures__/dayahead-2026-11-29.json";
import {
  type AfgiftsGrundlag,
  aktuelt,
  beregnPris,
  billigsteVindue,
  cacheSpand,
  dagOrd,
  dagsOversigt,
  forDato,
  type Interval,
  krKwh,
  morgendagStatus,
  oploesningMinutter,
  parseDayAheadIntervaller,
  type PrisInterval,
  prisAlle,
  prisNiveau,
  tilTimer,
  vindueTekst,
} from "./elpris-i-dag";
import { datoTekst, ELPRIS_SATSER, elafgiftFor, energinetFor, nettarifCFor, nettarifCTimer, oereTekst, procentTekst, satsFor } from "./elpris-satser";

const grundlag: AfgiftsGrundlag = {
  dato: "2026-11-29",
  elafgift: 0.008,
  transmission: 0.043,
  system: 0.072,
  nettarif: [...Array(17).fill(0.2), 0.8, 0.8, 0.8, 0.8, 0.2, 0.2, 0.2],
  netselskab: "Test",
  tarifKilde: "standard",
  moms: 0.25,
};

describe("parseDayAheadIntervaller", () => {
  it("reads quarter-hours for one area from the recorded response", () => {
    const iv = parseDayAheadIntervaller(today, "DK1");
    expect(iv).toHaveLength(96);
    expect(oploesningMinutter(iv)).toBe(15);
    expect(iv[0]).toMatchObject({
      startUtc: "2026-11-28T23:00:00Z",
      slutUtc: "2026-11-28T23:15:00Z",
      dato: "2026-11-29",
      time: 0,
      minut: 0,
    });
    // DK2 is parsed separately and has other prices.
    const dk2 = parseDayAheadIntervaller(today, "DK2");
    expect(dk2).toHaveLength(96);
    expect(dk2[0].spot).not.toBe(iv[0].spot);
  });

  it("converts DKK/MWh to kr/kWh", () => {
    const iv = parseDayAheadIntervaller(
      { records: [{ TimeUTC: "2026-11-29T12:00:00", TimeDK: "2026-11-29T13:00:00", PriceArea: "DK1", DayAheadPriceDKK: 1234.5 }] },
      "DK1",
    );
    expect(iv[0].spot).toBeCloseTo(1.2345, 10);
  });

  it("keeps all 100 quarters on the 25-hour autumn day, even though TimeDK repeats 02:00", () => {
    const iv = parseDayAheadIntervaller(fallDay, "DK1");
    expect(iv).toHaveLength(100);
    expect(iv.filter((x) => x.time === 2)).toHaveLength(8);
  });

  it("has 92 quarters on the 23-hour spring day and no 02:00", () => {
    const iv = parseDayAheadIntervaller(springDay, "DK1");
    expect(iv).toHaveLength(92);
    expect(iv.some((x) => x.time === 2)).toBe(false);
  });

  it("skips bad rows, de-duplicates and throws on a body without records", () => {
    const iv = parseDayAheadIntervaller(
      {
        records: [
          { TimeUTC: "2026-11-29T12:00:00", PriceArea: "DK1", DayAheadPriceDKK: 100 },
          { TimeUTC: "2026-11-29T12:00:00", PriceArea: "DK1", DayAheadPriceDKK: 999 },
          { TimeUTC: "2026-11-29T12:15:00", PriceArea: "DK1", DayAheadPriceDKK: null },
          { TimeUTC: "ikke en dato", PriceArea: "DK1", DayAheadPriceDKK: 5 },
          { TimeUTC: "2026-11-29T12:30:00", PriceArea: "DE", DayAheadPriceDKK: 5 },
        ],
      },
      "DK1",
    );
    expect(iv).toHaveLength(1);
    expect(iv[0].spot).toBe(0.1);
    // Without TimeDK the Danish label is derived from the instant.
    expect(iv[0]).toMatchObject({ dato: "2026-11-29", time: 13, minut: 0 });
    expect(() => parseDayAheadIntervaller({ statusCode: 429 }, "DK1")).toThrow();
    expect(() => parseDayAheadIntervaller(null, "DK1")).toThrow();
  });

  it("detects hourly data instead of assuming quarters", () => {
    const iv = parseDayAheadIntervaller(
      {
        records: [
          { TimeUTC: "2026-11-29T12:00:00Z", PriceArea: "DK1", DayAheadPriceDKK: 100 },
          { TimeUTC: "2026-11-29T13:00:00Z", PriceArea: "DK1", DayAheadPriceDKK: 200 },
        ],
      },
      "DK1",
    );
    expect(oploesningMinutter(iv)).toBe(60);
    expect(iv[0].slutUtc).toBe("2026-11-29T13:00:00Z");
  });
});

describe("tilTimer", () => {
  it("averages four quarters into an hour", () => {
    const timer = tilTimer(parseDayAheadIntervaller(today, "DK1"));
    expect(timer).toHaveLength(24);
    // Mean of the four quarters 00:00-00:45 in the fixture.
    expect(timer[0].spot).toBeCloseTo(1.16331876425, 9);
    expect(timer[0]).toMatchObject({ time: 0, startUtc: "2026-11-28T23:00:00Z", slutUtc: "2026-11-29T00:00:00Z" });
  });

  it("gives 25 hours with two separate 02:00 hours on the autumn day", () => {
    const timer = tilTimer(parseDayAheadIntervaller(fallDay, "DK1"));
    expect(timer).toHaveLength(25);
    const to = timer.filter((t) => t.time === 2);
    expect(to).toHaveLength(2);
    expect(to[0].spot).toBeCloseTo(0.000766167, 9);
    expect(to[1].spot).toBeCloseTo(0.000018687, 9);
  });

  it("gives 23 hours on the spring day, jumping from 01 to 03", () => {
    const timer = tilTimer(parseDayAheadIntervaller(springDay, "DK1"));
    expect(timer).toHaveLength(23);
    expect(timer.map((t) => t.time).slice(0, 4)).toEqual([0, 1, 3, 4]);
    expect(timer[2].spot).toBeCloseTo(0.75591500375, 9);
  });
});

describe("beregnPris", () => {
  it("adds net tariff, Energinet, elafgift and 25 % VAT", () => {
    const p = beregnPris(1, 18, grundlag, { medAfgifter: true, medNettarif: true });
    // (1 + 0,8 + 0,115 + 0,008) × 1,25 = 2,40375
    expect(p.nettarif).toBe(0.8);
    expect(p.energinet).toBeCloseTo(0.115, 10);
    expect(p.moms).toBeCloseTo(0.48075, 10);
    expect(p.total).toBeCloseTo(2.40375, 10);
  });

  it("uses the tariff of the hour (peak 17-21 costs more)", () => {
    const nat = beregnPris(1, 3, grundlag, { medAfgifter: true, medNettarif: true });
    expect(nat.total).toBeCloseTo((1 + 0.2 + 0.115 + 0.008) * 1.25, 10);
  });

  it("leaves out the net tariff when it is switched off", () => {
    const p = beregnPris(1, 18, grundlag, { medAfgifter: true, medNettarif: false });
    expect(p.nettarif).toBe(0);
    expect(p.total).toBeCloseTo((1 + 0.115 + 0.008) * 1.25, 10);
  });

  it("returns the bare spot price excl. VAT without taxes", () => {
    const p = beregnPris(0.9, 18, grundlag, { medAfgifter: false, medNettarif: true });
    expect(p).toEqual({ spot: 0.9, nettarif: 0, energinet: 0, elafgift: 0, moms: 0, total: 0.9 });
  });

  it("handles negative spot prices", () => {
    const p = beregnPris(-0.5, 12, grundlag, { medAfgifter: true, medNettarif: false });
    expect(p.total).toBeCloseTo((-0.5 + 0.115 + 0.008) * 1.25, 10);
  });

  it("prices each interval with its own date's rates", () => {
    const iv: Interval[] = [
      { dato: "2026-12-31", time: 23, minut: 0, startUtc: "2026-12-31T22:00:00Z", slutUtc: "2026-12-31T23:00:00Z", spot: 1 },
      { dato: "2027-01-01", time: 0, minut: 0, startUtc: "2026-12-31T23:00:00Z", slutUtc: "2027-01-01T00:00:00Z", spot: 1 },
    ];
    const g = (dato: string): AfgiftsGrundlag => ({ ...grundlag, dato, ...energinetFor(dato), elafgift: elafgiftFor(dato) });
    const [a, b] = prisAlle(iv, g, { medAfgifter: true, medNettarif: false });
    expect(a.pris.energinet).toBeCloseTo(0.043 + 0.072, 10);
    expect(b.pris.energinet).toBeCloseTo(0.056 + 0.049, 10);
  });
});

describe("rate file", () => {
  it("formats rates for prose", () => {
    expect(procentTekst(0.25)).toBe("25 %");
    expect(oereTekst(0.008)).toBe("0,8");
    expect(oereTekst(0.72)).toBe("72");
    expect(datoTekst("2025-10-01")).toBe("1. oktober 2025");
  });

  it("has elafgift 0,8 øre for 2026 and 2027", () => {
    expect(elafgiftFor("2026-06-01")).toBe(0.008);
    expect(elafgiftFor("2027-12-31")).toBe(0.008);
  });

  it("falls back to the latest earlier period when a new one is not published yet", () => {
    expect(satsFor(ELPRIS_SATSER.energinet, "2028-02-01")).toMatchObject({ fra: "2027-01-01" });
    expect(satsFor(ELPRIS_SATSER.energinet, "2026-12-31")).toMatchObject({ transmission: 0.043 });
  });

  it("builds a time-of-use C tariff with peak 17-21 and low 00-06", () => {
    const t = nettarifCTimer("DK2", "2026-11-29");
    expect(t).toHaveLength(24);
    expect(t[0]).toBe(0.106175);
    expect(t[6]).toBe(0.318524);
    expect(t[17]).toBe(0.955573);
    expect(t[20]).toBe(0.955573);
    expect(t[21]).toBe(0.318524);
  });

  it("picks the summer or winter C tariff by date", () => {
    expect(nettarifCFor("DK2", "2026-06-15")).toMatchObject({ saeson: "sommer", spids: 0.414082 });
    expect(nettarifCFor("DK2", "2026-12-01")).toMatchObject({ saeson: "vinter", spids: 0.955573 });
    expect(nettarifCFor("DK1", "2027-10-15")).toMatchObject({ saeson: "sommer", spids: 0.383474 });
  });

  it("falls back to the latest period of the same season after the last published one", () => {
    // Radius has nothing published after 2027-10-01: winter dates must not get the summer tariff.
    expect(nettarifCFor("DK2", "2027-12-01")).toMatchObject({ saeson: "vinter", fra: "2027-01-01" });
    expect(nettarifCFor("DK2", "2028-06-01")).toMatchObject({ saeson: "sommer", fra: "2027-04-01" });
    // Before the first published DK2 period: the earliest winter one.
    expect(nettarifCFor("DK2", "2026-02-01")).toMatchObject({ saeson: "vinter", fra: "2026-10-01" });
  });
});

/** Hourly test series: one interval per hour from `startUtc`, prices in order. */
function serie(startUtc: string, priser: number[], minutter = 60): PrisInterval[] {
  return priser.map((p, i) => {
    const s = new Date(Date.parse(startUtc) + i * minutter * 60_000).toISOString().replace(".000Z", "Z");
    const e = new Date(Date.parse(s) + minutter * 60_000).toISOString().replace(".000Z", "Z");
    const dk = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Copenhagen",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(s));
    const get = (t: string) => dk.find((x) => x.type === t)!.value;
    const pris = { spot: p, nettarif: 0, energinet: 0, elafgift: 0, moms: 0, total: p };
    return {
      dato: `${get("year")}-${get("month")}-${get("day")}`,
      time: Number(get("hour")),
      minut: Number(get("minute")),
      startUtc: s,
      slutUtc: e,
      spot: p,
      pris,
    };
  });
}

describe("billigsteVindue", () => {
  it("finds the cheapest contiguous block, not the cheapest separate hours", () => {
    // Cheapest single hours are 1 and 6, but the cheapest 2-hour block is 3-4.
    const s = serie("2026-11-29T23:00:00Z", [5, 1, 9, 2, 2, 9, 1]);
    const v = billigsteVindue(s, 120, "2026-11-29T23:00:00Z")!;
    expect(v.gennemsnit).toBe(2);
    expect(v.start).toMatchObject({ time: 3 });
    expect(v.slut).toMatchObject({ time: 5 });
  });

  it("crosses midnight into tomorrow", () => {
    // From 22:00 DK on 29/11: 22, 23 expensive, 00-02 cheap.
    const s = serie("2026-11-29T21:00:00Z", [5, 4, 1, 1, 1, 8]);
    const v = billigsteVindue(s, 180, "2026-11-29T21:00:00Z")!;
    expect(v.start).toEqual({ dato: "2026-11-30", time: 0, minut: 0 });
    expect(v.slut).toEqual({ dato: "2026-11-30", time: 3, minut: 0 });
    expect(v.gennemsnit).toBe(1);
  });

  it("ignores intervals that have ended and may start in the running one", () => {
    const s = serie("2026-11-29T10:00:00Z", [0, 3, 2, 4]);
    // 11:30 DK: hour 11 (price 0) is over; 12:00-13:00 DK runs now.
    const v = billigsteVindue(s, 60, "2026-11-29T11:30:00Z")!;
    expect(v.gennemsnit).toBe(2);
    const nu = billigsteVindue(serie("2026-11-29T10:00:00Z", [9, 1, 5]), 60, "2026-11-29T11:30:00Z")!;
    expect(nu.starterNu).toBe(true);
    expect(nu.gennemsnit).toBe(1);
  });

  it("does not bridge a gap in the data", () => {
    const a = serie("2026-11-29T10:00:00Z", [1]);
    const b = serie("2026-11-29T12:00:00Z", [1, 7]);
    const v = billigsteVindue([...a, ...b], 120, "2026-11-29T00:00:00Z")!;
    expect(v.gennemsnit).toBe(4);
    expect(v.startUtc).toBe("2026-11-29T12:00:00Z");
  });

  it("returns null when there is not enough data left", () => {
    expect(billigsteVindue(serie("2026-11-29T10:00:00Z", [1, 2]), 180, "2026-11-29T10:00:00Z")).toBeNull();
    expect(billigsteVindue(serie("2026-11-29T10:00:00Z", [1, 2]), 0, "2026-11-29T10:00:00Z")).toBeNull();
  });

  it("works on quarter-hours and picks the earliest of equal windows", () => {
    const s = serie("2026-11-29T10:00:00Z", [3, 1, 1, 1, 1, 3, 1, 1, 1, 1], 15);
    const v = billigsteVindue(s, 60, "2026-11-29T10:00:00Z")!;
    expect(v.startUtc).toBe("2026-11-29T10:15:00Z");
    expect(v.start).toMatchObject({ time: 11, minut: 15 });
    expect(v.slut).toMatchObject({ time: 12, minut: 15 });
  });

  it("treats the repeated 02:00 on the 25-hour day as two real hours", () => {
    const timer = tilTimer(parseDayAheadIntervaller(fallDay, "DK1"));
    const s = prisAlle(timer, () => grundlag, { medAfgifter: false, medNettarif: false });
    const v = billigsteVindue(s, 180, "2026-10-24T22:00:00Z")!;
    // Three real hours: the second 02:00 (UTC 01), 03:00 and 04:00. A
    // TimeDK-keyed version would merge the two 02:00 hours and differ.
    const spots = s.map((x) => x.pris.total);
    let best = Infinity;
    let at = -1;
    for (let i = 0; i + 3 <= spots.length; i++) {
      const avg = (spots[i] + spots[i + 1] + spots[i + 2]) / 3;
      if (avg < best - 1e-12) {
        best = avg;
        at = i;
      }
    }
    expect(v.gennemsnit).toBeCloseTo(best, 12);
    expect(v.startUtc).toBe(s[at].startUtc);
    // 3 hours later in real time, not 3 hours on the clock.
    expect(Date.parse(v.slutUtc) - Date.parse(v.startUtc)).toBe(3 * 3600_000);
  });

  it("spans the missing 02:00 on the 23-hour day in real time", () => {
    const s = serie("2026-03-29T00:00:00Z", [1, 1, 1]); // 01:00, 03:00, 04:00 DK
    const v = billigsteVindue(s, 180, "2026-03-29T00:00:00Z")!;
    expect(v.start).toMatchObject({ time: 1 });
    expect(v.slut).toMatchObject({ time: 5 });
  });

  it("finds the cheapest hour in the recorded day from quarter-hours", () => {
    const iv = parseDayAheadIntervaller(today, "DK1");
    const s = prisAlle(iv, () => grundlag, { medAfgifter: false, medNettarif: false });
    const v = billigsteVindue(s, 60, "2026-11-28T23:00:00Z")!;
    expect(v.start).toMatchObject({ time: 6, minut: 0 });
    expect(v.gennemsnit).toBeCloseTo(0.9463012115, 9);
  });
});

describe("aktuelt, niveau and summary", () => {
  const s = serie("2026-11-29T10:00:00Z", [3, 1, 2]);

  it("finds the interval running now", () => {
    expect(aktuelt(s, "2026-11-29T11:59:59Z")?.time).toBe(12);
    expect(aktuelt(s, "2026-11-29T13:00:00Z")).toBeNull();
  });

  it("splits a day into thirds", () => {
    const dag = [1, 2, 3, 4, 5, 6];
    expect(prisNiveau(1, dag)).toBe("billig");
    expect(prisNiveau(3.5, dag)).toBe("middel");
    expect(prisNiveau(6, dag)).toBe("dyr");
    expect(prisNiveau(2, [2, 2, 2])).toBe("middel");
  });

  it("summarises min, max and the time-weighted average", () => {
    const o = dagsOversigt(s)!;
    expect(o.min.time).toBe(12);
    expect(o.max.time).toBe(11);
    expect(o.gennemsnit).toBe(2);
    expect(dagsOversigt([])).toBeNull();
  });

  it("filters by Danish date", () => {
    expect(forDato(serie("2026-11-29T22:00:00Z", [1, 1, 1]), "2026-11-30")).toHaveLength(2);
  });
});

describe("tomorrow and cache", () => {
  it("says tomorrow's prices come around 13 before 13 and are late after", () => {
    expect(morgendagStatus(false, { hour: 9 })).toBe("venter");
    expect(morgendagStatus(false, { hour: 12 })).toBe("venter");
    expect(morgendagStatus(false, { hour: 13 })).toBe("forsinket");
    expect(morgendagStatus(true, { hour: 13 })).toBe("klar");
  });

  it("uses 5-minute cache buckets only around publication", () => {
    expect(cacheSpand({ date: "2026-11-29", hour: 9, minute: 0 })).toBe("2026-11-29-formiddag");
    expect(cacheSpand({ date: "2026-11-29", hour: 12, minute: 44 })).toBe("2026-11-29-formiddag");
    expect(cacheSpand({ date: "2026-11-29", hour: 12, minute: 45 })).toBe("2026-11-29-1245");
    expect(cacheSpand({ date: "2026-11-29", hour: 13, minute: 7 })).toBe("2026-11-29-1305");
    expect(cacheSpand({ date: "2026-11-29", hour: 14, minute: 59 })).toBe("2026-11-29-1455");
    expect(cacheSpand({ date: "2026-11-29", hour: 15, minute: 0 })).toBe("2026-11-29-eftermiddag");
  });
});

describe("text", () => {
  it("formats Danish numbers and days", () => {
    expect(krKwh(1.5)).toBe("1,50");
    expect(dagOrd("2026-11-29", "2026-11-29")).toBe("i dag");
    expect(dagOrd("2026-11-30", "2026-11-29")).toBe("i morgen");
    expect(dagOrd("2026-11-28", "2026-11-29")).toBe("i går");
    expect(dagOrd("2026-12-05", "2026-11-29")).toBe("5. december");
  });

  it("describes windows from now, the same day and over midnight", () => {
    const base = { startUtc: "", slutUtc: "", gennemsnit: 1 };
    expect(
      vindueTekst({ ...base, start: { dato: "2026-11-30", time: 2, minut: 0 }, slut: { dato: "2026-11-30", time: 5, minut: 0 }, starterNu: false }, "2026-11-29"),
    ).toBe("i morgen kl. 02:00-05:00");
    expect(
      vindueTekst({ ...base, start: { dato: "2026-11-29", time: 23, minut: 0 }, slut: { dato: "2026-11-30", time: 1, minut: 0 }, starterNu: false }, "2026-11-29"),
    ).toBe("i dag kl. 23:00 til i morgen kl. 01:00");
    expect(
      vindueTekst({ ...base, start: { dato: "2026-11-29", time: 22, minut: 0 }, slut: { dato: "2026-11-30", time: 0, minut: 0 }, starterNu: false }, "2026-11-29"),
    ).toBe("i dag kl. 22:00-00:00");
    expect(
      vindueTekst({ ...base, start: { dato: "2026-11-29", time: 14, minut: 0 }, slut: { dato: "2026-11-29", time: 15, minut: 0 }, starterNu: true }, "2026-11-29"),
    ).toBe("fra nu til kl. 15:00");
    expect(
      vindueTekst({ ...base, start: { dato: "2026-11-29", time: 22, minut: 0 }, slut: { dato: "2026-11-30", time: 0, minut: 0 }, starterNu: true }, "2026-11-29"),
    ).toBe("fra nu til kl. 00:00");
    expect(
      vindueTekst({ ...base, start: { dato: "2026-11-29", time: 23, minut: 0 }, slut: { dato: "2026-11-30", time: 1, minut: 0 }, starterNu: true }, "2026-11-29"),
    ).toBe("fra nu til i morgen kl. 01:00");
  });
});
