import { describe, expect, it } from "vitest";
import { taellArbejdsdage } from "./helligdage";
import {
  FLAGDAGE_SATS,
  KALENDER_AAR,
  flagdage,
  formatPeriode,
  helligdagePrimaertAar,
  kalenderAar,
  kalenderFakta,
  kalenderStandardAar,
  parseKalenderAar,
  skoleferier,
} from "./kalender";

describe("kalenderStandardAar", () => {
  it("viser indeværende år til og med 30. november i dansk tid", () => {
    // 22:59 UTC er 23:59 dansk vintertid den 30. november.
    expect(kalenderStandardAar(new Date("2026-11-30T22:59:00Z"))).toBe(2026);
  });

  it("skifter til næste år ved dansk midnat den 1. december, ikke ved UTC-midnat", () => {
    // 23:00 UTC den 30. november er 00:00 dansk tid den 1. december.
    expect(kalenderStandardAar(new Date("2026-11-30T23:00:00Z"))).toBe(2027);
    expect(kalenderStandardAar(new Date("2027-06-15T12:00:00Z"))).toBe(2027);
  });

  it("holder sig inden for de år, der har en side", () => {
    expect(kalenderStandardAar(new Date("2025-03-01T12:00:00Z"))).toBe(2026);
    expect(kalenderStandardAar(new Date("2031-03-01T12:00:00Z"))).toBe(2028);
  });
});

describe("helligdagePrimaertAar", () => {
  it("sætter næste år øverst fra 1. oktober i dansk tid", () => {
    expect(helligdagePrimaertAar(new Date("2026-09-30T21:59:00Z"))).toBe(2026);
    expect(helligdagePrimaertAar(new Date("2026-09-30T22:00:00Z"))).toBe(2027);
    expect(helligdagePrimaertAar(new Date("2027-01-10T12:00:00Z"))).toBe(2027);
  });
});

describe("parseKalenderAar", () => {
  it("godtager kun understøttede, firecifrede årstal", () => {
    expect(parseKalenderAar("2027")).toBe(2027);
    expect(parseKalenderAar("2025")).toBeNull();
    expect(parseKalenderAar("2027.0")).toBeNull();
    expect(parseKalenderAar("02027")).toBeNull();
    expect(parseKalenderAar("abcd")).toBeNull();
    expect(KALENDER_AAR).toEqual([2026, 2027, 2028]);
  });
});

describe("flagdage", () => {
  it("giver præcis Justitsministeriets liste for 2026", () => {
    // Afskrevet fra kilden 28/11-2026 (FLAGDAGE_SATS.source).
    expect(flagdage(2026).map((f) => f.iso)).toEqual([
      "2026-01-01", "2026-02-05", "2026-02-06", "2026-04-03", "2026-04-05",
      "2026-04-09", "2026-04-16", "2026-04-21", "2026-04-29", "2026-05-05",
      "2026-05-14", "2026-05-24", "2026-05-26", "2026-06-05", "2026-06-07",
      "2026-06-15", "2026-06-21", "2026-07-29", "2026-09-05", "2026-10-15",
      "2026-12-25",
    ]);
    expect(FLAGDAGE_SATS.verifiedAt).toBe("2026-11-28");
  });

  it("flytter de bevægelige flagdage med påsken", () => {
    const f2027 = flagdage(2027);
    expect(f2027.find((f) => f.navn === "Langfredag")?.iso).toBe("2027-03-26");
    expect(f2027.find((f) => f.navn === "Påskedag")?.iso).toBe("2027-03-28");
    expect(f2027.find((f) => f.navn === "Kristi himmelfartsdag")?.iso).toBe("2027-05-06");
    expect(f2027.find((f) => f.navn === "Pinsedag")?.iso).toBe("2027-05-16");
    // 2. påskedag og 2. pinsedag er ikke officielle flagdage.
    expect(f2027.some((f) => f.navn.startsWith("2."))).toBe(false);
  });

  it("flager på halv stang, når en kongelig fødselsdag er langfredag", () => {
    // Langfredag 2025 var 18. april, ingen fødselsdag. 21. april er langfredag
    // i 2079 (påskedag 23. april), og prinsesse Isabellas dag skal da på halv.
    const isabella = flagdage(2079).find((f) => f.navn === "Prinsesse Isabellas fødselsdag");
    expect(isabella?.iso).toBe("2079-04-21");
    expect(isabella?.note).toContain("halv stang");
    expect(flagdage(2027).find((f) => f.navn === "Prinsesse Isabellas fødselsdag")?.note).toBeUndefined();
  });
});

