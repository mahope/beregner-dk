import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";
import { beregnSkat } from "@/lib/skattefordeling";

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
    expect(body.skat.topskat).toBe(Math.round(s.topSkat + s.topTopSkat));
    expect(body.skat.total).toBe(Math.round(s.samletSkat - s.amBidrag));
  });

  it("afviser manglende brutto med 400", async () => {
    const { status, body } = await hent("");
    expect(status).toBe(400);
    expect(typeof body.error).toBe("string");
  });
});
