import { afterEach, describe, expect, it, vi } from "vitest";
import pricelist from "./__fixtures__/datahub-pricelist-2026-09.json";
import twoDays from "./__fixtures__/dayahead-2026-09-24.json";
import today from "./__fixtures__/dayahead-2026-11-29.json";
import { forDato } from "./elpris-i-dag";
import {
  afgiftsGrundlag,
  dayAheadUrl,
  type ElprisIDagData,
  grundlagFor,
  hentElprisIDag,
  medSidsteGode,
} from "./elpris-i-dag-hent";
import { ELPRIS_SATSER, nettarifCTimer } from "./elpris-satser";

/** The 2026-09-24 fixture has no TimeUTC; add it so it looks like today's API. */
function medTimeUtc(json: { records: Array<Record<string, unknown>> }) {
  return {
    records: json.records.map((r) => {
      const dk = r.TimeDK as string;
      // September is CEST (UTC+2).
      const utc = new Date(Date.parse(`${dk}+02:00`)).toISOString().slice(0, 19);
      return { ...r, TimeUTC: utc };
    }),
  };
}

function fakeFetch(map: { spot: unknown | Error; pricelist: unknown | Error }) {
  return vi.fn(async (url: string) => {
    const v = url.includes("DayAheadPrices") ? map.spot : map.pricelist;
    if (v instanceof Error) throw v;
    return v;
  });
}

afterEach(() => vi.restoreAllMocks());

describe("dayAheadUrl", () => {
  it("asks for both areas, today and tomorrow, with TimeUTC", () => {
    const u = new URL(dayAheadUrl("2026-11-29"));
    expect(u.pathname).toBe("/dataset/DayAheadPrices");
    expect(u.searchParams.get("start")).toBe("2026-11-29");
    expect(u.searchParams.get("end")).toBe("2026-12-01");
    expect(u.searchParams.get("columns")).toContain("TimeUTC");
    expect(JSON.parse(u.searchParams.get("filter")!)).toEqual({ PriceArea: ["DK1", "DK2"] });
  });
});

describe("afgiftsGrundlag", () => {
  it("uses the live C tariff and Energinet rows valid on the date", () => {
    const g = afgiftsGrundlag(pricelist, "DK2", "2026-11-29");
    expect(g.tarifKilde).toBe("live");
    expect(g.netselskab).toBe("Radius");
    expect(g.nettarif[0]).toBe(0.106175);
    expect(g.nettarif[18]).toBe(0.955573);
    expect(g.transmission).toBe(0.043);
    expect(g.system).toBe(0.072);
  });

  it("picks the summer tariff in summer", () => {
    expect(afgiftsGrundlag(pricelist, "DK1", "2026-06-15").nettarif[18]).toBe(0.342632);
  });

  it("always takes elafgift and VAT from the rate file", () => {
    const g = afgiftsGrundlag(pricelist, "DK1", "2026-11-29");
    expect(g.elafgift).toBe(ELPRIS_SATSER.elafgift[0].krPrKwh);
    expect(g.moms).toBe(ELPRIS_SATSER.moms);
  });

  it("uses the summer fallback tariff in summer when the pricelist fails", () => {
    const g = afgiftsGrundlag(null, "DK2", "2027-06-15");
    expect(g.tarifKilde).toBe("standard");
    expect(g.nettarif[17]).toBe(0.452139);
    expect(g.nettarif[7]).toBe(0.1739);
  });

  it("falls back to the rate file when the pricelist is missing or has no row", () => {
    const g = afgiftsGrundlag(null, "DK1", "2027-01-05");
    expect(g.tarifKilde).toBe("standard");
    expect(g.netselskab).toBe("N1");
    expect(g.nettarif).toEqual(nettarifCTimer("DK1", "2027-01-05"));
    expect(g.nettarif[18]).toBe(0.884941);
    expect(g.transmission).toBe(0.056);
    expect(g.system).toBe(0.049);
  });
});

describe("hentElprisIDag", () => {
  it("parses today and tomorrow for both areas with their own rates", async () => {
    const f = fakeFetch({ spot: medTimeUtc(twoDays as never), pricelist });
    const d = await hentElprisIDag("2026-09-24", f, "2026-09-24T12:00:00Z");
    expect(d.idag).toBe("2026-09-24");
    expect(d.hentet).toBe("2026-09-24T12:00:00Z");
    for (const area of ["DK1", "DK2"] as const) {
      const o = d.omraader[area];
      expect(forDato(o.intervaller, "2026-09-24")).toHaveLength(96);
      expect(forDato(o.intervaller, "2026-09-25")).toHaveLength(96);
      expect(Object.keys(o.grundlag).sort()).toEqual(["2026-09-24", "2026-09-25"]);
    }
  });

  it("has no tomorrow before the prices are published", async () => {
    const d = await hentElprisIDag("2026-11-29", fakeFetch({ spot: today, pricelist }), "x");
    expect(Object.keys(d.omraader.DK1.grundlag)).toEqual(["2026-11-29"]);
    expect(forDato(d.omraader.DK1.intervaller, "2026-11-30")).toHaveLength(0);
  });

  it("uses standard tariffs if only the pricelist fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const d = await hentElprisIDag("2026-11-29", fakeFetch({ spot: today, pricelist: new Error("timeout") }), "x");
    expect(d.omraader.DK1.grundlag["2026-11-29"].tarifKilde).toBe("standard");
  });

  it("throws if the spot prices fail or today's prices are missing", async () => {
    await expect(hentElprisIDag("2026-11-29", fakeFetch({ spot: new Error("429"), pricelist }), "x")).rejects.toThrow();
    await expect(hentElprisIDag("2026-12-24", fakeFetch({ spot: today, pricelist }), "x")).rejects.toThrow(/No day-ahead/);
  });
});

describe("medSidsteGode", () => {
  const data = (hentet: string): ElprisIDagData => ({ hentet, idag: "2026-11-29", omraader: {} as never });

  it("returns the last good fetch when the source fails, and null before any success", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const svar: Array<ElprisIDagData | Error> = [new Error("down"), data("10:00"), new Error("down"), data("10:30")];
    const hent = medSidsteGode(async () => {
      const v = svar.shift()!;
      if (v instanceof Error) throw v;
      return v;
    });
    expect(await hent("2026-11-29")).toEqual({ data: null, fraFallback: true });
    expect(await hent("2026-11-29")).toEqual({ data: data("10:00"), fraFallback: false });
    expect(await hent("2026-11-29")).toEqual({ data: data("10:00"), fraFallback: true });
    expect(await hent("2026-11-29")).toEqual({ data: data("10:30"), fraFallback: false });
  });

  it("falls back to today's rates for a date without its own", () => {
    const o = { intervaller: [], grundlag: { "2026-11-29": afgiftsGrundlag(null, "DK1", "2026-11-29") } };
    expect(grundlagFor(o, "2026-11-30").dato).toBe("2026-11-29");
  });
});
