import { describe, expect, test } from "vitest";
import {
  BROKOST_ANTAL_KATEGORIER,
  BROKOST_KATEGORIER,
  BROKOST_RABATTER,
  BROKOST_START,
  BROKOST_START_OVERFARTER,
  BROKOST_START_TURE,
  beregnBrokost,
  brokostAarsforskel,
  brokostForskel,
  brokostKategori,
  brokostPrisPrOverfart,
} from "./brokost";

const start = brokostKategori(BROKOST_START)!;

describe("Storebælts prisliste 2027", () => {
  test("ekspresprisen for en personbil 3-6 m er 209 kr., som kilden siger", () => {
    expect(start.eksprespris).toBe(209);
    expect(start.kortpris).toBe(240);
    expect(start.underSeksMeter).toBe(true);
  });

  test("kortprisen er dyrere end ekspresprisen for alle rækker, hvor den findes", () => {
    for (const k of BROKOST_KATEGORIER) {
      if (k.kortpris === null) continue;
      expect(k.kortpris, k.nokkel).toBeGreaterThanOrEqual(k.eksprespris);
      // Only the two business-only rows cost the same either way.
      expect(k.kortpris === k.eksprespris, k.nokkel).toBe(["lastbil-100", "saertransport"].includes(k.nokkel));
    }
  });

  test("autocamperaftalen har ingen kortpris, fordi kilden siger «Ikke mulig»", () => {
    const aftale = brokostKategori("autocamper-aftale")!;
    expect(aftale.kortpris).toBeNull();
    expect(brokostPrisPrOverfart(aftale, "kort")).toBeNull();
    expect(brokostPrisPrOverfart(aftale, "ekspres")).toBe(320);
  });

  test("der er ingen nøgle to gange, og alle nøgler er med i listen", () => {
    const noegle = BROKOST_KATEGORIER.map((k) => k.nokkel);
    expect(new Set(noegle).size).toBe(noegle.length);
    expect(BROKOST_ANTAL_KATEGORIER).toBe(noegle.length);
    expect(brokostKategori("findes-ikke")).toBeNull();
  });
});

describe("beregnBrokost", () => {
  const grund = {
    nokkel: BROKOST_START,
    betalingsform: "ekspres" as const,
    overfarter: BROKOST_START_OVERFARTER,
    ture: BROKOST_START_TURE,
    rabat: "ingen" as const,
  };

  test("tur/retur med eksprespris koster 418 kr. og 5.016 kr. om året", () => {
    const r = beregnBrokost(grund)!;
    expect(r.prisPrOverfart).toBe(209);
    expect(r.turFoerRabat).toBe(418);
    expect(r.rabatKr).toBe(0);
    expect(r.turEfterRabat).toBe(418);
    expect(r.prOverfartEfterRabat).toBe(209);
    expect(r.aarsforbrug).toBe(5016);
    expect(r.prMaaned).toBe(418);
  });

  test("kortbetaling lægger 31 kr. pr. overfart oveni", () => {
    const r = beregnBrokost({ ...grund, betalingsform: "kort" })!;
    expect(r.prisPrOverfart).toBe(240);
    expect(r.turEfterRabat).toBe(480);
    expect(r.aarsforbrug).toBe(5760);
  });

  test("aftenrabatten er en egen tur/retur-pris, ikke et fradrag", () => {
    const r = beregnBrokost({ ...grund, rabat: "aften" })!;
    expect(r.turEfterRabat).toBe(251);
    expect(r.rabatKr).toBe(167);
    expect(r.prOverfartEfterRabat).toBe(125.5);
    expect(r.rabatForbehold).toBeNull();
    expect(r.aarsforbrug).toBe(3012);
  });

  test("fritidsrabat kræver betalingsmiddel, under 6 m og tur/retur", () => {
    const kort = beregnBrokost({ ...grund, betalingsform: "kort", rabat: "weekend" })!;
    expect(kort.rabatKr).toBe(0);
    expect(kort.rabatForbehold).toBe("ikke-kort");

    const lang = beregnBrokost({
      ...grund,
      nokkel: "personbil-over-6",
      rabat: "weekend",
    })!;
    expect(lang.rabatKr).toBe(0);
    expect(lang.rabatForbehold).toBe("ikke-under-6-m");

    const enVej = beregnBrokost({ ...grund, overfarter: 1, rabat: "weekend" })!;
    expect(enVej.rabatKr).toBe(0);
    expect(enVej.rabatForbehold).toBe("ikke-tur-retur");
  });

  test("et køretøj over 6 m koster 320 kr. og 7.680 kr. om året", () => {
    const r = beregnBrokost({ ...grund, nokkel: "personbil-over-6" })!;
    expect(r.prisPrOverfart).toBe(320);
    expect(r.aarsforbrug).toBe(320 * 2 * BROKOST_START_TURE);
  });

  test("ugyldige tal holdes inden for grænserne", () => {
    const r = beregnBrokost({ ...grund, overfarter: 0, ture: 1000 })!;
    expect(r.overfarter).toBe(1);
    expect(r.ture).toBe(365);
    expect(r.turEfterRabat).toBe(209);
  });

  test("et køretøj uden kortpris giver intet svar i stedet for et forkert", () => {
    expect(beregnBrokost({ ...grund, nokkel: "autocamper-aftale", betalingsform: "kort" })).toBeNull();
  });

  test("ukendt køretøj giver null", () => {
    expect(beregnBrokost({ ...grund, nokkel: "cykel" })).toBeNull();
  });
});