describe("skoleferier", () => {
  it("regner de typiske ferier for 2027", () => {
    const f = Object.fromEntries(skoleferier(2027).map((s) => [s.id, s]));
    expect(f.vinterferie).toMatchObject({ fra: "2027-02-13", til: "2027-02-21", uge: 7, grundlag: "typisk" });
    expect(f.paaskeferie).toMatchObject({ fra: "2027-03-20", til: "2027-03-29", uge: 12 });
    expect(f.sommerferie).toMatchObject({ fra: "2027-06-26", til: null, grundlag: "lov" });
    expect(f.efteraarsferie).toMatchObject({ fra: "2027-10-16", til: "2027-10-24", uge: 42 });
    expect(f.juleferie).toMatchObject({ fra: "2027-12-24", til: "2028-01-01" });
  });

  it("følger ISO-ugen, også når uge 1 starter i december", () => {
    // 2026: uge 1 starter mandag 29. december 2025, så uge 7 er 9.-13. februar.
    const v2026 = skoleferier(2026).find((s) => s.id === "vinterferie");
    expect(v2026).toMatchObject({ fra: "2026-02-07", til: "2026-02-15" });
    const v2028 = skoleferier(2028).find((s) => s.id === "vinterferie");
    expect(v2028).toMatchObject({ fra: "2028-02-12", til: "2028-02-20" });
  });
});

describe("kalenderAar", () => {
  it("lægger 1. januar 2027 i uge 53 og 4. januar i uge 1", () => {
    const januar = kalenderAar(2027)[0];
    expect(januar.uger[0].uge).toBe(53);
    expect(januar.uger[0].dage.slice(0, 4)).toEqual([null, null, null, null]);
    expect(januar.uger[0].dage[4]?.iso).toBe("2027-01-01");
    expect(januar.uger[1].uge).toBe(1);
    expect(januar.uger[1].dage[0]?.iso).toBe("2027-01-04");
  });

  it("har hver dag præcis én gang og markerer helligdage og flagdage", () => {
    const aar = kalenderAar(2027);
    const dage = aar.flatMap((m) => m.uger.flatMap((u) => u.dage)).filter((d) => d !== null);
    expect(dage).toHaveLength(365);
    const paaske = dage.find((d) => d.iso === "2027-03-28");
    expect(paaske).toMatchObject({ helligdag: "Påskedag", officielHelligdag: true, flagdag: "Påskedag", ugedag: 7 });
    const grundlov = dage.find((d) => d.iso === "2027-06-05");
    expect(grundlov).toMatchObject({ helligdag: "Grundlovsdag", officielHelligdag: false, flagdag: "Grundlovsdag", weekend: true });
    const anden = dage.find((d) => d.iso === "2027-03-29");
    expect(anden).toMatchObject({ helligdag: "2. påskedag", flagdag: null });
  });

  it("gentager ikke helligdagen, når en anden flagdag falder samme dag", () => {
    // 2028: påskedag er 16. april, Dronning Margrethes fødselsdag.
    const dage = kalenderAar(2028).flatMap((m) => m.uger.flatMap((u) => u.dage));
    const dag = dage.find((d) => d?.iso === "2028-04-16");
    expect(dag).toMatchObject({ helligdag: "Påskedag", flagdag: "Dronning Margrethes fødselsdag" });
  });

  it("har et skudårs 29. februar i 2028", () => {
    const februar = kalenderAar(2028)[1];
    const dage = februar.uger.flatMap((u) => u.dage).filter((d) => d !== null);
    expect(dage).toHaveLength(29);
  });
});

describe("kalenderFakta", () => {
  it("regner 2027's nøgletal", () => {
    expect(kalenderFakta(2027)).toMatchObject({
      dage: 365,
      skudaar: false,
      isoUger: 52,
      uge1Mandag: "2027-01-04",
      foersteJanuarUge: { uge: 53, isoAar: 2026 },
      foersteJanuarUgedag: "fredag",
      paaskedag: "2027-03-28",
      officielleHelligdage: 11,
      helligdagePaaHverdag: 6,
      flagdage: 21,
      arbejdsdage: 253,
    });
  });

  it("er enig med arbejdsdagsberegneren og skelner 2026 fra 2027", () => {
    for (const aar of KALENDER_AAR) {
      expect(kalenderFakta(aar).arbejdsdage).toBe(
        taellArbejdsdage(new Date(aar, 0, 1), new Date(aar, 11, 31), "da")
      );
    }
    expect(kalenderFakta(2026).isoUger).toBe(53);
    expect(kalenderFakta(2026).paaskedag).toBe("2026-04-05");
    expect(kalenderFakta(2028)).toMatchObject({ dage: 366, skudaar: true, paaskedag: "2028-04-16" });
  });
});

describe("formatPeriode", () => {
  it("skriver en periode på dansk", () => {
    expect(formatPeriode("2027-02-13", "2027-02-21")).toBe("lørdag 13. februar til søndag 21. februar 2027");
    expect(formatPeriode("2027-12-24", "2028-01-01")).toBe("fredag 24. december 2027 til lørdag 1. januar 2028");
    expect(formatPeriode("2027-06-26", null)).toBe("fra lørdag 26. juni 2027");
  });
});
