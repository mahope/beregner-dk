import { describe, expect, it } from "vitest";
import { beregnAeldrecheck, personligTillaegsprocent } from "./aeldrecheck";
import { erForeloebig, satserFor } from "./satser";
import type { PensionstillaegSatser } from "./satser/types";

const S2026 = satserFor(2026).pensionstillaeg;
const S2027 = satserFor(2027).pensionstillaeg;

describe("satserne fra borger.dk", () => {
  it("2027: 27.700 kr., 35.500 / 70.000 kr. og 653 / 1.319 kr. pr. procentpoint", () => {
    expect(S2027.aeldrecheck.maksBeloeb).toBe(27700);
    expect(S2027.aeldrecheck.formuegraense).toBe(111100);
    // VEJ 10334 og borger.dk, hentet 24/12-2026: samme grænse for begge ydelser.
    expect(S2027.helbredstillaeg.formuegraense).toBe(111100);
    expect(erForeloebig(2027, "pensionstillaeg")).toBe(false);
    expect(S2027.tillaegsprocent.enlig).toEqual({ fradrag: 35500, kronerPrProcentpoint: 653 });
    expect(S2027.tillaegsprocent.samlevende).toEqual({ fradrag: 70000, kronerPrProcentpoint: 1319 });
  });

  it("2026: 26.900 kr., formue under 108.000 kr.", () => {
    expect(S2026.aeldrecheck.maksBeloeb).toBe(26900);
    expect(S2026.aeldrecheck.formuegraense).toBe(108000);
    expect(S2026.helbredstillaeg.formuegraense).toBe(108000);
  });
});

describe("personligTillaegsprocent", () => {
  it("borger.dk's eksempel 2026: samlevende med 105.000 kr. får 73 %", () => {
    // 105.000 - 70.600 = 34.400; 34.400 / 1.282 = 26,8, som rundes til 27.
    const r = personligTillaegsprocent({ samliv: "samlevende", egenAndenIndkomst: 55000, samleverAndenIndkomst: 50000 }, S2026);
    expect(r.overFradrag).toBe(34400);
    expect(r.nedsatMed).toBe(27);
    expect(r.procent).toBe(73);
  });

  it("Ældre Sagens eksempel 2026: enlig med 50.600 kr. får 77 %", () => {
    // 14.900 / 635 = 23,5 rundes ned til 23. Med oprunding var svaret 76 %.
    const r = personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 50600 }, S2026);
    expect(r.overFradrag).toBe(14900);
    expect(r.procent).toBe(77);
  });

  it("giver 100 % op til fradraget og 0 % ved borger.dk's nulgrænser (2027)", () => {
    expect(personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 35500 }, S2027).procent).toBe(100);
    expect(personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 100800 }, S2027).procent).toBe(0);
    expect(personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 100800 }, S2027).nulVed).toBe(100800);
    expect(personligTillaegsprocent({ samliv: "samlevende", egenAndenIndkomst: 201900 }, S2027).procent).toBe(0);
    expect(personligTillaegsprocent({ samliv: "samlevende", egenAndenIndkomst: 0 }, S2027).nulVed).toBe(201900);
  });

  it("og ved 2026-grænserne 99.200 / 198.800 kr.", () => {
    expect(personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 0 }, S2026).nulVed).toBe(99200);
    expect(personligTillaegsprocent({ samliv: "samlevende", egenAndenIndkomst: 0 }, S2026).nulVed).toBe(198800);
  });

  it("går aldrig under 0 %", () => {
    expect(personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 900000 }, S2027).procent).toBe(0);
  });

  it("tæller kun egen arbejdsindkomst over bundfradraget på 122.004 kr.", () => {
    const uden = personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 40000, egenArbejdsindkomst: 122004 }, S2027);
    expect(uden.arbejdsindkomstMedtaget).toBe(0);
    expect(uden.indkomstGrundlag).toBe(40000);
    const med = personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 40000, egenArbejdsindkomst: 150000 }, S2027);
    expect(med.arbejdsindkomstMedtaget).toBe(27996);
    // 40.000 + 27.996 - 35.500 = 32.496; / 653 = 49,8 -> 50.
    expect(med.procent).toBe(50);
  });

  it("ignorerer samleverens indkomst for enlige", () => {
    const r = personligTillaegsprocent({ samliv: "enlig", egenAndenIndkomst: 0, samleverAndenIndkomst: 500000 }, S2027);
    expect(r.procent).toBe(100);
  });
});

describe("beregnAeldrecheck", () => {
  it("giver hele beløbet ved 100 % og lav formue", () => {
    const r = beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: 20000, formue: 50000 }, S2027);
    expect(r.beloeb).toBe(27700);
    expect(r.udenBeloeb).toBeNull();
    expect(r.helbredstillaegDaekning).toBeCloseTo(0.85);
  });

  it("skalerer med tillægsprocenten (borger.dk's 73 %, 2026)", () => {
    const r = beregnAeldrecheck({ samliv: "samlevende", egenAndenIndkomst: 105000, formue: 0 }, S2026);
    expect(r.tillaegsprocent.procent).toBe(73);
    expect(r.beloeb).toBe(19637);
    expect(r.helbredstillaegDaekning).toBeCloseTo(0.6205);
  });

  it("giver ældrecheck ved formue lig grænsen, men ikke en krone over", () => {
    expect(beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: 0, formue: 108000 }, S2026).beloeb).toBe(26900);
    const over = beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: 0, formue: 108001 }, S2026);
    expect(over.beloeb).toBe(0);
    expect(over.udenBeloeb).toBe("formue");
    expect(over.helbredstillaegDaekning).toBe(0);
  });

  it("følger årets formuegrænse: 110.000 kr. er for meget i 2026, men ikke i 2027", () => {
    expect(beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: 0, formue: 110000 }, S2026).udenBeloeb).toBe("formue");
    expect(beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: 0, formue: 110000 }, S2027).beloeb).toBe(27700);
    // Helbredstillægget følger sin egen grænse i satsfilen, ikke ældrecheckens.
    const lavere: PensionstillaegSatser = {
      ...S2027,
      helbredstillaeg: { ...S2027.helbredstillaeg, formuegraense: 108000 },
    };
    const mellem = beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: 0, formue: 108001 }, lavere);
    expect(mellem.beloeb).toBe(27700);
    expect(mellem.helbredstillaegDaekning).toBe(0);
  });

  it("giver intet, når tillægsprocenten er 0", () => {
    const r = beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: 120000, formue: 0 }, S2027);
    expect(r.beloeb).toBe(0);
    expect(r.udenBeloeb).toBe("indkomst");
  });

  it("udbetaler ikke beløb under 200 kr.", () => {
    const lille: PensionstillaegSatser = { ...S2027, aeldrecheck: { ...S2027.aeldrecheck, maksBeloeb: 15000 } };
    // 1 % af 15.000 = 150 kr.
    const r = beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: 35500 + 99 * 653, formue: 0 }, lille);
    expect(r.tillaegsprocent.procent).toBe(1);
    expect(r.beregnet).toBe(150);
    expect(r.beloeb).toBe(0);
    expect(r.udenBeloeb).toBe("under-mindste");
  });

  it("behandler negativ og ugyldig formue og indkomst som nul", () => {
    const r = beregnAeldrecheck({ samliv: "enlig", egenAndenIndkomst: Number.NaN, formue: -5 }, S2027);
    expect(r.beloeb).toBe(27700);
  });
});