describe("forskellen mellem kort- og eksprespris", () => {
  test("er 31 kr. for en personbil 3-6 m", () => {
    expect(brokostForskel(start)).toBe(31);
  });

  test("er 744 kr. om året ved 12 ture tur/retur", () => {
    expect(brokostAarsforskel(start, 2, BROKOST_START_TURE)).toBe(744);
  });

  test("er null for autocamperaftalen, hvor kortprisen ikke findes", () => {
    expect(brokostForskel(brokostKategori("autocamper-aftale")!)).toBeNull();
    expect(brokostAarsforskel(brokostKategori("autocamper-aftale")!, 2, 12)).toBeNull();
  });
});

describe("fritidsrabattene", () => {
  test("er 251 kr. for aften og 353 kr. for weekend og helligdag", () => {
    expect(BROKOST_RABATTER.aften).toBe(251);
    expect(BROKOST_RABATTER.weekend).toBe(353);
    expect(BROKOST_RABATTER.helligdag).toBe(353);
  });

  test("en bil på 3 m kan ikke tjene på fritidsbilletterne", () => {
    // 2 × 111 kr. = 222 kr. mod aftenbilletten på 251 kr. Billetten er dyrere,
    // så værktøjet skal sige det i stedet for at vise en «besparelse» på -29 kr.
    const r = beregnBrokost({
      nokkel: "personbil-op-til-3",
      betalingsform: "ekspres",
      overfarter: 2,
      ture: 1,
      rabat: "aften",
    })!;
    expect(r.turFoerRabat).toBe(222);
    expect(r.turEfterRabat).toBe(222);
    expect(r.rabatKr).toBe(0);
    expect(r.rabatForbehold).toBe("ikke-billigere");
  });

  test("et fritidsrabat giver aldrig en højere pris end de samme to overfarter", () => {
    for (const k of BROKOST_KATEGORIER) {
      for (const rabat of ["aften", "weekend", "helligdag"] as const) {
        const r = beregnBrokost({
          nokkel: k.nokkel,
          betalingsform: "ekspres",
          overfarter: 2,
          ture: 1,
          rabat,
        })!;
        expect(r.turEfterRabat, `${k.nokkel}/${rabat}`).toBeLessThanOrEqual(r.turFoerRabat);
        expect(r.turEfterRabat, `${k.nokkel}/${rabat}`).toBeGreaterThan(0);
      }
    }
  });
});
