import { describe, expect, test, vi } from "vitest";
import { GET } from "@/app/og/[key]/[file]/route";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { isOutsideDomainSegment } from "@/lib/domain-segment";
import { MOTIFS, motifForPath } from "./motif";
import { readShareImageUrl, shareImageUrl, shareTitle } from "./url";

vi.mock("@/lib/request-domain", () => ({
  getRequestDomainConfig: vi.fn(async () => getDomainConfigByLocale("da")),
}));

function parts(url: string): [string, string] {
  const [, , key, file] = url.split("/");
  return [key, file];
}

function get(key: string, file: string, search = "") {
  return GET(new Request(`https://minberegner.dk/og/${key}/${file}${search}`), { params: Promise.resolve({ key, file }) });
}

describe("share image URL", () => {
  test("carries the title and the drawing, also with æøå, quotes and slashes", () => {
    for (const title of ["Løn efter skat", "Tommer til cm: 1\" = 2,54 cm", "Kasse/cylinder på 3 m²", "Beräkna ålder"]) {
      const url = shareImageUrl(title, "/loen-efter-skat");
      expect(url).toMatch(/^\/og\/money-[a-z0-9]+\/[A-Za-z0-9_-]+\.png$/);
      expect(isOutsideDomainSegment(url)).toBe(true);
      expect(readShareImageUrl(...parts(url))).toEqual({ title, motif: "money" });
    }
  });

  test("rejects a title or drawing the site did not write", () => {
    const [key, file] = parts(shareImageUrl("Løn efter skat", "/loen-efter-skat"));
    const other = `${Buffer.from("Noget helt andet").toString("base64url")}.png`;
    expect(readShareImageUrl(key, other)).toBeNull();
    expect(readShareImageUrl(key.replace("money", "house"), file)).toBeNull();
    expect(readShareImageUrl("money", file)).toBeNull();
    expect(readShareImageUrl("unknown-abc", file)).toBeNull();
  });

  test("drops the brand, which the image shows as a logo", () => {
    expect(shareTitle("Cookiepolitik | MinBeregner.dk")).toBe("Cookiepolitik");
    expect(shareTitle("Om oss - Beräknare.se")).toBe("Om oss");
    expect(shareTitle("Vandbehov - Hvor meget vand skal du drikke?")).toBe("Vandbehov: Hvor meget vand skal du drikke?");
  });
});

describe("drawing per page", () => {
  test.each([
    ["/afstand-mellem-adresser", "road"],
    ["/elbil", "road"],
    ["/elbil-lading", "road"],
    ["/dato", "calendar"],
    ["/dage-til", "calendar"],
    ["/tidsberegner", "clock"],
    ["/klokken-i", "clock"],
    ["/timer-i-aret", "clock"],
    ["/rentefradrag", "percent"],
    ["/boligstoette", "house"],
    ["/barselsdagpenge", "family"],
    ["/dagpenge", "money"],
    ["/omregn", "measure"],
    ["/valuta", "money"],
    ["/kategori/sundhed", "health"],
    ["/blog/su-2026-satser-og-regler", "study"],
    ["/blog", "answer"],
    ["/", "answer"],
  ])("%s", (path, motif) => {
    expect(motifForPath(path)).toBe(motif);
  });
});

describe("share image route", () => {
  test("draws every motif as a 1200 x 630 PNG that can be cached for a year", async () => {
    const drawn = new Set<string>();
    for (const path of [
      "/", "/dato", "/klokken-i", "/elbil", "/boligstoette", "/valuta", "/moms",
      "/bmi", "/kalorier", "/boernepenge", "/omregn", "/fliser", "/su", "/solceller",
    ]) {
      const [key, file] = parts(shareImageUrl("Rødgrød med fløde på Ærø", path));
      drawn.add(key.split("-")[0]);
      const response = await get(key, file);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/png");
      expect(response.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
      const bytes = Buffer.from(await response.arrayBuffer());
      expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
    }
    expect([...drawn].sort()).toEqual([...MOTIFS].sort());
  }, 30_000);

  test("sends an address with a query string to the one that is cached", async () => {
    const url = shareImageUrl("Dato", "/dato");
    const response = await get(...parts(url), "?x=1");
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(url);
  });

  test("the font has every character the titles use", async () => {
    // A missing character makes the renderer fetch a font from Google.
    const network = vi.spyOn(globalThis, "fetch");
    const [key, file] = parts(shareImageUrl("Promille ‰ ÆØÅ æøå äöüé ²³ µ ° × ÷ – — « » ½ − → €", "/promille"));
    await (await get(key, file)).arrayBuffer();
    // The first drawing in a process loads its own module from a data: address.
    const outside = network.mock.calls.filter(([url]) => !String(url).startsWith("data:"));
    expect(outside).toEqual([]);
    network.mockRestore();
  });

  test("answers 404 to an address the site did not write", async () => {
    expect((await get("money-abc", "QQ.png")).status).toBe(404);
  });
});
