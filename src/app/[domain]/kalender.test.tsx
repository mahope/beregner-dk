/**
 * `/kalender` og `/kalender/[aar]`: siden skal vise de tal, `kalender.ts`
 * regner, kun på dansk, med én kanonisk URL pr. år.
 */
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getRouteDecision } from "@/lib/routing";
import { getRelatedCalculators, isCalculatorAvailable } from "@/lib/calculator-list";
import { KALENDER_AAR, kalenderFakta } from "@/lib/kalender";
import { kalenderFaq, kalenderMetaTekst } from "@/components/kalender/KalenderSide";
import { buildSitemap } from "../sitemap";
import KalenderAarPage, { generateMetadata as aarMetadata } from "./kalender/[aar]/page";
import { generateMetadata as kalenderMetadata } from "./kalender/page";
import * as kalenderPage from "./kalender/page";

vi.mock("@/components/Breadcrumbs", () => ({ default: () => null }));
vi.mock("@/components/RelatedCalculators", () => ({ default: () => null }));
vi.mock("@/lib/get-locale", () => ({ getCurrentDomainConfig: vi.fn(), getLocale: vi.fn(async () => "da") }));

const host = vi.hoisted(() => ({ locale: "da" as "da" | "se" }));
vi.mocked(getCurrentDomainConfig).mockImplementation(async () => getDomainConfigByLocale(host.locale));

async function side(aar: string): Promise<string> {
  host.locale = "da";
  return renderToStaticMarkup(await KalenderAarPage({ params: Promise.resolve({ aar }) }));
}

describe("kalendersiden", () => {
  test("viser året med ugenumre, helligdage og flagdage", async () => {
    const html = await side("2027");
    const f = kalenderFakta(2027);
    expect(html).toContain("Kalender 2027 med ugenumre");
    expect(html).toContain(`2027 har ${f.isoUger} uger og ${f.officielleHelligdage} helligdage`);
    expect(html).toContain('dateTime="2027-03-28"');
    // Datoteksten i månedsvisningens liste over mærkedage.
    expect(html).toMatch(/<time dateTime="2027-03-28"[^>]*>28\. marts<\/time>/);
    expect(html).toContain("Påskedag");
    expect(html).toContain("Dronning Marys fødselsdag");
    expect(html).toContain("Vinterferie (uge 7)");
    expect(html).toContain("varierer fra kommune til kommune");
    // Alle 365 dage står i årsoversigten (og igen i månedsvisningen).
    expect(html.match(/<time dateTime="2027-\d\d-\d\d"/g)?.length).toBeGreaterThanOrEqual(365 * 2);
    for (const href of ["/helligdage", "/ugenummer", "/dage-til"]) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).toContain('data-kalender-print-omraade=""');
    expect(html).not.toContain("—");
  });

  test("skelner år: 2026 har 53 uger, 2027 har 52", async () => {
    expect(await side("2026")).toContain("2026 har 53 uger");
    expect(await side("2027")).toContain("2027 har 52 uger");
  });

  test("FAQ'en regner sine tal", () => {
    const faq = kalenderFaq(2027).map((i) => `${i.question} ${i.answer}`).join(" ");
    expect(faq).toContain("Påskedag 2027 er søndag 28. marts 2027");
    expect(faq).toContain(`2027 har ${kalenderFakta(2027).arbejdsdage} arbejdsdage`);
    expect(faq).toContain("uge 7: lørdag 13. februar til søndag 21. februar 2027");
  });

  test("ukendte år giver 404", async () => {
    await expect(side("2031")).rejects.toThrow();
    await expect(side("abc")).rejects.toThrow();
  });
});

describe("ydelse", () => {
  test("/kalender caches og genopbygges som de andre dagssider", () => {
    expect(kalenderPage).toHaveProperty("revalidate", 300);
    expect(kalenderPage).not.toHaveProperty("dynamic");
  });

  test("gitteret er en klientkomponent, der kun henter typer fra kalender.ts", () => {
    // Værdier derfra trækker hele dage-til.ts med ud i browseren, og uden
    // "use client" ligger hver celles markup også i RSC-payloaden.
    const kilde = readFileSync("src/components/kalender/KalenderGitter.tsx", "utf8");
    expect(kilde).toMatch(/^"use client";/);
    // [^;] også over linjeskift, så flerlinjede imports fanges.
    expect(kilde).not.toMatch(/^import(?!\s+type\b)[^;]*?["']@\/lib\//m);
  });
});

describe("metadata og canonical", () => {
  test("titel og description er korte nok for hvert år", () => {
    for (const aar of KALENDER_AAR) {
      const { title, description } = kalenderMetaTekst(aar);
      expect(title).toContain(`Kalender ${aar}`);
      expect(title.length).toBeLessThan(60);
      expect(description.length).toBeLessThan(155);
    }
  });

  test("årssiden er sin egen canonical, og /kalender peger på det år den viser", async () => {
    host.locale = "da";
    const meta = await aarMetadata({ params: Promise.resolve({ aar: "2027" }) });
    expect(meta.alternates?.canonical).toBe("https://minberegner.dk/kalender/2027");
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(new Date("2026-11-30T23:00:00Z")); // 1. december dansk tid
      expect((await kalenderMetadata()).alternates?.canonical).toBe("https://minberegner.dk/kalender/2027");
      vi.setSystemTime(new Date("2026-11-30T22:00:00Z"));
      expect((await kalenderMetadata()).alternates?.canonical).toBe("https://minberegner.dk/kalender/2026");
    } finally {
      vi.useRealTimers();
    }
  });

  test("findes kun på dansk", async () => {
    host.locale = "se";
    const meta = await aarMetadata({ params: Promise.resolve({ aar: "2027" }) });
    expect(meta.robots).toEqual({ index: false, follow: false });
    host.locale = "da";
    expect(isCalculatorAvailable("/kalender", "se")).toBe(false);
    expect(getRouteDecision(getDomainConfigByLocale("se"), "/kalender/2027")).toEqual({ type: "not-found" });
    expect(getRouteDecision(getDomainConfigByLocale("da"), "/kalender/2027")).toEqual({ type: "allow" });
  });

  test("sitemap har årssiderne, men ikke /kalender", () => {
    const da = buildSitemap(getDomainConfigByLocale("da")).map((e) => e.url);
    for (const aar of KALENDER_AAR) expect(da).toContain(`https://minberegner.dk/kalender/${aar}`);
    expect(da).not.toContain("https://minberegner.dk/kalender");
    const se = buildSitemap(getDomainConfigByLocale("se")).map((e) => e.url);
    expect(se.some((u) => u.includes("/kalender"))).toBe(false);
  });

  test("relaterede links går begge veje mellem kalender og ugenummer", () => {
    expect(getRelatedCalculators("/ugenummer", "da").map((c) => c.href)).toContain("/kalender");
    expect(getRelatedCalculators("/kalender", "da").map((c) => c.href)).toContain("/ugenummer");
  });
});
