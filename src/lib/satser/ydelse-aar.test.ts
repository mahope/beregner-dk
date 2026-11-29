/**
 * Barsels- and sygedagpenge read the cap of the selected year. The real 2027
 * cap repeats 2026 until the ministry publishes it, so this test raises the
 * 2027 cap to 5.300 kr. and checks that the calculators follow it.
 */
import { describe, expect, test, vi } from "vitest";

vi.mock("./2027", async (importOriginal) => {
  const orig = await importOriginal<typeof import("./2027")>();
  const d = orig.SATSER_2027_DATA;
  return {
    SATSER_2027_DATA: {
      ...d,
      barsel: { ...d.barsel, maxWeeklyRate: 5300, maxHourlyRate: 5300 / 37 },
      sygedagpenge: { ...d.sygedagpenge, maxUgeSats: 5300, maxTimeSats: 5300 / 37 },
    },
  };
});

const { beregnBarselsdagpenge, fordelBarselsUger } = await import("../barselsdagpenge");
const { beregnSygedagpengeUge } = await import("../sygedagpenge");
const { ugesats } = await import("../barsel/oekonomi");

describe("barselsdagpenge pr. år", () => {
  const hoejLoen = { monthlyIncome: 60000, weeklyHours: 37, weeks: 24 };

  test("the cap follows the year", () => {
    expect(beregnBarselsdagpenge({ ...hoejLoen, aar: 2026 })!.weeklyRate).toBeCloseTo(5085, 6);
    expect(beregnBarselsdagpenge({ ...hoejLoen, aar: 2027 })!.weeklyRate).toBeCloseTo(5300, 6);
    // Without a year the 2026 rules apply, as before.
    expect(beregnBarselsdagpenge(hoejLoen)!.weeklyRate).toBeCloseTo(5085, 6);
  });

  test("a salary under the cap is the same in both years", () => {
    const lav = { monthlyIncome: 20000, weeklyHours: 37, weeks: 24 };
    expect(beregnBarselsdagpenge({ ...lav, aar: 2027 })!.weeklyRate).toBeCloseTo(
      beregnBarselsdagpenge({ ...lav, aar: 2026 })!.weeklyRate,
      6
    );
  });

  test("ugesats takes the cap as an argument", () => {
    const f = { beskaeftigelse: "ledig" as const, maanedsloen: 0, ugentligeTimer: 37, ydelseMaaned: 30000 };
    expect(ugesats(f)).toBe(5085);
    expect(ugesats(f, { maksUgesats: 5300, fuldtidTimer: 37 })).toBe(5300);
  });

  test("the week split is the law, the same in both years", () => {
    expect(fordelBarselsUger("mor", 0, 2027)).toEqual(fordelBarselsUger("mor", 0, 2026));
  });
});

describe("sygedagpenge pr. år", () => {
  test("the cap follows the year", () => {
    expect(beregnSygedagpengeUge(60000, 37, "loenmodtager", 2026)!.ugeSats).toBeCloseTo(5085, 6);
    expect(beregnSygedagpengeUge(60000, 37, "loenmodtager", 2027)!.ugeSats).toBeCloseTo(5300, 6);
    expect(beregnSygedagpengeUge(60000, 37, "selvstaendig", 2027)!.loft).toBe(5300);
    expect(beregnSygedagpengeUge(60000, 37)!.ugeSats).toBeCloseTo(5085, 6);
  });
});
