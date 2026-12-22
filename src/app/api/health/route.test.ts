import { afterEach, describe, expect, test, vi } from "vitest";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.resetModules();
});

/** Load the route as if the site was built on `byggedato` and is asked on `nu`. */
async function svar(byggedato: string, nu: string) {
  vi.stubEnv("SATS_DATO", byggedato);
  vi.resetModules();
  const { GET } = await import("./route");
  vi.useFakeTimers();
  vi.setSystemTime(new Date(nu));
  return (await GET().json()) as {
    status: string;
    satser: { byggedato: string; vistAar: number; aktivtAar: number; foraeldet: boolean };
  };
}

describe("/api/health satser", () => {
  test("a build from the same period is current", async () => {
    const r = await svar("2026-12-01", "2026-12-20T12:00:00Z");
    expect(r.status).toBe("ok");
    expect(r.satser).toEqual({ byggedato: "2026-12-01", vistAar: 2027, aktivtAar: 2026, foraeldet: false });
  });

  test("a November build is stale from 1 December", async () => {
    const r = await svar("2026-11-28", "2026-12-01T12:00:00Z");
    expect(r.status).toBe("ok");
    expect(r.satser.vistAar).toBe(2026);
    expect(r.satser.foraeldet).toBe(true);
  });

  test("a December build is stale from 1 January", async () => {
    const r = await svar("2026-12-01", "2027-01-02T12:00:00Z");
    expect(r.satser.aktivtAar).toBe(2026);
    expect(r.satser.foraeldet).toBe(true);
  });

  test("an early January build is stale from 16 January, when titles drop the old year", async () => {
    expect((await svar("2027-01-04", "2027-01-15T12:00:00Z")).satser.foraeldet).toBe(false);
    expect((await svar("2027-01-04", "2027-01-16T12:00:00Z")).satser.foraeldet).toBe(true);
    expect((await svar("2027-01-16", "2027-02-01T12:00:00Z")).satser.foraeldet).toBe(false);
  });
});
