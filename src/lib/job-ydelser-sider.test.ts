import { describe, expect, test } from "vitest";
import { AKTIVT_AAR } from "./aktivt-aar";
import { getRelatedCalculators, isCalculatorAvailable } from "./calculator-list";
import { getBeregnereByCategoryName } from "./categories";
import { JOB_YDELSER_SIDER, jobYdelserTal } from "./job-ydelser-sider";
import { getAvailableSlugs, getPageData } from "./page-data";
import { buildSearchIndex } from "./search-index";

const SLUGS = ["opsigelsesvarsel", "fratraedelsesgodtgoerelse", "fleksjob", "foertidspension", "tidlig-pension"];

describe("de fem job- og ydelsessider", () => {
  test.each(SLUGS)("%s: title under 60 tegn og description under 155 tegn", (slug) => {
    const p = getPageData(slug, "da")!;
    expect(p, slug).toBeDefined();
    expect(p.metaTitle.length, p.metaTitle).toBeLessThan(60);
    expect(p.metaDescription.length, p.metaDescription).toBeLessThan(155);
    expect(p.faqItems.length).toBeGreaterThanOrEqual(5);
  });

  test.each(SLUGS)("%s: findes kun på dansk og er i beregnerlisten, kategorien og søgningen", (slug) => {
    expect(getAvailableSlugs("da")).toContain(slug);
    expect(getPageData(slug, "se")).toBeUndefined();
    expect(isCalculatorAvailable(`/${slug}`, "da")).toBe(true);
    expect(isCalculatorAvailable(`/${slug}`, "se")).toBe(false);
    expect(getBeregnereByCategoryName("Økonomi").map((b) => b.href)).toContain(`/${slug}`);
    expect(buildSearchIndex("da").map((i) => i.href)).toContain(`/${slug}`);
  });

  test("siderne linker til hinanden og til folkepension, dagpenge og løn efter skat", () => {
    const rel = (href: string) => getRelatedCalculators(href, "da").map((c) => c.href);
    expect(rel("/opsigelsesvarsel")).toEqual(expect.arrayContaining(["/fratraedelsesgodtgoerelse", "/dagpenge", "/loen-efter-skat"]));
    expect(rel("/fratraedelsesgodtgoerelse")).toContain("/opsigelsesvarsel");
    expect(rel("/tidlig-pension")).toEqual(expect.arrayContaining(["/pensionsalder", "/pension"]));
    expect(rel("/foertidspension")).toContain("/pension");
    // Begge veje: de eksisterende sider peger på de nye.
    expect(rel("/dagpenge")).toContain("/opsigelsesvarsel");
    expect(rel("/pensionsalder")).toContain("/tidlig-pension");
    expect(rel("/pension")).toEqual(expect.arrayContaining(["/tidlig-pension", "/foertidspension"]));
  });

  test("tallene i teksten kommer fra satsfilen for det viste år", () => {
    const t = jobYdelserTal(AKTIVT_AAR);
    const fp = getPageData("foertidspension", "da")!;
    expect(fp.metaDescription).toContain((t.fp.fuldEnlig / 12).toLocaleString("da-DK"));
    const tp = getPageData("tidlig-pension", "da")!;
    expect(tp.metaDescription).toContain(t.tp.maanedsbeloeb.toLocaleString("da-DK"));
    const fj = getPageData("fleksjob", "da")!;
    expect(fj.metaDescription).toContain(t.fj.maksTilskudMaaned.toLocaleString("da-DK"));
  });

  test("2026 og 2027 giver forskellige tal på førtidspension og tidlig pension", () => {
    expect(jobYdelserTal(2026).fpEnligMaaned).toBe(22_053);
    expect(jobYdelserTal(2027).fpEnligMaaned).toBe(22_527);
    expect(jobYdelserTal(2027).fj.loenindtaegtsGraense).toBe(18_131);
    expect(jobYdelserTal(2027).fjMarkering).toBe("");
    expect(jobYdelserTal(2026).fjMarkering).toBe("");
  });

  test("modulet eksporterer præcis de fem sider", () => {
    expect(Object.keys(JOB_YDELSER_SIDER).sort()).toEqual([...SLUGS].sort());
  });
});
