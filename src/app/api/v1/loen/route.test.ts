import { afterAll, describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";
import { beregnSkat } from "@/lib/skattefordeling";

// The amounts below are the 2026 rates; aarsskifte.test.tsx covers the switch to 2027.
vi.hoisted(() => vi.stubEnv("SATS_DATO", "2026-12-31"));
afterAll(() => {
  vi.unstubAllEnvs();
});

const hent = async (query: string) => {
  const res = await GET(new NextRequest(`https://minberegner.dk/api/v1/loen?${query}`));
  return { status: res.status, body: await res.json() };
};

describe("/api/v1/loen", () => {
  it("beholder den offentlige svarform", async () => {
    const { status, body } = await hent("brutto=500000");
    expect(status).toBe(200);
    expect(Object.keys(body)).toEqual([
      "input",
      "am_bidrag",
      "loen_efter_am",
      "beskaeftigelsesfradrag",
      "skattepligtig_indkomst",
      "skat",
      "netto_aarlig",
      "netto_maanedlig",
      "effektiv_skatteprocent",
      "satser_aar",
    ]);
    expect(Object.keys(body.input)).toEqual(["brutto_aarlig", "kommuneskat_pct", "kirkeskat"]);
    expect(Object.keys(body.skat)).toEqual([
      "bundskat",
      "kommuneskat",
      "kirkeskat",
      "mellemskat",
      "topskat",
      "total",
    ]);
    expect(body.satser_aar).toBe(2026);
  });

  it("regner med den fælles skattemotor (samme netto som sitet)", async () => {
    const { body } = await hent("brutto=480000&kommuneskat=23.39");
    const s = beregnSkat({ bruttoloen: 480_000, kommuneskat: 0.2339 })!;
    expect(body.netto_aarlig).toBe(Math.round(s.nettoAar));
    // Håndregnet i skattefordeling.test.ts: 319.464,77 kr.
    expect(body.netto_aarlig).toBe(319_465);
    // Bundskat af personlig indkomst minus personfradrag, ikke minus
    // beskæftigelsesfradrag: (441.600 − 54.100) × 12,01 %.
    expect(body.skat.bundskat).toBe(46_539);
    expect(body.beskaeftigelsesfradrag).toBe(61_200);
  });

  it("converts a monthly salary to a year and the net pay back to a month", async () => {
    // 40,000 × 12 = 480,000, calculated by hand in skattefordeling.test.ts:
    // net 319,464.77 ÷ 12 = 26,622.06, and tax 160,535.23 ÷ 480,000 = 33.4%.
    const { body } = await hent("brutto=40000&periode=maaned&kommuneskat=23.39");
    expect(body).toMatchObject({
      input: { brutto_aarlig: 480_000 },
      am_bidrag: 38_400,
      loen_efter_am: 441_600,
      skattepligtig_indkomst: 323_200,
      netto_aarlig: 319_465,
      netto_maanedlig: 26_622,
      effektiv_skatteprocent: 33.4,
    });
  });

  it("bruger 2026-gennemsnit som standard", async () => {
    const { body } = await hent("brutto=500000&kirkeskat=true");
    expect(body.input.kommuneskat_pct).toBe(25.049);
    const s = beregnSkat({ bruttoloen: 500_000, kommuneskat: 0.25049, kirkeskat: 0.00867 })!;
    expect(body.skat.kirkeskat).toBe(Math.round(s.kirkeSkat));
  });

  it("tager toptopskat med i topskat og total", async () => {
    const { body } = await hent("brutto=4000000");
    const s = beregnSkat({ bruttoloen: 4_000_000, kommuneskat: 0.25049 })!;
    expect(s.topTopSkat).toBeGreaterThan(0);
    // Delbeløbene fordeles efter største rest: højst 1 kr. fra det uafrundede.
    expect(Math.abs(body.skat.topskat - (s.topSkat + s.topTopSkat))).toBeLessThan(1);
    expect(Math.abs(body.skat.total - (s.samletSkat - s.amBidrag))).toBeLessThanOrEqual(1);
  });

  it("afviser manglende brutto med 400", async () => {
    const { status, body } = await hent("");
    expect(status).toBe(400);
    expect(typeof body.error).toBe("string");
  });

  it("svarer 400 og ikke 500 på en ikke-endelig bruttoløn", async () => {
    expect((await hent("brutto=Infinity")).status).toBe(400);
    expect((await hent("brutto=1e308&periode=maaned")).status).toBe(400);
    expect((await hent("brutto=abc")).status).toBe(400);
  });

  it("afviser urealistiske beløb og satser hurtigt i stedet for at hænge", async () => {
    // Reviewet fandt en rest på ca. 9,7e83 kr., hvor afrundingsløkken aldrig sluttede.
    const start = Date.now();
    for (const q of [
      "brutto=1e300",
      "brutto=100000000&periode=maaned",
      "brutto=500000&kommuneskat=1e300",
      "brutto=500000&kirkeskat=true&kirkeskat_pct=1e300",
      "brutto=500000&kommuneskat=-5",
    ]) {
      expect((await hent(q)).status).toBe(400);
    }
    expect(Date.now() - start).toBeLessThan(2000);
    expect((await hent("brutto=1000000000")).status).toBe(200);
  });

  it("lader delbeløbene summere præcist til total", async () => {
    // 500.004 kr. med kirkeskat gav før 136.734 kr. i delbeløb mod 136.735 kr. i total.
    for (const q of ["brutto=500004&kirkeskat=true", "brutto=480000", "brutto=4000000"]) {
      const { body } = await hent(q);
      const k = body.skat;
      expect(k.bundskat + k.kommuneskat + k.kirkeskat + k.mellemskat + k.topskat).toBe(k.total);
    }
  });

  it("lader løn efter AM minus total give den viste nettoløn", async () => {
    // 500.004 kr. med kirkeskat: 460.004 − 136.734 gav 323.270 mod vist netto 323.269.
    for (const q of ["brutto=500004&kirkeskat=true", "brutto=480000", "brutto=4000000"]) {
      const { body } = await hent(q);
      expect(body.loen_efter_am - body.skat.total).toBe(body.netto_aarlig);
    }
    const { body } = await hent("brutto=500004&kirkeskat=true");
    expect(body.netto_aarlig).toBe(323_269);
    expect(body.skat.total).toBe(136_735);
  });
});
