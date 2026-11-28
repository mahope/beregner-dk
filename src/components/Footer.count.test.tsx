import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getFooterCategories } from "@/lib/footer-data";
import { getHomeCalculatorCount } from "@/lib/home-data";
import { getCurrentDomainConfig, getLocale } from "@/lib/get-locale";
import Footer from "./Footer";

vi.mock("@/lib/get-locale", () => ({ getLocale: vi.fn(), getCurrentDomainConfig: vi.fn() }));
vi.mock("./CookieConsent", () => ({ CookieSettingsButton: () => null }));

async function render(locale: "da" | "se") {
  vi.mocked(getLocale).mockResolvedValue(locale);
  vi.mocked(getCurrentDomainConfig).mockResolvedValue(getDomainConfigByLocale(locale));
  return renderToStaticMarkup(await Footer());
}

const shownCount = (html: string) => Number(html.match(/<strong[^>]*>(\d+)<\/strong>/)?.[1]);
const footerLinks = (locale: "da" | "se") =>
  getFooterCategories(locale).reduce((sum, cat) => sum + cat.links.length, 0);

describe("footer calculator count", () => {
  test("da shows every calculator, as the homepage does", async () => {
    const count = shownCount(await render("da"));
    expect(count).toBe(getHomeCalculatorCount("da"));
    // The footer only links a sample; the bug showed that sample's size.
    expect(count).toBeGreaterThan(footerLinks("da"));
  });

  test("the frozen locale keeps its old count", async () => {
    expect(shownCount(await render("se"))).toBe(footerLinks("se"));
  });
});
