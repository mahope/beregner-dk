import { describe, expect, test } from "vitest";
import { isCalculatorAvailable, getRelatedCalculators } from "./calculator-list";
import { getBeregnereByCategoryName } from "./categories";
import { getNavigation } from "./navigation";
import { getPageData } from "./page-data";
import { DICE_FACTS, pct, regn, TILFAELDIG_PAGES } from "./page-data-tilfaeldig";
import { buildLightSearchIndex } from "./search-index-light";
import { getCalculatorSearchKeywords } from "./search-keywords";
import { buildSitemap } from "@/app/sitemap";
import { getDomainConfigByLocale } from "./domain-config";
import { TILFAELDIG_FAKTA } from "./tilfaeldig";

const SLUGS = ["lommeregner", "tilfaeldig", "lykkehjul", "plat-eller-krone", "terning", "lodtraekning"];

describe("sidedata for lommeregner og tilfældige værktøjer", () => {
  test.each(SLUGS)("%s har korte titler og beskrivelser", (slug) => {
    const data = getPageData(slug, "da")!;
    expect(data).toBeDefined();
    expect(data.slug).toBe(slug);
    expect(data.metaTitle.length).toBeLessThan(60);
    expect(data.metaDescription.length).toBeLessThan(155);
    expect(data.faqItems.length).toBeGreaterThanOrEqual(3);
    // House style: no em dashes in user-facing copy.
    const copy = [data.title, data.metaTitle, data.metaDescription, data.description, ...data.faqItems.flatMap((f) => [f.question, f.answer])];
    for (const text of copy) expect(text).not.toContain("—");
  });

  test.each(SLUGS)("%s findes kun på dansk", (slug) => {
    expect(isCalculatorAvailable(`/${slug}`, "da")).toBe(true);
    expect(isCalculatorAvailable(`/${slug}`, "se")).toBe(false);
    expect(isCalculatorAvailable(`/${slug}`, "no")).toBe(false);
    expect(getPageData(slug, "se")).toBeUndefined();
  });

  test("alle sider står i det danske sitemap og ikke i det svenske", () => {
    const da = getDomainConfigByLocale("da");
    const daUrls = buildSitemap(da).map((entry) => entry.url);
    for (const slug of SLUGS) expect(daUrls).toContain(`${da.baseUrl}/${slug}`);
    const se = getDomainConfigByLocale("se");
    const seUrls = buildSitemap(se).map((entry) => entry.url);
    for (const slug of SLUGS) expect(seUrls).not.toContain(`${se.baseUrl}/${slug}`);
  });

  test("alle sider er i søgningen med egne søgeord", () => {
    const hrefs = new Set(buildLightSearchIndex("da").map((item) => item.href));
    for (const slug of SLUGS) {
      expect(hrefs.has(`/${slug}`)).toBe(true);
      expect(getCalculatorSearchKeywords("da", `/${slug}`).length).toBeGreaterThan(0);
    }
    expect(buildLightSearchIndex("se").some((item) => item.href === "/lykkehjul")).toBe(false);
  });

  test("kategorier og navigation", () => {
    const hverdag = getBeregnereByCategoryName("Hverdag", "da").map((b) => b.href);
    for (const href of ["/tilfaeldig", "/lykkehjul", "/plat-eller-krone", "/terning", "/lodtraekning"]) {
      expect(hverdag).toContain(href);
    }
    expect(getBeregnereByCategoryName("Matematik", "da").map((b) => b.href)).toContain("/lommeregner");
    expect(getBeregnereByCategoryName("Hverdag", "se").map((b) => b.href)).not.toContain("/lykkehjul");
    const navHrefs = getNavigation("da").flatMap((item) => item.children?.map((c) => c.href) ?? []);
    expect(navHrefs).toContain("/lommeregner");
    expect(navHrefs).toContain("/tilfaeldig");
  });

  test("relaterede links går begge veje", () => {
    const related = (href: string) => getRelatedCalculators(href, "da").map((c) => c.href);
    expect(related("/lommeregner")).toContain("/brok");
    expect(related("/brok")).toContain("/lommeregner");
    expect(related("/gennemsnit")).toContain("/lommeregner");
    expect(related("/lodtraekning")).toContain("/del-regning");
    expect(related("/del-regning")).toContain("/lodtraekning");
    for (const tool of ["/lykkehjul", "/plat-eller-krone", "/terning", "/lodtraekning"]) {
      expect(related(tool)).toContain("/tilfaeldig");
      expect(related("/tilfaeldig")).toContain(tool);
    }
    // The frozen Swedish site never links to the Danish-only pages.
    expect(getRelatedCalculators("/brok", "se").map((c) => c.href)).not.toContain("/lommeregner");
  });
});

describe("tal i teksten kommer fra koden", () => {
  test("lommeregnerens eksempler er dem, lommeregneren selv giver", () => {
    const faq = TILFAELDIG_PAGES.lommeregner.faqItems.map((f) => f.answer).join(" ");
    expect(regn("200 + 10 %")).toBe("220");
    expect(regn("0,1+0,2")).toBe("0,3");
    expect(regn("-2^2")).toBe("−4");
    expect(faq).toContain("Det giver 220.");
    expect(faq).toContain("giver 0,3");
    expect(faq).toContain("−4");
  });

  test("et eksempel, der ikke kan regnes, stopper bygningen", () => {
    expect(() => regn("5/0")).toThrow();
  });

  test("terningernes tal", () => {
    expect(DICE_FACTS.TO_MEST.sum).toBe(7);
    expect(DICE_FACTS.TRE_MEST.map((r) => r.sum)).toEqual([10, 11]);
    expect(pct(DICE_FACTS.TO_MEST.probability)).toBe("16,7 %");
    expect(pct(DICE_FACTS.FIRE_SLAG_SEKSER)).toBe("51,8 %");
    expect(TILFAELDIG_PAGES.terning.metaDescription).toContain("7 mest sandsynlig: 16,7 %");
    expect(DICE_FACTS.TO_UDFALD).toBe(6 ** 2);
    expect(DICE_FACTS.TRE_UDFALD).toBe(6 ** 3);
    const faq = TILFAELDIG_PAGES.terning.faqItems.map((f) => f.answer).join(" ");
    expect(faq).toContain("af de 36 mulige måder");
    expect(faq).toContain("af de 216 mulige måder, så chancen er 12,5 %");
  });

  test("møntforsøget citeres fra faktaobjektet", () => {
    const answer = TILFAELDIG_PAGES["plat-eller-krone"].faqItems.map((f) => f.answer).join(" ");
    expect(answer).toContain("350.757");
    expect(answer).toContain("50,8 %");
    expect(TILFAELDIG_FAKTA.moentStudie.url).toMatch(/^https:\/\/arxiv\.org\//);
  });
});
