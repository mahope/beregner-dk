import { describe, expect, test, vi } from "vitest";
import {
  ansaettelsestid,
  beregnOpsigelse,
  formatAnsaettelsestid,
  godtgoerelseMaanederFor,
  standardDatoIso,
} from "./opsigelse";

// Funktionærloven (LBK nr. 1002 af 24/8-2017) § 2, § 2 a og § 5, stk. 2.
const ag = (ansat: string, opsagt: string, ekstra: Partial<Parameters<typeof beregnOpsigelse>[0]> = {}) =>
  beregnOpsigelse({ ansat, opsagt, part: "arbejdsgiver", ...ekstra });

describe("arbejdsgiverens varsel (§ 2, stk. 2, 3 og 7)", () => {
  test("i de første 6 måneder: 1 måned til månedens udgang", () => {
    const r = ag("2020-01-01", "2020-05-15");
    expect(r?.varselMaaneder).toBe(1);
    expect(r?.fratraedelsesdato).toBe("2020-06-30");
    expect(r?.regel).toBe("foerste-6-maaneder");
  });

  test("1 måneds varsel må ikke føre fratræden ud over 6 måneder", () => {
    // Opsigelse 1/6 ville give fratræden 31/7, efter de første 6 måneder.
    const r = ag("2020-01-01", "2020-06-01");
    expect(r?.varselMaaneder).toBe(3);
    expect(r?.fratraedelsesdato).toBe("2020-09-30");
  });

  test("3 måneder, så længe fratræden ligger inden 3 års ansættelse", () => {
    const r = ag("2020-01-01", "2022-09-30");
    expect(r?.varselMaaneder).toBe(3);
    expect(r?.fratraedelsesdato).toBe("2022-12-31");
    expect(r?.naesteTrin).toEqual({ senesteOpsigelse: "2022-09-30", varselMaaneder: 4 });
  });

  test("efter 2 år og 9 måneder stiger varslet til 4 måneder", () => {
    const r = ag("2020-01-01", "2022-10-01");
    expect(r?.varselMaaneder).toBe(4);
    expect(r?.fratraedelsesdato).toBe("2023-02-28");
  });

  test("5 år og 8 måneder er grænsen mellem 4 og 5 måneder", () => {
    expect(ag("2020-01-01", "2025-08-31")?.fratraedelsesdato).toBe("2025-12-31");
    const r = ag("2020-01-01", "2025-09-30");
    expect(r?.varselMaaneder).toBe(5);
    expect(r?.fratraedelsesdato).toBe("2026-02-28");
  });

  test("8 år og 7 måneder er grænsen mellem 5 og 6 måneder", () => {
    expect(ag("2018-01-01", "2026-07-31")?.varselMaaneder).toBe(5);
    expect(ag("2018-01-01", "2026-08-01")?.varselMaaneder).toBe(6);
  });

  test("højst 6 måneder, og intet næste trin", () => {
    const r = ag("2010-01-01", "2026-11-29");
    expect(r?.varselMaaneder).toBe(6);
    expect(r?.fratraedelsesdato).toBe("2027-05-31");
    expect(r?.naesteTrin).toBeNull();
  });

  test("ansættelse midt i en måned flytter grænsen til den foregående månedsudgang", () => {
    // 3 år fra 15/3-2020 slutter 14/3-2023; sidste fratræden med 3 måneder er 28/2-2023.
    const r = ag("2020-03-15", "2022-11-30");
    expect(r?.fratraedelsesdato).toBe("2023-02-28");
    expect(r?.naesteTrin?.senesteOpsigelse).toBe("2022-11-30");
    expect(ag("2020-03-15", "2022-12-01")?.varselMaaneder).toBe(4);
  });
});

