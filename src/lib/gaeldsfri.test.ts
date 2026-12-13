import { describe, expect, test } from "vitest";
import {
  GAELDSFRI_EKSEMPEL,
  lavineRaekkefoelge,
  maanedligRente,
  simulerAfvikling,
  sneboldRaekkefoelge,
} from "./gaeldsfri";

describe("simulerAfvikling", () => {
  test("én gæld uden rente er gæld / afdrag måneder og ingen rente", () => {
    const r = simulerAfvikling([{ gaeld: 1200, rente: 0, minAfdrag: 100 }], 0, () => 0);
    expect(r).toEqual({ maaneder: 12, totalRente: 0, samletBetalt: 1200 });
  });

  test("første måned: 12.000 kr. til 12 % giver 120 kr. i rente", () => {
    const r = simulerAfvikling(
      [{ gaeld: 12000, rente: maanedligRente(12), minAfdrag: 12120 }],
      0,
      () => 0,
    );
    expect(r.maaneder).toBe(1);
    expect(r.totalRente).toBe(120);
  });

  test("lavine og snebold sætter ekstra på hver sin gæld", () => {
    const { lavine, snebold } = GAELDSFRI_EKSEMPEL;
    expect(lavine.totalRente).toBeLessThan(snebold.totalRente);
    expect(lavine.maaneder).toBeLessThanOrEqual(snebold.maaneder);
  });

  test("eksemplets tal er kontrolregnet uafhængigt af koden", () => {
    // Regnet separat i et Python-script med samme månedsregler.
    const { lavine, snebold, udenEkstra } = GAELDSFRI_EKSEMPEL;
    expect(lavine).toMatchObject({ maaneder: 19, totalRente: 3489 });
    expect(snebold).toMatchObject({ maaneder: 21, totalRente: 4689 });
    expect(udenEkstra).toMatchObject({ maaneder: 67, totalRente: 14071 });
  });

  test("sorteringerne peger på hver sin gæld", () => {
    const a = { gaeld: 20000, rente: 0.02, minAfdrag: 1 };
    const b = { gaeld: 8000, rente: 0.005, minAfdrag: 1 };
    expect([b, a].sort(lavineRaekkefoelge)[0]).toBe(a);
    expect([a, b].sort(sneboldRaekkefoelge)[0]).toBe(b);
  });
});
