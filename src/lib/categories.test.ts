import { afterAll, describe, test, expect, vi } from "vitest";
import { getCategoryBySlug, getBeregnereByCategoryName, getAllCategorySlugs, categories, beregnere } from "./categories";

// The amounts below are the 2026 rates; aarsskifte.test.tsx covers the switch to 2027.
vi.hoisted(() => vi.stubEnv("SATS_DATO", "2026-12-31"));
afterAll(() => {
  vi.unstubAllEnvs();
});

describe("getCategoryBySlug", () => {
  test("returns category for known slug", () => {
    const cat = getCategoryBySlug("oekonomi");
    expect(cat).toBeDefined();
    expect(cat!.slug).toBe("oekonomi");
    expect(cat!.name).toBeTruthy();
    expect(cat!.title).toBeTruthy();
  });

  test("returns undefined for unknown slug", () => {
    expect(getCategoryBySlug("nonexistent")).toBeUndefined();
  });

  test("all categories have required fields", () => {
    for (const cat of categories) {
      expect(cat.slug, `category missing slug`).toBeTruthy();
      expect(cat.name, `${cat.slug} missing name`).toBeTruthy();
      expect(cat.title, `${cat.slug} missing title`).toBeTruthy();
      expect(cat.metaDescription, `${cat.slug} missing metaDescription`).toBeTruthy();
      expect(cat.faqItems.length, `${cat.slug} has no FAQ items`).toBeGreaterThan(0);
    }
  });
});

describe("getBeregnereByCategoryName", () => {
  test("returns beregnere for known category", () => {
    const result = getBeregnereByCategoryName("Økonomi");
    expect(result.length).toBeGreaterThan(0);
  });

  test("returns empty array for unknown category", () => {
    expect(getBeregnereByCategoryName("Nonexistent")).toEqual([]);
  });

  test("all beregnere have required fields", () => {
    for (const b of beregnere) {
      expect(b.title, `beregner missing title`).toBeTruthy();
      expect(b.href, `${b.title} missing href`).toMatch(/^\//);
      expect(b.category, `${b.title} missing category`).toBeTruthy();
    }
  });

  test("keeps BMI category copy adult-oriented", () => {
    const bmi = getBeregnereByCategoryName("Sundhed", "da").find((item) => item.href === "/bmi");
    const health = getCategoryBySlug("sundhed");

    expect(bmi?.description).toMatch(/voksne/);
    expect(health?.description).toMatch(/BMI for voksne/);
    expect(health?.faqItems[0].answer).toMatch(/percentil/);
  });
});

describe("getAllCategorySlugs", () => {
  test("returns non-empty array", () => {
    const slugs = getAllCategorySlugs();
    expect(slugs.length).toBeGreaterThan(5);
  });

  test("all slugs are unique", () => {
    const slugs = getAllCategorySlugs();
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  test("includes expected categories", () => {
    const slugs = getAllCategorySlugs();
    expect(slugs).toContain("oekonomi");
    expect(slugs).toContain("bolig");
    expect(slugs).toContain("sundhed");
  });
});

describe("familie-FAQ", () => {
  test("skriver 2026-satserne for børne- og ungeydelse", () => {
    const svar = getCategoryBySlug("familie")!.faqItems!.find((f) =>
      f.question.includes("børnepenge"),
    )!.answer;
    // svmn.dk, Børne- og ungeydelsesloven (2026). De gamle tal var 4.596/3.636/2.862.
    expect(svar).toContain("5.370 kr/kvartal");
    expect(svar).toContain("4.248 kr/kvartal");
    expect(svar).toContain("3.342 kr/kvartal");
    expect(svar).not.toContain("4.596");
  });
});
