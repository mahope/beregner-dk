import { describe, expect, test } from "vitest";
import {
  lavineRaekkefoelge,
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
      [{ gaeld: 12000, rente: 0.01, minAfdrag: 12120 }],
      0,
      () => 0,
    );
    expect(r.maaneder).toBe(1);
    expect(r.totalRente).toBe(120);
  });

  test("det ekstra afdrag går efter den valgte rækkefølge", () => {
    // Håndregnet. A: 1.000 kr. til 10 % pr. måned, B: 200 kr. uden rente,
    // afdrag 100 kr. på hver og 200 kr. ekstra.
    // Lavine: A = 1100-300 = 800, 880-300 = 580 (B er væk), 638-300 = 338,
    //   371,8-300 = 71,8, 78,98. Rente 100+80+58+33,8+7,18 = 278,98.
    // Snebold: måned 1 tager B's sidste 100 kr. først, så A = 900.
    //   990-300 = 690, 759-300 = 459, 504,9-300 = 204,9, 225,39.
    //   Rente 100+90+69+45,9+20,49 = 325,39.
    const poster = [
      { gaeld: 1000, rente: 0.1, minAfdrag: 100 },
      { gaeld: 200, rente: 0, minAfdrag: 100 },
    ];
    expect(simulerAfvikling(poster, 200, lavineRaekkefoelge)).toEqual({ maaneder: 5, totalRente: 279, samletBetalt: 1479 });
    expect(simulerAfvikling(poster, 200, sneboldRaekkefoelge)).toEqual({ maaneder: 5, totalRente: 325, samletBetalt: 1525 });
  });

  test("sorteringerne peger på hver sin gæld", () => {
    const a = { gaeld: 20000, rente: 0.02, minAfdrag: 1 };
    const b = { gaeld: 8000, rente: 0.005, minAfdrag: 1 };
    expect([b, a].sort(lavineRaekkefoelge)[0]).toBe(a);
    expect([a, b].sort(sneboldRaekkefoelge)[0]).toBe(b);
  });
});
