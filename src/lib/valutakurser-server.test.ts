import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, test, vi } from "vitest";
import { NATIONALBANKEN_URL } from "./nationalbanken";
import { VEJLEDENDE_KURSER } from "./valuta";
import { hentKurser, hentKurshistorik } from "./valutakurser-server";

const nbXml = readFileSync(path.join(__dirname, "__fixtures__", "nationalbanken-kurser.xml"), "utf-8");

const ecbLatest = { amount: 1, base: "EUR", date: "2026-11-26", rates: { DKK: 7.5, USD: 1.25 } };

type Svar = Response | Error;

/** Routes fetch by URL: Nationalbanken, frankfurter latest, frankfurter series. */
function mockFetch(svar: { nb?: Svar; ecb?: Svar; serie?: Svar }) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    const r = url === NATIONALBANKEN_URL ? svar.nb : url.includes("/latest") ? svar.ecb : svar.serie;
    if (!r) throw new Error(`unexpected fetch ${url}`);
    if (r instanceof Error) throw r;
    return r;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
const timeout = () => new DOMException("The operation was aborted due to timeout", "TimeoutError");

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("hentKurser", () => {
  test("bruger Nationalbanken, når feedet svarer", async () => {
    const f = mockFetch({ nb: new Response(nbXml, { status: 200 }) });
    const r = await hentKurser();
    expect(r.kilde).toBe("nationalbanken");
    expect(r.dato).toBe("2026-09-24");
    expect(r.kurser.EUR).toBeCloseTo(7.4756, 6);
    expect(f).toHaveBeenCalledTimes(1);
  });

  test("falder tilbage til ECB, når Nationalbanken giver fejlstatus", async () => {
    mockFetch({ nb: new Response("nede", { status: 503 }), ecb: json(ecbLatest) });
    const r = await hentKurser();
    expect(r.kilde).toBe("ecb");
    expect(r.dato).toBe("2026-11-26");
    expect(r.kurser.EUR).toBe(7.5);
    expect(r.kurser.USD).toBeCloseTo(6, 6);
  });

  test("falder tilbage til ECB, når Nationalbanken kaster (timeout)", async () => {
    mockFetch({ nb: timeout(), ecb: json(ecbLatest) });
    expect((await hentKurser()).kilde).toBe("ecb");
  });

  test("giver de vejledende kurser, når både Nationalbanken og ECB fejler", async () => {
    mockFetch({ nb: timeout(), ecb: json({ fejl: true }, 500) });
    expect(await hentKurser()).toBe(VEJLEDENDE_KURSER);
  });

  test("giver de vejledende kurser, når ECB svarer med ugyldige data", async () => {
    mockFetch({ nb: new Response("<html/>", { status: 200 }), ecb: json({ base: "USD", rates: {} }) });
    expect(await hentKurser()).toBe(VEJLEDENDE_KURSER);
  });

  test("giver de vejledende kurser, når begge kilder kaster", async () => {
    mockFetch({ nb: new Error("netværk"), ecb: new Error("netværk") });
    expect(await hentKurser()).toBe(VEJLEDENDE_KURSER);
  });
});

describe("hentKurshistorik", () => {
  const serie = {
    base: "EUR",
    rates: {
      "2026-11-25": { SEK: 11, DKK: 7.47 },
      "2026-11-26": { SEK: 11.2, DKK: 7.48 },
    },
  };

  test("henter 30 dage op til kursdatoen og regner fra → til", async () => {
    const f = mockFetch({ serie: json(serie) });
    const r = await hentKurshistorik("SEK", "DKK", "2026-11-26");
    expect(r).toHaveLength(2);
    expect(r![0]).toEqual({ dato: "2026-11-25", kurs: 7.47 / 11 });
    expect(String(f.mock.calls[0][0])).toContain("/2026-10-27..2026-11-26?base=EUR&symbols=SEK,DKK");
  });

  test("giver null ved fejlstatus", async () => {
    mockFetch({ serie: json({}, 502) });
    expect(await hentKurshistorik("SEK", "DKK", "2026-11-26")).toBeNull();
  });

  test("giver null ved timeout", async () => {
    mockFetch({ serie: timeout() });
    expect(await hentKurshistorik("SEK", "DKK", "2026-11-26")).toBeNull();
  });

  test("giver null uden netværkskald ved ugyldig slutdato", async () => {
    const f = mockFetch({});
    expect(await hentKurshistorik("SEK", "DKK", "ikke-en-dato")).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });
});
