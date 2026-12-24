import { describe, expect, test } from "vitest";
import { beregnFratraedelse } from "./fratraedelse";
import { satserFor } from "./satser";
import { beregnSkat } from "./skattefordeling";

describe("fratrædelsesgodtgørelse efter funktionærlovens § 2 a", () => {
  test("12 års ansættelse giver 1 måneds løn, og de første 8.000 kr. er skattefri (LL § 7 U)", () => {
    const r = beregnFratraedelse({ maanedsloen: 40_000, ansaettelsesAar: 12, aar: 2027 })!;
    expect(r.maaneder).toBe(1);
    expect(r.godtgoerelse).toBe(40_000);
    expect(r.skattefri).toBe(8_000);
    expect(r.skattepligtig).toBe(32_000);
    // AM-bidrag kun af den skattepligtige del: 8 % af 32.000.
    expect(r.amBidrag).toBe(2_560);
  });

  test("17 års ansættelse giver 3 måneders løn", () => {
    const r = beregnFratraedelse({ maanedsloen: 40_000, ansaettelsesAar: 17.9, aar: 2027 })!;
    expect(r.maaneder).toBe(3);
    expect(r.godtgoerelse).toBe(120_000);
    expect(r.aarTilNaesteTrin).toBeNull();
  });

  test("under 12 år og egen opsigelse giver ingen godtgørelse efter loven", () => {
    expect(beregnFratraedelse({ maanedsloen: 40_000, ansaettelsesAar: 11, aar: 2027 })).toMatchObject({
      godtgoerelse: 0,
      aarTilNaesteTrin: 1,
    });
    expect(
      beregnFratraedelse({ maanedsloen: 40_000, ansaettelsesAar: 20, aar: 2027, part: "medarbejder" })?.godtgoerelse
    ).toBe(0);
  });

  test("en godtgørelse under 8.000 kr. er helt skattefri", () => {
    const r = beregnFratraedelse({ maanedsloen: 7_500, ansaettelsesAar: 12, aar: 2027, aarsloen: 500_000 })!;
    expect(r).toMatchObject({ skattefri: 7_500, skattepligtig: 0, amBidrag: 0, skat: 0, udbetalt: 7_500 });
  });

  test("skatten er den ekstra skat oven i årslønnen", () => {
    const s = satserFor(2027).skat;
    const r = beregnFratraedelse({ maanedsloen: 40_000, ansaettelsesAar: 12, aar: 2027, aarsloen: 500_000 })!;
    const uden = beregnSkat({ bruttoloen: 500_000, kommuneskat: s.kommuneskatSnit }, s)!.samletSkat;
    const med = beregnSkat({ bruttoloen: 500_000, ydelser: 29_440, kommuneskat: s.kommuneskatSnit }, s)!.samletSkat;
    expect(r.skat).toBeCloseTo(med - uden, 6);
    // Bundskat plus gennemsnitlig kommuneskat: ca. 37 % af 29.440 kr.
    expect(r.skat / 29_440).toBeGreaterThan(0.36);
    expect(r.skat / 29_440).toBeLessThan(0.38);
    expect(r.udbetalt).toBeCloseTo(40_000 - 2_560 - r.skat, 6);
  });

  test("uden anden indkomst dækker personfradraget skatten af en lille godtgørelse", () => {
    const r = beregnFratraedelse({ maanedsloen: 40_000, ansaettelsesAar: 12, aar: 2027, aarsloen: 0 })!;
    expect(r.skat).toBe(0);
  });

  test("ugyldige tal giver intet resultat", () => {
    expect(beregnFratraedelse({ maanedsloen: -1, ansaettelsesAar: 12, aar: 2027 })).toBeNull();
    expect(beregnFratraedelse({ maanedsloen: 1, ansaettelsesAar: Number.NaN, aar: 2027 })).toBeNull();
  });
});
