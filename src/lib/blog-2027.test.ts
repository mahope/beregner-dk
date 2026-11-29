import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "@typescript/typescript6";
import { describe, expect, test } from "vitest";
import { buildSitemap } from "@/app/sitemap";
import { beregnFolkepension2026 } from "@/lib/folkepension";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import {
  arbejdsdageIAar,
  BLOG_AAR,
  EKSEMPLER,
  FORRIGE_AAR,
  forskelKr,
  friPerioder,
  inklemteDage,
  kommuneskatAendringer,
  koerselEksempel,
  kr,
  NYE,
  GAMLE,
  paaskedag,
  pct,
  procentpointMellem,
  skatEksempel,
  suEksempel,
  ugedagOgDato,
} from "./blog-2027";
import { BLOG_2027, blog2027, efterfoelgerFor } from "./blog-2027-meta";
import { BLOG_ARTIKLER, blogArtikel } from "./blog-artikler";
import { BEREGNER_ARTIKLER, beregnerForArtikler } from "./blog-kobling";

const ROOT = process.cwd();
const APP = join(ROOT, "src", "app");
const BLOG = join(APP, "blog");
const kilde = (sti: string) => readFileSync(sti, "utf8");
const side = (slug: string) => kilde(join(BLOG, slug, "page.tsx"));

const KENDTE_SLUGS = new Set(BLOG_ARTIKLER.map((a) => a.slug));

/**
 * Every digit a reader could see in a source file: string literals, template
 * text, JSX text and numeric literals. Import paths and `className` values are
 * code, not copy, and slugs/paths may carry a year, so those are skipped.
 */
