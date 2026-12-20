import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { getDomainConfig } from "@/lib/domain-config";
import { AnalyticsScripts, umamiTag } from "./AnalyticsScripts";

// next/script renders nothing outside Next; render its props so they can be compared.
vi.mock("next/script", () => ({
  default: (props: Record<string, unknown>) => <script data-next-script="" {...props} />,
}));

const render = (host: string) => renderToStaticMarkup(<AnalyticsScripts domainConfig={getDomainConfig(host)} />);

describe("AnalyticsScripts", () => {
  it("loads Umami on the Swedish site, with its own website id, the production hostnames and the scrub hook", () => {
    const html = render("beraknare.se");
    expect(html).toContain('src="https://stats.mahoje.dk/s.js"');
    expect(html).toContain('data-website-id="d10e4474-6a54-4206-a5d0-5211a3249693"');
    expect(html).toContain('data-domains="beraknare.se,www.beraknare.se"');
    expect(html).toContain('data-before-send="umamiBeforeSend"');
    expect(html).toContain('strategy="afterInteractive"');
    // The hook is defined by an inline script that comes before the tracker.
    expect(html.indexOf("window.umamiBeforeSend")).toBeGreaterThan(-1);
    expect(html.indexOf("window.umamiBeforeSend")).toBeLessThan(html.indexOf("stats.mahoje.dk/s.js"));
    expect(html).not.toMatch(/data-(distinct-id|errors|fetch-credentials|performance)/);
  });

  it("loads only the Umami tracker, no other analytics host, on every locale", () => {
    for (const host of ["minberegner.dk", "beraknare.se", "beregner.no"]) {
      const html = render(host);
      expect(html).not.toContain("holstjensen");
      expect(html).not.toContain("data-domain=");
      expect(html).not.toMatch(/plausible/i);
      expect(html.match(/src="https:\/\/[^"]+"/g) ?? []).toEqual(
        host === "beregner.no" ? [] : ['src="https://stats.mahoje.dk/s.js"'],
      );
    }
  });

  it("does not measure the hidden Norwegian domain, which has no Umami website yet", () => {
    expect(render("beregner.no")).toBe("");
  });

  it("loads Umami afterInteractive with the cookieless, filtered setup", () => {
    const html = render("minberegner.dk");
    expect(html).toContain('src="https://stats.mahoje.dk/s.js"');
    expect(html).toContain('data-website-id="961644ef-839c-432c-bfd9-c4ad125c2ecc"');
    expect(html).toContain('data-domains="minberegner.dk,www.minberegner.dk"');
    expect(html).toContain('data-exclude-search="true"');
    expect(html).toContain('data-exclude-hash="true"');
    expect(html).toContain('data-before-send="umamiBeforeSend"');
    expect(html).toContain('data-performance="true"');
    expect(html).toContain('strategy="afterInteractive"');
    // No ids and no error capture (errors go to fejlspor).
    expect(html).not.toMatch(/data-(distinct-id|errors|fetch-credentials)/);
  });

  it("renders nothing where there is no Umami website (localhost)", () => {
    expect(render("localhost")).toBe("");
  });

  it("tags the release with a short git SHA, and only that", () => {
    expect(umamiTag("95f5f87a1b2c3d")).toBe("95f5f87");
    expect(umamiTag("")).toBeUndefined();
    expect(umamiTag("main-build")).toBeUndefined();
    expect(umamiTag(undefined)).toBeUndefined();
  });
});