describe("undtagelser", () => {
  test("prøvetid: 14 dage, når fratræden ligger inden for de 3 måneder (§ 2, stk. 5)", () => {
    const r = ag("2026-09-01", "2026-10-10", { proevetid: true });
    expect(r?.varselDage).toBe(14);
    expect(r?.fratraedelsesdato).toBe("2026-10-24");
  });

  test("prøvetid: opsigelse inden prøvetidens udløb giver 14 dage, selv om fratræden falder efter", () => {
    // Prøvetiden slutter 30/11-2026; fratræden 9/12-2026 ligger efter, men varslet er stadig 14 dage.
    const r = ag("2026-09-01", "2026-11-25", { proevetid: true });
    expect(r?.regel).toBe("proevetid-arbejdsgiver");
    expect(r?.varselDage).toBe(14);
    expect(r?.fratraedelsesdato).toBe("2026-12-09");
  });

  test("prøvetid: opsigelse efter prøvetidens udløb giver det almindelige varsel", () => {
    const r = ag("2026-09-01", "2026-12-01", { proevetid: true });
    expect(r?.varselDage).toBeNull();
    expect(r?.varselMaaneder).toBe(1);
    expect(r?.fratraedelsesdato).toBe("2027-01-31");
  });

  test("120-dages-reglen: 1 måned til månedens udgang (§ 5, stk. 2)", () => {
    const r = ag("2015-03-01", "2026-11-10", { regel120: true });
    expect(r?.regel).toBe("regel-120");
    expect(r?.fratraedelsesdato).toBe("2026-12-31");
    expect(ag("2015-03-01", "2026-11-10")?.varselMaaneder).toBe(6);
  });

  test("funktionæren selv: 1 måned til månedens udgang (§ 2, stk. 6)", () => {
    const r = beregnOpsigelse({ ansat: "2015-03-01", opsagt: "2026-11-29", part: "medarbejder" });
    expect(r?.fratraedelsesdato).toBe("2026-12-31");
    expect(r?.godtgoerelseMaaneder).toBe(0);
  });

  test("funktionæren på prøve: loven kræver intet varsel", () => {
    const r = beregnOpsigelse({ ansat: "2026-10-01", opsagt: "2026-11-02", part: "medarbejder", proevetid: true });
    expect(r?.regel).toBe("proevetid-medarbejder");
    expect(r?.fratraedelsesdato).toBeNull();
  });

  test("ugyldige datoer giver intet resultat", () => {
    expect(ag("2026-11-29", "2026-11-01")).toBeNull();
    expect(ag("2026-02-30", "2026-11-01")).toBeNull();
  });
});

describe("fratrædelsesgodtgørelse (§ 2 a)", () => {
  test("ancienniteten tælles på fratrædelsesdagen, ikke opsigelsesdagen", () => {
    // 11 år og 8 måneder ved opsigelsen, 12 år og 3 måneder ved fratræden 28/2-2027.
    const r = ag("2014-12-01", "2026-08-15");
    expect(r?.tidVedOpsigelse).toEqual({ aar: 11, maaneder: 8 });
    expect(r?.fratraedelsesdato).toBe("2027-02-28");
    expect(r?.tidVedFratraeden).toEqual({ aar: 12, maaneder: 3 });
    expect(r?.godtgoerelseMaaneder).toBe(1);
  });

  test("12 år giver 1 måned, 17 år giver 3 måneder", () => {
    expect([11, 12, 16, 17, 30].map(godtgoerelseMaanederFor)).toEqual([0, 1, 1, 3, 3]);
  });
});

test("ansættelsestid regnes i hele måneder til og med dagen før", () => {
  expect(ansaettelsestid("2020-01-01", "2023-01-01")).toEqual({ aar: 3, maaneder: 0 });
  expect(ansaettelsestid("2020-01-15", "2020-02-14")).toEqual({ aar: 0, maaneder: 0 });
  expect(ansaettelsestid("2020-01-15", "2020-02-15")).toEqual({ aar: 0, maaneder: 1 });
  expect(formatAnsaettelsestid({ aar: 2, maaneder: 9 })).toBe("2 år og 9 måneder");
  expect(formatAnsaettelsestid({ aar: 1, maaneder: 0 })).toBe("1 år");
  expect(formatAnsaettelsestid({ aar: 0, maaneder: 1 })).toBe("1 måned");
});

test("standarddatoen er byggedatoen (SATS_DATO), så server og browser er enige", () => {
  vi.stubEnv("SATS_DATO", "2026-12-01");
  try {
    expect(standardDatoIso()).toBe("2026-12-01");
  } finally {
    vi.unstubAllEnvs();
  }
});
