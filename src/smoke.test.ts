import { afterEach, describe, expect, it, vi } from "vitest";
import { satserFor, SATS_AAR } from "@/lib/satser";
import { beregnSkat } from "@/lib/skattefordeling";
import { SALARY, smoke } from "../scripts/smoke.mjs";

/** The smoke test decides whether a release is rolled back, so it is itself tested. */

const expected = SALARY as unknown as Record<number, [number, number, number][]>;
const BASE = "https://example.test";

afterEach(() => vi.unstubAllGlobals());

const html = { headers: { "content-type": "text/html" } };
const page = (title: string, script = "/_next/static/b.js", body = "<h1>Beregner</h1><input>") =>
  new Response(`<title>${title}</title><link href="/_next/static/a.css"><script src="${script}">${body}`, html);

/** A site that answers as it should, except for what `change` returns. */
function site(change: (path: string) => Response | undefined) {
  const title: Record<string, string> = {
    "/": "MinBeregner", "/loen-efter-skat": "Løn efter skat", "/brutto-netto": "nettoløn",
    "/boliglaan": "Boliglån", "/moms": "Momsberegner", "/su": "SU",
  };
  vi.stubGlobal("fetch", async (input: URL) => {
    const path = input.pathname + input.search;
    const other = change(path);
    if (other) return other;
    if (path === "/api/health") return Response.json({ status: "ok", satser: { aktivtAar: 2027 } });
    if (path.startsWith("/api/v1/moms")) return Response.json({ moms: 250 });
    if (path.startsWith("/api/v1/bmi")) return Response.json({ bmi: 22.9 });
    if (path.startsWith("/api/v1/loen")) {
      const row = expected[2027].find(([gross]) => String(gross) === input.searchParams.get("brutto"));
      return Response.json({ skat: { total: row?.[1] }, netto_aarlig: row?.[2] });
    }
    if (path.endsWith(".js")) return new Response("1", { headers: { "content-type": "application/javascript" } });
    if (path.endsWith(".css")) return new Response("a{}", { headers: { "content-type": "text/css" } });
    return page(title[path]);
  });
  return smoke(BASE, { pause: 0, log: () => {} });
}

describe("smoke test", () => {
  // Change a rate, and this fails until SALARY in scripts/smoke.mjs is right again.
  it.each(SATS_AAR.filter((aar) => aar >= 2027))("expects the salary that the rates of %i give", (aar) => {
    expect(expected[aar], `SALARY has no row for ${aar}`).toBeDefined();
    for (const [gross, tax, net] of expected[aar]) {
      const s = beregnSkat({ bruttoloen: gross, kommuneskat: 0.25, kirkeskat: 0.008 }, satserFor(aar).skat);
      const afterAm = Math.round(s?.indkomstEfterAm ?? 0);
      expect([afterAm - Math.round(s?.nettoAar ?? 0), Math.round(s?.nettoAar ?? 0)]).toEqual([tax, net]);
    }
  });

  it("passes when everything is right", async () => {
    expect(await site(() => undefined)).toBe(0);
  });

  it("is red when a salary, a page or a script is wrong", async () => {
    expect(await site((p) => (p.includes("/loen?") ? Response.json({ skat: { total: 1 }, netto_aarlig: 1 }) : undefined))).toBe(1);
    expect(await site((p) => (p === "/su" ? new Response("", { status: 500 }) : undefined))).toBe(1);
    expect(await site((p) => (p.endsWith(".js") ? new Response("", { status: 404 }) : undefined))).toBe(1);
  });

  it("accepts a heading with tags in it", async () => {
    expect(await site((p) => (p === "/moms" ? page("Momsberegner", undefined, '<h1 class="a"><span>Moms</span></h1><input>') : undefined))).toBe(0);
  });

  it("is red when a page has the right title but does not work", async () => {
    expect(await site((p) => (p === "/moms" ? page("Momsberegner", undefined, "<h1><span></span></h1><input>") : undefined))).toBe(1);
    expect(await site((p) => (p.endsWith(".js") ? new Response("", { headers: { "content-type": "application/javascript" } }) : undefined))).toBe(1);
    expect(await site((p) => (p === "/moms" ? page("Momsberegner", undefined, "Application error") : undefined))).toBe(1);
    expect(await site((p) => (p === "/moms" ? page("Momsberegner", "/_next/static/old.js") : p.endsWith("old.js") ? new Response("", { status: 404 }) : undefined))).toBe(1);
    expect(await site((p) => (p.endsWith(".js") ? new Response("<h1>Error</h1>", html) : undefined))).toBe(1);
    expect(await site((p) => (p === "/api/health" ? Response.json({ status: "ok" }) : undefined))).toBe(1);
  });

  it("needs three wrong answers from the same check to be red", async () => {
    let n = 0;
    expect(await site((p) => {
      if (p !== "/moms") return undefined;
      if (++n < 3) throw new TypeError("fetch failed");
      return new Response("", { status: 502 });
    })).toBe(2);
  });

  it("does not blame the release for what it could not measure", async () => {
    expect(await site(() => { throw new TypeError("fetch failed"); })).toBe(2);
    expect(await site(() => new Response("", { status: 403 }))).toBe(2);
    expect(await site((p) => (p === "/api/health" ? Response.json({ status: "ok", satser: { aktivtAar: 2030 } }) : undefined))).toBe(2);
  });

  it("forgives an error that is gone at the next attempt", async () => {
    let first = true;
    expect(await site((p) => {
      if (p !== "/moms" || !first) return undefined;
      first = false;
      return new Response("", { status: 502 });
    })).toBe(0);
  });
});
