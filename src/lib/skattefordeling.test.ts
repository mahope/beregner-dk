import { describe, it, expect } from "vitest";
import { beregnSkat, findBruttoFraNetto } from "./skattefordeling";
import { SATSER_2026 } from "./satser-2026";

const KOM = SATSER_2026.kommuneskatSnit;
const KIR = SATSER_2026.kirkeskatSnitMedlemmer;

const skat = (bruttoloen: number, kommuneskat: number = KOM, kirkeskat: number = KIR) =>
  beregnSkat({ bruttoloen, kommuneskat, kirkeskat });

describe("beregnSkat", () => {
  it("returnerer null for ikke-positive og ikke-finite værdier", () => {
    expect(skat(0)).toBeNull();
    expect(skat(-1000)).toBeNull();
    expect(skat(NaN)).toBeNull();
    expect(skat(Infinity)).toBeNull();
  });

  // Håndregnet efter PSL § 6 og LL § 9 J/9 K: 480.000 kr. i København
  // (23,39 %), ikke medlem af folkekirken.
  //   AM-bidrag               480.000 × 8 %                  =  38.400
  //   Personlig indkomst      480.000 − 38.400                = 441.600
  //   Beskæftigelsesfradrag   480.000 × 12,75 % = 61.200      (under loftet)
  //   Jobfradrag              (480.000 − 235.200) × 4,5 %, loft 3.100 = 3.100
  //   Bundskat                (441.600 − 54.100) × 12,01 %    =  46.538,75
  //   Kommuneskat             (441.600 − 61.200 − 3.100 − 54.100) × 23,39 % = 75.596,48
  //   Netto                   480.000 − 38.400 − 46.538,75 − 75.596,48 = 319.464,77
  it("regner 480.000 kr. i København efter loven", () => {
    const s = skat(480_000, 0.2339, 0)!;
    expect(s.amBidrag).toBeCloseTo(38_400, 6);
    expect(s.personligIndkomst).toBeCloseTo(441_600, 6);
    expect(s.beskFradrag).toBeCloseTo(61_200, 6);
    expect(s.jobFradrag).toBeCloseTo(3_100, 6);
    expect(s.bundGrundlag).toBeCloseTo(387_500, 6);
    expect(s.bundSkat).toBeCloseTo(46_538.75, 6);
    expect(s.skattepligtig).toBeCloseTo(323_200, 6);
    expect(s.kommuneSkat).toBeCloseTo(75_596.48, 6);
    expect(s.kirkeSkat).toBe(0);
    expect(s.mellemSkat).toBe(0);
    expect(s.nettoAar).toBeCloseTo(319_464.77, 2);
  });

  it("trækker ikke beskæftigelsesfradraget fra i bundskattens grundlag", () => {
    const s = skat(600_000)!;
    // Den gamle fejl: bundskat af (personlig indkomst − personfradrag − besk.fradrag)
    const forkert = (552_000 - 54_100 - 63_300) * SATSER_2026.bundskat;
    const rigtig = (552_000 - 54_100) * SATSER_2026.bundskat;
    expect(s.bundSkat).toBeCloseTo(rigtig, 6);
    expect(s.bundSkat - forkert).toBeCloseTo(63_300 * 0.1201, 6);
  });

  it("regner beskæftigelsesfradraget af indkomsten før AM-bidrag", () => {
    // 400.000 × 12,75 % = 51.000. Efter AM (368.000) ville det være 46.920.
    const s = skat(400_000)!;
    expect(s.beskFradrag).toBeCloseTo(51_000, 6);
  });

  it("regner jobfradraget: 4,5 % over 235.200 kr., højst 3.100 kr.", () => {
    expect(skat(200_000)!.jobFradrag).toBe(0);
    // (300.000 − 235.200) × 4,5 % = 2.916
    expect(skat(300_000)!.jobFradrag).toBeCloseTo(2_916, 6);
    expect(skat(1_000_000)!.jobFradrag).toBe(3_100);
  });

  it("regner mellemskat over grænsen (800.000 kr.)", () => {
    const s = skat(800_000)!;
    expect(s.personligIndkomst).toBeCloseTo(736_000, 6);
    expect(s.mellemSkat).toBeCloseTo((736_000 - 641_200) * 0.075, 6);
    expect(s.skatteloftNedslag).toBe(0);
    expect(s.topSkat).toBe(0);
    expect(s.betalerMellemskat).toBe(true);
    expect(s.betalerTopskat).toBe(false);
  });

  it("giver skatteloft-nedslag i mellemskatten i en dyr kommune", () => {
    // Ballerup 25,5 %: 12,01 + 7,5 + 25,5 − 44,57 = 0,44 procentpoint
    // (samme nedslag som i svmn.dk's regneark for 2026).
    const s = skat(800_000, 0.255, 0)!;
    expect(s.skatteloftNedslag).toBeCloseTo(0.0044, 10);
    expect(s.mellemSkat).toBeCloseTo((736_000 - 641_200) * (0.075 - 0.0044), 6);
  });

  it("regner topskat over grænsen (900.000 kr.)", () => {
    const s = skat(900_000)!;
    expect(s.personligIndkomst).toBeCloseTo(828_000, 6);
    expect(s.mellemSkat).toBeCloseTo((828_000 - 641_200) * 0.075, 6);
    expect(s.topSkat).toBeCloseTo((828_000 - 777_900) * 0.075, 6);
    expect(s.topTopSkat).toBe(0);
    expect(s.betalerTopskat).toBe(true);
  });

  it("regner toptopskat over grænsen (3.000.000 kr.)", () => {
    const s = skat(3_000_000)!;
    expect(s.topTopSkat).toBeCloseTo((2_760_000 - 2_592_700) * 0.05, 6);
  });

  it("summerer samlet skat og netto", () => {
    const s = skat(600_000)!;
    const sum =
      s.amBidrag + s.bundSkat + s.kommuneSkat + s.kirkeSkat + s.mellemSkat + s.topSkat + s.topTopSkat;
    expect(s.samletSkat).toBeCloseTo(sum, 6);
    expect(s.nettoAar).toBeCloseTo(600_000 - sum, 6);
    expect(s.effektivSkat).toBeCloseTo((sum / 600_000) * 100, 6);
  });

  it("betaler kun AM-bidrag for en meget lav løn", () => {
    const s = skat(50_000)!;
    expect(s.skattepligtig).toBe(0);
    expect(s.bundSkat).toBe(0);
    expect(s.kommuneSkat).toBe(0);
    expect(s.samletSkat).toBeCloseTo(50_000 * 0.08, 6);
  });

  it("modregner uudnyttet personfradrag fra kommuneskatten i bundskatten", () => {
    // 64.000 kr.: personlig indkomst 58.880, besk.fradrag 8.160 → skattepligtig
    // 50.720, så 3.380 kr. personfradrag er uudnyttet i kommuneskatten.
    // Bundskat før modregning: (58.880 − 54.100) × 12,01 % = 574,08.
    // Modregning: 3.380 × 10 % = 338 → bundskat 236,08.
    const s = skat(64_000, 0.1, 0)!;
    expect(s.kommuneSkat).toBe(0);
    expect(s.bundSkat).toBeCloseTo(574.078 - 338, 3);
  });

  it("includes church tax in the value of the unused personal allowance", () => {
    // Same salary as above: 3,380 × (10% + 1%) = 371.80 is set off, not 338.
    const s = skat(64_000, 0.1, 0.01)!;
    expect(s.bundSkat).toBeCloseTo(574.078 - 371.8, 3);
  });

  it("tager arbejdsgiveradministreret pension før AM, men med i fradragsgrundlaget", () => {
    const s = beregnSkat({ bruttoloen: 400_000, pensionsbidrag: 40_000, kommuneskat: KOM })!;
    expect(s.amBidrag).toBeCloseTo(360_000 * 0.08, 6);
    expect(s.beskFradrag).toBeCloseTo(400_000 * 0.1275, 6);
    expect(s.nettoAar).toBeCloseTo(400_000 - 40_000 - s.samletSkat, 6);
  });

  it("beskatter ydelser uden AM-bidrag og uden beskæftigelsesfradrag", () => {
    const s = beregnSkat({ bruttoloen: 0, ydelser: 240_000, kommuneskat: KOM })!;
    expect(s.amBidrag).toBe(0);
    expect(s.beskFradrag).toBe(0);
    expect(s.jobFradrag).toBe(0);
    expect(s.bundSkat).toBeCloseTo((240_000 - 54_100) * 0.1201, 6);
  });

  it("kirkeskat afhænger af den givne sats", () => {
    const med = skat(600_000, 0.27, 0.01)!;
    const uden = skat(600_000, 0.27, 0)!;
    expect(med.kirkeSkat).toBeGreaterThan(0);
    expect(uden.kirkeSkat).toBe(0);
  });
});

describe("findBruttoFraNetto", () => {
  it("finder en bruttoløn der giver den ønskede nettoløn", () => {
    const brutto = findBruttoFraNetto(300_000, KOM, KIR);
    expect(Math.abs(skat(brutto)!.nettoAar - 300_000)).toBeLessThan(1);
  });

  it("finder en bruttoløn også over mellemskattegrænsen", () => {
    const brutto = findBruttoFraNetto(500_000, KOM, KIR);
    const s = skat(brutto)!;
    expect(Math.abs(s.nettoAar - 500_000)).toBeLessThan(1);
    expect(s.betalerMellemskat).toBe(true);
  });
});