function haandskrevneTal(fil: string, tekst: string): string[] {
  const sf = ts.createSourceFile(fil, tekst, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const fund: string[] = [];
  // Paths and URLs only: no spaces, and no digits in a query string.
  const sti = /^\/[a-z0-9\-/#]*$/;
  const url = /^https:\/\/[^\s?]+$/;
  const tilladt = (s: string) => KENDTE_SLUGS.has(s) || sti.test(s) || url.test(s);
  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) return;
    if (ts.isJsxAttribute(node) && ["className", "key"].includes(node.name.getText(sf))) return;
    const linje = () => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
    if (ts.isNumericLiteral(node)) {
      fund.push(`${fil}:${linje()} tal ${node.text}`);
    } else if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      const t = node.text;
      if (/\d/.test(t) && !tilladt(t)) fund.push(`${fil}:${linje()} "${t.trim().slice(0, 60)}"`);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return fund;
}

describe("the eight 2027 articles", () => {
  test("there are eight, each with a page and a date", () => {
    expect(BLOG_2027).toHaveLength(8);
    for (const i of BLOG_2027) {
      expect(existsSync(join(BLOG, i.slug, "page.tsx")), i.slug).toBe(true);
      expect(blogArtikel(i.slug).publiceret, i.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  test("titles are under 60 characters and descriptions under 155", () => {
    for (const i of BLOG_2027) {
      expect(i.titel.length, `${i.slug}: "${i.titel}"`).toBeLessThan(60);
      expect(i.beskrivelse.length, `${i.slug}: "${i.beskrivelse}"`).toBeLessThan(155);
      expect(i.titel, i.slug).toContain(String(BLOG_AAR));
    }
  });

  test("titles and H1s are unique", () => {
    expect(new Set(BLOG_2027.map((i) => i.titel)).size).toBe(BLOG_2027.length);
    expect(new Set(BLOG_2027.map((i) => i.h1)).size).toBe(BLOG_2027.length);
  });

  test("the page renders its metadata from blog-2027-meta.ts", () => {
    for (const i of BLOG_2027) {
      const src = side(i.slug);
      expect(src, i.slug).toContain(`const SLUG = "${i.slug}"`);
      expect(src, i.slug).toContain("blog2027Metadata(SLUG)");
      expect(src, i.slug).toContain("<Artikel2027");
    }
  });

  /**
   * The rule of the job: no number is written by hand in the articles. A test
   * that finds nothing must prove it can find something, so the scanner first
   * runs on a fixture with one of each kind of digit.
   */
  test("the digit scanner catches every way a number can be written", () => {
    const fixture = [
      'const a = "Satsen er 2,44 kr.";',
      // biome-ignore lint/suspicious/noTemplateCurlyInString: the fixture is source code with a template literal in it
      "const b = `Grænsen er ${x} og 12 km`;",
      "const c = <p>Fra 1. januar</p>;",
      "const d = x * 12;",
      'const e = <div className="mt-2">ok</div>;',
      'import f from "@/lib/satser-2026";',
      'const g = "/blog/su-2027-satser-og-regler";',
      'const h = "/ 12 måneder";',
      'const i = "https://example.dk/?beloeb=1000";',
    ].join("\n");
    const fund = haandskrevneTal("fixture.tsx", fixture);
    expect(fund).toHaveLength(6);
  });

  test("no article page writes a number by hand", () => {
    const fund = BLOG_2027.flatMap((i) => haandskrevneTal(`blog/${i.slug}/page.tsx`, side(i.slug)));
    expect(fund).toEqual([]);
  });

  test("the titles and descriptions are built without hand-written numbers too", () => {
    const fil = join(ROOT, "src", "lib", "blog-2027-meta.ts");
    expect(haandskrevneTal("blog-2027-meta.ts", kilde(fil))).toEqual([]);
  });

  test("provisional rates carry the same marker as the calculators", () => {
    expect(side("skat-2027-personfradrag-og-graenser")).toContain('foreloebig("skat.mellemskatGraense")');
    expect(side("su-2027-satser-og-regler")).toContain('foreloebig("su.loan.afterGraduationRate")');
    // The marker only means something while the rate is provisional.
    expect(NYE.foreloebige.map((f) => f.sti)).toContain("skat.mellemskatGraense");
  });
});

describe("links both ways", () => {
  test("each article sends the reader to its calculator with the year preselected", () => {
    for (const i of BLOG_2027) {
      const src = side(i.slug);
      expect(src, `${i.slug} -> ${i.beregner}`).toContain(`href="${i.beregner}"`);
      const cta = src.slice(src.indexOf("<NaesteSkridt"));
      expect(cta, i.slug).toMatch(new RegExp(`^<NaesteSkridt\\s+href="${i.beregner}"`));
      expect(existsSync(join(APP, i.beregner, "page.tsx")), i.beregner).toBe(true);
    }
  });

  test("calculators with a year selector get ?aar= on the button", () => {
    const medVaelger = BLOG_2027.filter((i) => i.beregner !== "/helligdage");
    for (const i of medVaelger) {
      expect(side(i.slug), i.slug).toMatch(/<NaesteSkridt[\s\S]*?aar=\{BLOG_AAR\}/);
    }
  });

  test("each calculator links back through blog-kobling.ts and renders the block", () => {
    for (const i of BLOG_2027) {
      expect(beregnerForArtikler(i.slug), i.slug).toBe(i.beregner);
      expect(BEREGNER_ARTIKLER[i.beregner].map((k) => k.slug), i.beregner).toContain(i.slug);
      const beregnerSide = kilde(join(APP, i.beregner, "page.tsx"));
      expect(beregnerSide, i.beregner).toContain(`<RelateredeArtikler current="${i.beregner}"`);
    }
  });

  test("each article links to two or three related articles that exist", () => {
    for (const i of BLOG_2027) {
      expect(i.relaterede.length, i.slug).toBeGreaterThanOrEqual(2);
      expect(i.relaterede.length, i.slug).toBeLessThanOrEqual(3);
      for (const r of i.relaterede) {
        expect(r.slug, i.slug).not.toBe(i.slug);
        expect(existsSync(join(BLOG, r.slug, "page.tsx")), `${i.slug} -> ${r.slug}`).toBe(true);
      }
    }
  });

  test("the 2026 article on the same topic points to the 2027 article at the top", () => {
    const medForgaenger = BLOG_2027.filter((i) => i.forgaenger);
    expect(medForgaenger.length).toBeGreaterThanOrEqual(4);
    for (const i of medForgaenger) {
      const gammel = side(i.forgaenger as string);
      const note = gammel.indexOf(`<NyereUdgave slug="${i.forgaenger}"`);
      expect(note, i.forgaenger).toBeGreaterThan(-1);
      expect(note, `${i.forgaenger}: noten skal stå før artiklen`).toBeLessThan(gammel.indexOf("<article"));
      expect(efterfoelgerFor(i.forgaenger as string)?.slug).toBe(i.slug);
    }
  });
});

describe("sitemap and blog index", () => {
  test("every 2027 article is in the Danish sitemap", () => {
    const dc = getDomainConfigByLocale("da");
    const urls = new Set(buildSitemap(dc).map((e) => e.url));
    for (const i of BLOG_2027) {
      expect(urls.has(`${dc.baseUrl}/blog/${i.slug}`), i.slug).toBe(true);
    }
  });

  test("no 2027 article is in the frozen Swedish sitemap", () => {
    const dc = getDomainConfigByLocale("se");
    const urls = buildSitemap(dc).map((e) => e.url);
    for (const i of BLOG_2027) {
      expect(urls.some((u) => u.endsWith(`/blog/${i.slug}`)), i.slug).toBe(false);
    }
  });

  test("the blog index lists the 2027 articles from the same meta", () => {
    const index = kilde(join(BLOG, "page.tsx"));
    expect(index).toContain("...artikler2027");
    expect(index).toContain('from "@/lib/blog-2027-meta"');
  });
});

describe("the examples use the calculators' own functions", () => {
  /**
   * Each example must give a different number with last year's rates;
   * otherwise a wrong year in the article would pass unnoticed.
   */
  test("folkepension: the example income is above the limit and changes with the year", () => {
    const input = { samliv: "enlig" as const, aarligIndkomst: EKSEMPLER.folkepension.enligIndkomst, samleverErPensionist: false };
    const ny = beregnFolkepension2026(input, NYE.folkepension);
    const gl = beregnFolkepension2026(input, GAMLE.folkepension);
    expect(ny.nedsatMed).toBeGreaterThan(0);
    expect(ny.bortfaldet).toBe(false);
    expect(ny.iAlt).not.toBe(gl.iAlt);
    // Hand check: (150.000 - 100.800) × 30,9 % / 12 = 1.266,85 kr. a month.
    expect(ny.nedsatMed).toBeCloseTo(((150_000 - 100_800) * 0.309) / 12, 2);
  });

  test("skat: more paid out for the same salary in 2027, and the high salary pays topskat", () => {
    const ny = skatEksempel(EKSEMPLER.skat.bruttoloen, NYE.skat);
    const gl = skatEksempel(EKSEMPLER.skat.bruttoloen, GAMLE.skat);
    expect(ny.nettoAar).toBeGreaterThan(gl.nettoAar);
    expect(ny.nettoMaaned).toBeCloseTo(ny.nettoAar / 12, 6);
    const hoej = skatEksempel(EKSEMPLER.skat.hoejLoen, NYE.skat);
    expect(hoej.betalerTopskat).toBe(true);
    expect(hoej.mellemOgTop).toBeLessThan(skatEksempel(EKSEMPLER.skat.hoejLoen, GAMLE.skat).mellemOgTop);
  });

  test("kørselsfradrag: 60 km a day gives (60 - 24) × rate × days, lower in 2027", () => {
    const ny = koerselEksempel(EKSEMPLER.koersel.kmPerDag, EKSEMPLER.skat.bruttoloen, BLOG_AAR);
    const gl = koerselEksempel(EKSEMPLER.koersel.kmPerDag, EKSEMPLER.skat.bruttoloen, FORRIGE_AAR);
    expect(ny.fradraegPerAar).toBeCloseTo((60 - 24) * 2.44 * 216, 6);
    expect(gl.fradraegPerAar).toBeCloseTo((60 - 24) * 3.17 * 216, 6);
    expect(ny.ekstraFradragPerAar).toBe(0);
    const lav = koerselEksempel(EKSEMPLER.koersel.kmPerDag, EKSEMPLER.koersel.indkomst, BLOG_AAR);
    expect(lav.ekstraFradragPerAar).toBeGreaterThan(0);
  });

  test("SU: the example job stays under the fribeløb", () => {
    const ny = suEksempel(BLOG_AAR);
    expect(ny.tilbage).toBeGreaterThan(0);
    expect(ny.annualFreeAllowance).not.toBe(suEksempel(FORRIGE_AAR).annualFreeAllowance);
  });

  test("kommuneskat changes split into rises and cuts", () => {
    const { alle, stigninger, fald } = kommuneskatAendringer(NYE);
    expect(stigninger.length + fald.length).toBe(alle.length);
    expect(stigninger.map((k) => k.navn)).toContain("Hørsholm");
    expect(fald.map((k) => k.navn)).toContain("Gentofte");
  });
});

describe("holidays", () => {
  test("Easter Sunday 2027 is 28 March", () => {
    expect(ugedagOgDato(paaskedag(2027))).toBe("søndag 28. marts 2027");
  });

  test("the Friday after Ascension Day is a squeezed day", () => {
    const fund = inklemteDage(2027).map((d) => ugedagOgDato(d));
    expect(fund).toContain("fredag 7. maj 2027");
    for (const d of inklemteDage(2027)) expect([1, 2, 3, 4, 5]).toContain(d.getDay());
  });

  test("three feriedage before Maundy Thursday give ten days off at Easter 2027", () => {
    const [paaske, himmelfart, jul] = friPerioder(2027);
    expect(paaske.periode.feriedage).toBe(3);
    expect(paaske.periode.dage).toBe(10);
    expect(ugedagOgDato(paaske.periode.fra)).toBe("lørdag 20. marts 2027");
    expect(ugedagOgDato(paaske.periode.til)).toBe("mandag 29. marts 2027");
    expect(himmelfart.periode.feriedage).toBe(4);
    // 24/12-2027 is a Friday and nytårsaften a Friday: four feriedage give 24/12 to 2/1.
    expect(jul.periode.feriedage).toBe(4);
    expect(ugedagOgDato(jul.periode.fra)).toBe("fredag 24. december 2027");
    expect(ugedagOgDato(jul.periode.til)).toBe("søndag 2. januar 2028");
  });

  test("the working-day count differs between the two years", () => {
    expect(arbejdsdageIAar(2027)).not.toBe(arbejdsdageIAar(2026));
    expect(arbejdsdageIAar(2027)).toBeGreaterThan(240);
  });
});

describe("formatting", () => {
  test("Danish separators and signs", () => {
    expect(kr(16672)).toBe("16.672 kr.");
    expect(kr(2.44, 2)).toBe("2,44 kr.");
    expect(pct(0.1201)).toBe("12,01 %");
    expect(pct(0.08)).toBe("8 %");
    expect(forskelKr(16672, 16273)).toBe("+399 kr.");
    expect(forskelKr(2.44, 3.17, 2)).toBe("−0,73 kr.");
    expect(forskelKr(5, 5)).toBe("uændret");
    expect(procentpointMellem(0.25067, 0.25049)).toBe("+0,02 procentpoint");
  });

  test("the meta helper resolves every slug and rejects an unknown one", () => {
    for (const i of BLOG_2027) expect(blog2027(i.slug)).toBe(i);
    expect(() => blog2027("findes-ikke")).toThrow();
  });
});
