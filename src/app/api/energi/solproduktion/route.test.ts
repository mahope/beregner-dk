import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import pvgis from "@/lib/energi/__fixtures__/pvgis-aarhus-35-syd.json";
import { GET } from "./route";

// The data cache only exists inside a running Next server.
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

const get = (query: string) => GET(new Request(`https://minberegner.dk/api/energi/solproduktion?${query}`));
const upstreamParams = () => new URL(String(vi.mocked(fetch).mock.calls[0][0])).searchParams;

describe("GET /api/energi/solproduktion", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(pvgis)));
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("answers with yearly and monthly production for the postcode, south and 35° by default", async () => {
    const res = await get("postnr=8000");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=3600, s-maxage=86400");
    expect(await res.json()).toEqual({
      postnr: "8000",
      navn: "Aarhus C",
      prisomraade: "DK1",
      kwhPrKwp: 968.78,
      maaneder: [24.47, 39.29, 85.79, 120.91, 134.17, 133.49, 126.63, 111.5, 90.4, 57.4, 27.06, 17.68],
      hentet: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
    });
    // The postcode's 56.154, 10.203 is rounded, so neighbours share one cached lookup.
    expect(Object.fromEntries(upstreamParams())).toMatchObject({ lat: "56.2", lon: "10.2", angle: "35", aspect: "0" });
  });

  it.each([
    ["sydvest", "45"],
    ["sydoest", "-45"],
    ["vest", "90"],
    ["oest", "-90"],
  ])("asks for direction %s as aspect %s with the chosen slope", async (retning, aspect) => {
    expect((await get(`postnr=8000&retning=${retning}&haeldning=15`)).status).toBe(200);
    expect(upstreamParams().get("aspect")).toBe(aspect);
    expect(upstreamParams().get("angle")).toBe("15");
  });

  it("puts a postcode east of Storebælt in price area DK2", async () => {
    expect(await (await get("postnr=2200")).json()).toMatchObject({ navn: "København N", prisomraade: "DK2" });
  });

  it.each([
    ["an unknown postcode", "postnr=0000", 404],
    ["a missing postcode", "", 404],
    ["an unknown direction", "postnr=8000&retning=nord", 400],
    ["an unsupported slope", "postnr=8000&haeldning=36", 400],
  ])("rejects %s without asking PVGIS", async (_name, query, status) => {
    expect((await get(query)).status).toBe(status);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("answers 503 without cache headers when PVGIS is down", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("down", { status: 500 }));
    const res = await get("postnr=8000");
    expect(res.status).toBe(503);
    expect(res.headers.get("cache-control")).toBeNull();
  });
});
