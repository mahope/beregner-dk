import { afterEach, describe, expect, test, vi } from "vitest";
import { aarstalOvergang } from "./aarstal-overgang";
import { getPageData } from "./page-data";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

/** The Danish texts as they come out of a build on `byggedato`. */
async function sideBygget(slug: string, byggedato: string) {
  vi.stubEnv("SATS_DATO", byggedato);
  vi.resetModules();
  const { getPageData: hent } = await import("./page-data");
  return hent(slug, "da")!;
}

describe("årstal i titler i overgangen (issue #92)", () => {
  test("begge år nævnes frem til 15. januar, derefter kun det viste år", () => {
    expect(aarstalOvergang(new Date("2026-12-20T12:00:00Z"), 2027)).toBe("2026 og 2027");
    expect(aarstalOvergang(new Date("2027-01-15T12:00:00Z"), 2027)).toBe("2026 og 2027");
    expect(aarstalOvergang(new Date("2027-01-16T12:00:00Z"), 2027)).toBe("2027");
    expect(aarstalOvergang(new Date("2027-06-01T12:00:00Z"), 2027)).toBe("2027");
  });
});

describe("metatitler og -beskrivelser på de SEO-justerede sider (issue #92)", () => {
  const sider = ["su", "barselsdagpenge", "rentefradrag", "dato", "tidsberegner"];

  test.each(sider)("%s: title ≤ 60 tegn og description 70-160 tegn", (slug) => {
    const d = getPageData(slug, "da")!;
    expect(d.metaTitle.length, d.metaTitle).toBeLessThanOrEqual(60);
    expect(d.ogTitle).toBe(d.metaTitle);
    expect(d.metaDescription.length, d.metaDescription).toBeGreaterThanOrEqual(70);
    expect(d.metaDescription.length, d.metaDescription).toBeLessThanOrEqual(160);
  });

  test("/dato og /tidsberegner har de aftalte titler", () => {
    expect(getPageData("dato", "da")!.metaTitle).toBe("Dageberegner: dage mellem datoer og dage til jul");
    expect(getPageData("tidsberegner", "da")!.metaTitle).toBe("Tidsberegner: timer og minutter mellem klokkeslæt");
  });

  test.each([
    ["su", "SU-beregner"],
    ["barselsdagpenge", "Barselsdagpenge"],
    ["rentefradrag", "Rentefradrag"],
  ])("/%s: begge år i titlen til og med 15. januar, derefter kun det nye", async (slug, navn) => {
    for (const dato of ["2026-12-20", "2027-01-15"]) {
      expect((await sideBygget(slug, dato)).metaTitle).toContain(`${navn} 2026 og 2027:`);
    }
    expect((await sideBygget(slug, "2027-01-16")).metaTitle).toContain(`${navn} 2027:`);
  });

  test("/rentefradrag: beskrivelsen, som er sidens første afsnit, følger samme år", async () => {
    expect((await sideBygget("rentefradrag", "2026-12-20")).description).toContain("rentefradrag i 2026 og 2027");
    expect((await sideBygget("rentefradrag", "2027-01-16")).description).toContain("rentefradrag i 2027");
  });
});
