import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import osrm from "@/lib/__fixtures__/osrm-kbh-aarhus.json";
import withFerry from "@/lib/__fixtures__/valhalla-kbh-aarhus.json";
import withoutFerry from "@/lib/__fixtures__/valhalla-kbh-aarhus-uden-faerge.json";
import { _nulstilRuteState } from "@/lib/rute";
import { POST } from "./route";

const CPH = "55.675630,12.569580";
const AARHUS = "56.153000,10.203000";
const BERLIN = "52.520000,13.400000";

let nextIp = 0;
/** Runs the timers, so the wait between upstream calls takes no real time. */
async function post(body: unknown, ip = `10.0.0.${++nextIp}`) {
  const pending = POST(
    new NextRequest("http://localhost/api/rute", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
      headers: { "x-forwarded-for": `${ip}, 172.16.0.1` },
    }),
  );
  await vi.runAllTimersAsync();
  return pending;
}

const mockRouting = (answer: (url: string) => Response) =>
  vi.mocked(fetch).mockImplementation(async (url) => answer(decodeURIComponent(String(url))));

describe("POST /api/rute", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn());
    _nulstilRuteState();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("answers with the route by land and the shorter one by ferry, in km with one decimal", async () => {
    mockRouting((url) => Response.json(url.includes('"use_ferry":0') ? withoutFerry : withFerry));
    const res = await post({ fra: CPH, til: AARHUS });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({
      km: 302.5,
      faerge: false,
      betalingsbro: true,
      kmMedFaerge: 182.5,
      kilde: "valhalla",
    });
    const sent = new URL(String(vi.mocked(fetch).mock.calls[0][0])).searchParams.get("json");
    expect(JSON.parse(sent ?? "").locations).toEqual([
      { lat: 55.67563, lon: 12.56958 },
      { lat: 56.153, lon: 10.203 },
    ]);
  });

  it("uses OSRM when Valhalla is down", async () => {
    mockRouting((url) => (url.includes("valhalla") ? new Response("down", { status: 503 }) : Response.json(osrm)));
    const res = await post({ fra: CPH, til: AARHUS });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ km: 301.9, faerge: null, betalingsbro: null, kmMedFaerge: null, kilde: "osrm" });
  });

  it.each([
    ["invalid JSON", "not json"],
    ["a missing destination", { fra: CPH }],
    ["a number as coordinate", { fra: 55.6, til: AARHUS }],
    ["a start outside Denmark", { fra: BERLIN, til: AARHUS }],
    ["a destination outside Denmark", { fra: CPH, til: BERLIN }],
  ])("rejects %s with 400 without asking the routing service", async (_name, body) => {
    expect((await post(body)).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("allows 12 lookups a minute per IP", async () => {
    mockRouting(() => Response.json(withoutFerry));
    const body = { fra: CPH, til: AARHUS };
    for (let i = 0; i < 12; i++) expect((await post(body, "192.0.2.1")).status).toBe(200);

    const blocked = await post(body, "192.0.2.1");
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBe("60");
    expect((await post(body, "192.0.2.2")).status).toBe(200);

    vi.setSystemTime(Date.now() + 60_000);
    expect((await post(body, "192.0.2.1")).status).toBe(200);
  });

  it("answers 502 with a readable error when both services are down", async () => {
    mockRouting(() => new Response("down", { status: 500 }));
    const res = await post({ fra: CPH, til: AARHUS });
    expect(res.status).toBe(502);
    // RuteAfstand only shows errors that start with "Afstanden".
    expect((await res.json()).error).toMatch(/^Afstanden/);
  });

  it("answers 503 when the queue to the routing service is longer than 4 seconds", async () => {
    mockRouting(() => Response.json(withoutFerry));
    const answers = await Promise.all([1, 2, 3, 4, 5, 6].map((n) => post({ fra: CPH, til: `56.${n},10.2` })));
    expect(answers.map((r) => r.status).sort()).toEqual([200, 200, 200, 200, 200, 503]);
    expect(fetch).toHaveBeenCalledTimes(5);
  });
});
