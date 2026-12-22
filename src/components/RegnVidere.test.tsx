import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { getRelatedCalculators, isCalculatorAvailable } from "@/lib/calculator-list";
import { REGN_VIDERE } from "@/lib/regn-videre";
import RegnVidere from "./RegnVidere";

describe("RegnVidere", () => {
  test.each(Object.keys(REGN_VIDERE))("%s: 3-4 links to Danish calculators, none repeated on the page", (side) => {
    const { links } = REGN_VIDERE[side];
    expect(links.length).toBeGreaterThanOrEqual(3);
    expect(links.length).toBeLessThanOrEqual(4);
    const kilde = readFileSync(`src/app/[domain]${side}/page.tsx`, "utf8");
    expect(kilde.match(/<RegnVidere /g)).toHaveLength(1);
    expect(kilde).toContain(`<RegnVidere current="${side}" />`);
    const naeste = [...kilde.matchAll(/\{ href: "([^"]+)", title:/g)].map((m) => m[1]);
    const relaterede = getRelatedCalculators(side, "da").map((c) => c.href);
    for (const { href } of links) {
      expect(isCalculatorAvailable(href, "da"), href).toBe(true);
      expect([side, ...naeste, ...relaterede]).not.toContain(href);
    }
  });

  test("renders the links in a labelled section, so clicks get zone regn-videre", () => {
    const html = renderToStaticMarkup(<RegnVidere current="/afstand-mellem-adresser" />);
    expect(html).toContain('<section aria-labelledby="regn-videre"');
    expect(html).toContain('href="/elbil"');
  });

  test("renders nothing on other pages", () => {
    expect(renderToStaticMarkup(<RegnVidere current="/moms" />)).toBe("");
  });
});
