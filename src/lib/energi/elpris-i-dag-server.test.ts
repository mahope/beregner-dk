import { afterEach, beforeEach, expect, it, vi } from "vitest";
import pricelist from "./__fixtures__/datahub-pricelist-2026-09.json";
import today from "./__fixtures__/dayahead-2026-11-29.json";

/** The `revalidate` of each cached call. Next gives the page the shortest of them. */
const levetider: number[] = [];
vi.mock("next/cache", () => ({
  unstable_cache: (fn: () => unknown, _key: string[], { revalidate }: { revalidate: number }) => {
    return async () => {
      levetider.push(revalidate);
      return fn();
    };
  },
}));

const IDAG = "2026-11-29";
const svarer = async (url: string) => Response.json(url.includes("DayAheadPrices") ? today : pricelist);
const nede = async () => new Response("down", { status: 503 });

beforeEach(() => {
  levetider.length = 0;
  vi.resetModules();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("keeps a page without prices for seconds only, so the next build of it can get them", async () => {
  vi.stubGlobal("fetch", nede);
  const { getElprisIDag } = await import("./elpris-i-dag-server");
  expect(await getElprisIDag(IDAG)).toEqual({ data: null, fraFallback: true });
  expect(Math.min(...levetider)).toBeLessThanOrEqual(30);
});

it("leaves the page's own lifetime alone when there are prices, also the last good ones", async () => {
  vi.stubGlobal("fetch", svarer);
  const { getElprisIDag } = await import("./elpris-i-dag-server");
  expect((await getElprisIDag(IDAG)).data?.idag).toBe(IDAG);
  vi.stubGlobal("fetch", nede);
  const gammel = await getElprisIDag(IDAG);
  expect(gammel.fraFallback).toBe(true);
  expect(gammel.data?.idag).toBe(IDAG);
  expect(Math.min(...levetider)).toBeGreaterThanOrEqual(300);
});
