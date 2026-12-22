import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { getLocale } from "@/lib/get-locale";
import { RelatedCalculators } from "./RelatedCalculators";

vi.mock("@/lib/get-locale", () => ({ getLocale: vi.fn() }));

describe("RelatedCalculators", () => {
  beforeEach(() => {
    vi.mocked(getLocale).mockResolvedValue("da");
  });

  test("links back to the unit pair pages that link to the page", async () => {
    const html = renderToStaticMarkup(await RelatedCalculators({ current: "/temperatur" }));
    expect(html).toContain("Omregn direkte");
    expect(html).toContain('href="/omregn/fahrenheit-til-celsius"');
    expect(html).toContain('href="/omregn/celsius-til-fahrenheit"');
  });

  test("shows no pair links on a page no pair links to", async () => {
    const html = renderToStaticMarkup(await RelatedCalculators({ current: "/procent" }));
    expect(html).not.toContain("Omregn direkte");
  });

  test("leaves the other locale unchanged, since /omregn is Danish only", async () => {
    vi.mocked(getLocale).mockResolvedValue("se");
    const html = renderToStaticMarkup(await RelatedCalculators({ current: "/temperatur" }));
    expect(html).not.toContain("/omregn/");
  });
});
