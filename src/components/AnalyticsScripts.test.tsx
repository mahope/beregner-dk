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
  it("leaves the frozen Swedish site exactly as before (Plausible plus Umami)", () => {
    expect(render("beraknare.se")).toBe(
      '<script defer="" data-domain="beraknare.se" src="https://analytics.holstjensen.eu/js/script.js"></script>' +
        '<script data-next-script="" src="https://stats.mahoje.dk/s.js" data-website-id="d10e4474-6a54-4206-a5d0-5211a3249693"' +
        ' data-exclude-search="true" data-exclude-hash="true" strategy="afterInteractive"></script>',
    );
  });

  it("loads no Plausible on the Danish site", () => {
    const html = render("minberegner.dk");
    expect(html).not.toContain("holstjensen");
    expect(html).not.toContain("plausible");
    expect(html.match(/<script/g)).toHaveLength(1);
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
