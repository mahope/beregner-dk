import { describe, expect, test } from "vitest";
import {
  getDomainConfig,
  getDomainSegmentForHost,
  getPrerenderedDomainSegments,
  isDomainSegment,
} from "./domain-config";
import { fromDomainSegmentPath, isOutsideDomainSegment, toDomainSegmentPath } from "./domain-segment";

describe("domain segment values", () => {
  test.each([
    ["minberegner.dk", "minberegner.dk"],
    ["www.minberegner.dk", "minberegner.dk"],
    ["MinBeregner.dk:443", "minberegner.dk"],
    ["beraknare.se.", "beraknare.se"],
    ["beregner.no", "beregner.no"],
    ["localhost:3000", "localhost"],
    ["127.0.0.1:3000", "localhost"],
    ["preview.traefik.me", "localhost"],
  ])("%s -> %s", (host, segment) => {
    expect(getDomainSegmentForHost(host)).toBe(segment);
  });

  test("prerenders every value the proxy can write", () => {
    expect(getPrerenderedDomainSegments()).toEqual([
      "minberegner.dk",
      "beregner.no",
      "beraknare.se",
      "localhost",
    ]);
  });

  test("a segment value gives the same config as its host", () => {
    for (const host of ["minberegner.dk", "beraknare.se", "beregner.no", "localhost"]) {
      const config = getDomainConfig(getDomainSegmentForHost(host));
      expect(config.baseUrl, host).toBe(getDomainConfig(host).baseUrl);
    }
    expect(getDomainConfig("beraknare.se").locale).toBe("se");
    expect(getDomainConfig("minberegner.dk").locale).toBe("da");
  });

  test("only the proxy's values are segments", () => {
    for (const value of ["minberegner.dk", "beraknare.se", "beregner.no", "localhost"]) {
      expect(isDomainSegment(value), value).toBe(true);
    }
    for (const value of ["favicon.ico", "wp-login.php", "bmi", "constructor", "__proto__"]) {
      expect(isDomainSegment(value), value).toBe(false);
    }
  });
});

describe("isOutsideDomainSegment", () => {
  test.each([
    "/api",
    "/api/v1/moms",
    "/_next/static/chunks/a.js",
    "/_next/data/x.json",
    "/sitemap.xml",
    "/robots.txt",
    "/manifest.webmanifest",
    "/icon.svg",
    "/apple-icon",
    "/opengraph-image",
    "/og/clock-abc/VHVy.png",
    "/favicon.ico",
    "/ads.txt",
    "/sw.js",
  ])("%s is served from the app root", (path) => {
    expect(isOutsideDomainSegment(path)).toBe(true);
  });

  test.each(["/", "/bmi", "/blog/skat-2026-alt-du-skal-vide", "/dage-til/1-december", "/apifoo", "/kategori/oekonomi"])(
    "%s is a page in the segment",
    (path) => {
      expect(isOutsideDomainSegment(path)).toBe(false);
    }
  );

  test.each(["/minberegner.dk", "/beregner.no", "/beraknare.se", "/beraknare.se/datum", "/beregner.no/favicon.ico"])(
    "%s starts with a domain value and stays in the segment",
    (path) => {
      expect(isOutsideDomainSegment(path)).toBe(false);
    }
  );

  // The router decodes the path, so an encoded domain value must be caught too.
  test.each([
    "/%62eregner.no",
    "/%62eraknare.se/datum",
    "/minberegner%2Edk",
    "/beregner%2eno/x.png",
    "/beregner.no%2Fbmi.png",
    "/%E0%A4%A.png",
  ])("%s is an encoded domain value or malformed and stays in the segment", (path) => {
    expect(isOutsideDomainSegment(path)).toBe(false);
  });

  test("keeps encoded public files outside the segment", () => {
    expect(isOutsideDomainSegment("/billeder/%C3%A6ble.png")).toBe(true);
  });

  test("prefixes the path with the segment", () => {
    expect(toDomainSegmentPath("minberegner.dk", "/")).toBe("/minberegner.dk");
    expect(toDomainSegmentPath("beraknare.se", "/dato")).toBe("/beraknare.se/dato");
  });
});

describe("fromDomainSegmentPath", () => {
  test("strips the domain segment the page is prerendered under", () => {
    expect(fromDomainSegmentPath("/minberegner.dk/valuta/sek-til-dkk")).toBe("/valuta/sek-til-dkk");
    // beraknare.se pages render from the internal Danish folder name.
    expect(fromDomainSegmentPath("/beraknare.se/dato")).toBe("/dato");
    expect(fromDomainSegmentPath("/minberegner.dk")).toBe("/");
  });

  test("leaves public paths unchanged", () => {
    expect(fromDomainSegmentPath("/valuta/sek-til-dkk")).toBe("/valuta/sek-til-dkk");
    expect(fromDomainSegmentPath("/")).toBe("/");
    expect(fromDomainSegmentPath("/embed/bmi")).toBe("/embed/bmi");
  });
});
