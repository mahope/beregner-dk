import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

vi.mock("./sentry.server.config", () => ({ initSentryServer: vi.fn() }));

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("INDEXNOW_ENABLED", "true");
  vi.stubEnv("INDEXNOW_API_KEY", "abc12345");
  vi.spyOn(console, "info").mockImplementation(() => undefined);
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("IndexNow instrumentation lifecycle", () => {
  test("submits each live domain at most once per process", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(null, { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const { register } = await import("./instrumentation");

    register();
    register();

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(
      fetchMock.mock.calls.map(([endpoint]) => endpoint),
    ).toEqual([
      "https://api.indexnow.org/indexnow",
      "https://api.indexnow.org/indexnow",
    ]);
  });

  test("does nothing in the Edge instrumentation runtime", async () => {
    vi.stubEnv("NEXT_RUNTIME", "edge");
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    const { register } = await import("./instrumentation");

    register();
    await Promise.resolve();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("does nothing when production submission is not explicitly enabled", async () => {
    vi.stubEnv("INDEXNOW_ENABLED", "false");
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    const { register } = await import("./instrumentation");

    register();
    await Promise.resolve();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

test("starts error ingestion without making Next await the response", async () => {
  vi.stubEnv("NEXT_PUBLIC_FEJLSPOR_DSN", "https://public@example.com/42");
  const fetchMock = vi.fn<typeof fetch>(() => new Promise(() => {}));
  vi.stubGlobal("fetch", fetchMock);
  const { onRequestError } = await import("./instrumentation");

  const result = onRequestError(new Error("broken route"), {
    path: "/api/test?input=123",
    method: "GET",
    headers: { host: "minberegner.dk" },
  }, {
    routerKind: "App Router",
    routePath: "/api/test",
    routeType: "route",
    revalidateReason: undefined,
  });

  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(result).toBeUndefined();
});
