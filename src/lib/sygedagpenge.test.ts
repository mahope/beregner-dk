import { describe, it, expect } from "vitest";
import { beregnSygedagpengeUge, fordelSygeperiode, SYGEDAGPENGE_2026, UGER_PR_MAANED } from "./sygedagpenge";
import { BARSEL_2026 } from "./satser-2026";

describe("sygedagpenge 2026", () => {
  it("har borger.dk's maksimum: 5.085 kr./uge og 137,43 kr./time", () => {
    expect(SYGEDAGPENGE_2026.maxUgeSats).toBe(5085);
    expect(SYGEDAGPENGE_2026.maxTimeSats).toBe(137.43);
    // Samme højeste beløb som barselsdagpenge (bm.dk, satser for 2026).
    expect(SYGEDAGPENGE_2026.maxUgeSats).toBe(BARSEL_2026.maxWeeklyRate);
  });

  it("giver 100 % af timelønnen efter AM-bidrag under loftet", () => {
    // 20.000 kr./md., 37 timer: timeløn 124,74, efter AM 114,76 → 4.246 kr./uge.
    // Den gamle 90 %-regel af bruttoløn gav 4.154 kr.
    const r = beregnSygedagpengeUge(20_000, 37)!;
    const timeloen = 20_000 / (37 * UGER_PR_MAANED);
    expect(r.ugeSats).toBeCloseTo(timeloen * 0.92 * 37, 6);
    expect(r.ugeSats).toBeCloseTo(4246.15, 1);
    expect(r.erMaxSats).toBe(false);
  });

  it("stopper ved 5.085 kr. om ugen", () => {
    const r = beregnSygedagpengeUge(40_000, 37)!;
    expect(r.ugeSats).toBe(5085);
    expect(r.erMaxSats).toBe(true);
  });

  it("bruger timeloftet ved deltid", () => {
    const r = beregnSygedagpengeUge(30_000, 20)!;
    // 5.085 / 37 × 20 = 2.748,65 (≈ 137,43 kr. pr. time)
    expect(r.ugeSats).toBeCloseTo((5085 / 37) * 20, 6);
  });

  it("giver selvstændige hele ugeloftet uanset timetal", () => {
    // 300.000 kr. om året (25.000 kr./md.), 20 timer: 300.000 / 52 = 5.769 kr.
    // → 5.085 kr. Lønmodtagerens 20/37-loft gav 2.748,65 kr.
    const r = beregnSygedagpengeUge(25_000, 20, "selvstaendig")!;
    expect(r.ugeSats).toBe(5085);
    expect(r.loft).toBe(5085);
    expect(r.erMaxSats).toBe(true);
  });

  it("regner selvstændige af arbejdsfortjenesten pr. uge under loftet", () => {
    // 15.000 kr./md. = 180.000 kr./år → 180.000 / 52 = 3.461,54 kr./uge.
    const r = beregnSygedagpengeUge(15_000, 20, "selvstaendig")!;
    expect(r.ugeSats).toBeCloseTo(180_000 / 52, 6);
    expect(r.erMaxSats).toBe(false);
  });

  it("melder deltidsloftet, ikke maksimumsatsen", () => {
    const r = beregnSygedagpengeUge(30_000, 20)!;
    expect(r.loft).toBeCloseTo((5085 / 37) * 20, 6);
    expect(r.erMaxSats).toBe(true);
  });

  it("afviser tal, der ikke er positive", () => {
    expect(beregnSygedagpengeUge(0, 37)).toBeNull();
    expect(beregnSygedagpengeUge(20_000, 0)).toBeNull();
  });
});

describe("fordelSygeperiode", () => {
  it("lader arbejdsgiveren betale de første 30 dage for en lønmodtager", () => {
    expect(fordelSygeperiode(60, "loenmodtager")).toEqual({
      foersteDage: 30,
      foersteBetales: true,
      kommuneDage: 30,
      foersteperiodeLaengde: 30,
    });
  });

  it("giver en selvstændig uden forsikring sygedagpenge fra kommunen efter 2 uger", () => {
    expect(fordelSygeperiode(60, "selvstaendig")).toEqual({
      foersteDage: 14,
      foersteBetales: false,
      kommuneDage: 46,
      foersteperiodeLaengde: 14,
    });
  });
});
