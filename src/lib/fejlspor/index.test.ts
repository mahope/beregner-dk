import { afterEach, expect, test, vi } from "vitest";
import { createAppFejlspor } from "../fejlspor-config";
import { buildEnvelope, createClient, isSafeFunctionName, parseDsn, parseStack } from "./index";

const dsn = "https://public@example.com/prefix/42";
const filename = "https://example.com/_next/static/chunks/main.js";

afterEach(() => vi.unstubAllGlobals());

test("parses the ingest endpoint and rejects invalid DSNs", () => {
  expect(parseDsn(dsn)).toBe("https://example.com/prefix/api/42/envelope/?sentry_key=public");
  for (const invalid of ["", "https://example.com/42", "https://a:b@example.com/42", "https://a@example.com/path", "ftp://a@example.com/42"]) {
    expect(parseDsn(invalid)).toBeNull();
  }
});

test.each([
  `TypeError: bad\n    at inner (${filename}:12:7)\n    at ${filename}:3:2`,
  `inner@${filename}:12:7\n@${filename}:3:2`,
  `inner@${filename}:12:7\nglobal code@${filename}:3:2`,
])("converts stack frames to oldest-first order (%s)", (stack) => {
  expect(parseStack(stack)).toEqual([
    { filename, function: stack.includes("global code") ? "global code" : "?", lineno: 3, colno: 2 },
    { filename, function: "inner", lineno: 12, colno: 7 },
  ]);
});

test("preserves a Safari frame without a column", () => {
  expect(parseStack(`global code@${filename}:3`)).toEqual([
    { filename, function: "global code", lineno: 3, colno: 0 },
  ]);
});

test("uses a three-line envelope with a byte-counted event item", () => {
  const event = { event_id: "0".repeat(32), message: "fejl på siden" };
  const [header, item, payload] = buildEnvelope(event).split("\n");
  expect(JSON.parse(header)).toEqual({ event_id: event.event_id });
  expect(JSON.parse(item)).toEqual({ type: "event", length: new TextEncoder().encode(payload).length });
  expect(JSON.parse(payload)).toEqual(event);
});

test("reports technical context without request state or arbitrary exception text", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response());
  vi.stubGlobal("fetch", fetchMock);
  const client = createClient({ app: "test", dsn, environment: "production", release: "abc123" });
  const error = new TypeError("input-value");
  error.stack = `TypeError: input-value\n    at broken (${filename}?input-value#input-value:8:2)`;
  await client.captureException(error, { url: "https://example.com/dato?s=input-value#input-value", locale: "da" });
  const request = fetchMock.mock.calls[0][1];
  expect(request.credentials).toBe("omit");
  expect(request.body).not.toContain("input-value");
  const event = JSON.parse(request.body.split("\n")[2]);
  expect(event.event_id).toMatch(/^[0-9a-f]{12}4[0-9a-f]{3}[89ab][0-9a-f]{15}$/);
  expect(event).toMatchObject({
    request: { url: "https://example.com/dato" },
    tags: { page: "/dato", locale: "da" },
    platform: "javascript",
    level: "error",
    release: "abc123",
    exception: { values: [{ type: "TypeError", stacktrace: { frames: [{ filename, lineno: 8 }] } }] },
    sdk: { name: "fejlspor.js" },
  });
});

test("deduplicates browser errors and limits each page to ten events", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response());
  vi.stubGlobal("fetch", fetchMock);
  const client = createClient({ app: "test", dsn, environment: "production", browser: true });
  for (let index = 0; index < 12; index++) {
    const error = new Error(`error ${index}`);
    error.stack = `Error: error ${index}\n    at broken (${filename}:${index}:2)`;
    await client.captureException(error, { url: "/dato" });
    await client.captureException(error, { url: "/dato" });
  }
  expect(fetchMock).toHaveBeenCalledTimes(10);
  await client.captureException(new Error("same page"), { url: "/su" });
  expect(fetchMock).toHaveBeenCalledTimes(10);

  client.resetPage();
  await client.captureException(new Error("second page"), { url: "/su" });
  expect(fetchMock).toHaveBeenCalledTimes(11);
});

test.each([{ environment: "test", dsn }, { environment: "development", dsn }, { environment: "production", dsn: "" }])(
  "disables reporting with %o",
  async (config) => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await createClient({ app: "test", ...config }).captureException(new Error("test"));
    expect(fetchMock).not.toHaveBeenCalled();
  },
);

test("ignores known browser noise", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const client = createClient({ app: "test", dsn, environment: "production", browser: true });
  const extension = new Error("extension failure");
  extension.stack = "Error: extension failure\n    at something (moz-extension://id/app.js:1:2)";
  for (const error of ["Script error.", "ResizeObserver loop limit exceeded", extension]) {
    await client.captureException(error);
  }
  expect(fetchMock).not.toHaveBeenCalled();
});

test.each([true, false])("flushes pending events once on pagehide (beacon opt-in: %s)", async (beacon) => {
  const sendBeacon = vi.fn().mockReturnValue(true);
  const fetchMock = vi.fn().mockResolvedValue(new Response());
  vi.stubGlobal("navigator", { sendBeacon });
  vi.stubGlobal("fetch", fetchMock);
  const client = createClient({ app: "test", dsn, environment: "production", browser: true, beacon });
  const capture = client.captureException(new Error("pending"));
  client.flush();
  await capture;
  expect(sendBeacon).toHaveBeenCalledTimes(beacon ? 1 : 0);
  expect(fetchMock).toHaveBeenCalledTimes(beacon ? 0 : 1);
  if (!beacon) expect(fetchMock.mock.calls[0][1]).toMatchObject({ credentials: "omit", keepalive: true });
});

test("canonical metadata can arrive without resetting browser deduplication", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response());
  vi.stubGlobal("fetch", fetchMock);
  const client = createClient({ app: "test", dsn, environment: "production", browser: true });
  const error = new Error("same error");

  await client.captureException(error);
  await client.captureException(error, { url: "/dato" });

  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test.each([true, false])("excludes stack-shaped message lines (with V8 frames: %s)", async (withFrames) => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_FEJLSPOR_DSN", dsn);
  try {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response());
    vi.stubGlobal("fetch", fetchMock);
    const message = `input
500000@${filename}:12:7
    at 500001 (${filename}:13:8)`;
    const error = new Error(message);
    error.stack = `Error: ${message}`;
    if (withFrames) error.stack += "\n    at calculate (.next/server/chunks/route.js:1:6494)";

    await createAppFejlspor().captureException(error);

    const event = JSON.parse(String(fetchMock.mock.calls[0][1]?.body).split("\n")[2]);
    expect(event.exception.values[0].stacktrace.frames).toEqual(withFrames ? [
      { filename: "/.next/server/chunks/route.js", function: "calculate", lineno: 1, colno: 6494 },
    ] : []);
  } finally {
    vi.unstubAllEnvs();
  }
});

test.each([
  // The browser gives the address of a chunk with its brackets encoded.
  ["https://example.com/_next/static/chunks/%5Broot-of-the-server%5D__0a1b2c3._.js", "/_next/static/chunks/%5Broot-of-the-server%5D__0a1b2c3._.js"],
  ["https://example.com/_next/static/chunks/0h08_%40acme_api_dist_0a1b2c3._.js", "/_next/static/chunks/0h08_%40acme_api_dist_0a1b2c3._.js"],
  ["https://example.com/_next/static/chunks/0~a.b-c_d.js", "/_next/static/chunks/0~a.b-c_d.js"],
  ["https://example.com/_next/static/chunks/[turbopack]_runtime.js", "/_next/static/chunks/[turbopack]_runtime.js"],
  ["/app/.next/server/chunks/ssr/0h08_@acme_api_dist_index_mjs_0a1b2c3._.js", "/.next/server/chunks/ssr/0h08_@acme_api_dist_index_mjs_0a1b2c3._.js"],
  ["/app/.next/server/app/(legal)/[...rest]/page.js", "/.next/server/app/(legal)/[...rest]/page.js"],
  // Anything else still goes.
  ["/home/opdigt/[root-of-the-server]__0a1b2c3._.js", "[redacted]"],
  ["https://example.com/[domain]/page.js", "[redacted]"],
  ["https://example.com/_next/static/chunks/opdigt@example.com.js", "[redacted]"],
  ["https://example.com/_next/static/chunks/opdigt%40example.com.js", "[redacted]"],
  ["https://example.com/_next/static/chunks/opdigt@example_com.js", "[redacted]"],
  ["https://example.com/_next/static/chunks/[opdigt testsen].js", "[redacted]"],
])("the browser sends %s as %s", async (from, to) => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_FEJLSPOR_DSN", dsn);
  try {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response());
    vi.stubGlobal("fetch", fetchMock);
    const error = new Error("bad");
    error.stack = `Error: bad\n    at calculate (${from}:1:6494)`;

    await createAppFejlspor(true).captureException(error);

    const event = JSON.parse(String(fetchMock.mock.calls[0][1]?.body).split("\n")[2]);
    expect(event.exception.values[0].stacktrace.frames).toEqual([
      { filename: to, function: to === "[redacted]" ? "?" : "calculate", lineno: 1, colno: 6494 },
    ]);
  } finally {
    vi.unstubAllEnvs();
  }
});

test("drops a cached V8 stack when the exception heading has changed", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_FEJLSPOR_DSN", dsn);
  try {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response());
    vi.stubGlobal("fetch", fetchMock);
    const error = new Error(`input
500000@${filename}:12:7
    at 500001 (${filename}:13:8)`);
    expect(error.stack).toContain("500000");
    error.message = "sanitized";

    await createAppFejlspor().captureException(error);

    const body = String(fetchMock.mock.calls[0][1]?.body);
    expect(JSON.parse(body.split("\n")[2]).exception.values[0].stacktrace.frames).toEqual([]);
  } finally {
    vi.unstubAllEnvs();
  }
});

test("never sends input-like text from a cached stack as a function name", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_FEJLSPOR_DSN", dsn);
  try {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response());
    vi.stubGlobal("fetch", fetchMock);
    const error = new Error(`input
    at 500001 (${filename}:13:8)`);
    expect(error.stack).toContain("500001");
    error.message = "input";

    await createAppFejlspor().captureException(error);

    const body = String(fetchMock.mock.calls[0][1]?.body);
    expect(body).not.toContain("500001");
  } finally {
    vi.unstubAllEnvs();
  }
});

test.each([
  ["inner", true], ["Object.foo", true], ["new Foo", true], ["async run", true], ["<anonymous>", true], ["a1", true],
  ["500001", false], ["abc123456", false], ["12 kr", false], ["", false],
  ["get value", true], ["Object.foo [as bar]", true], ["async Promise.all (index 0)", true], ["global code", true],
  ["module evaluation", true], ["Foo.[Symbol.iterator]", true], ["Foo.[Opdigt.Testsen]", false],
  ["Opdigt Testsen", false], ["new Opdigt Testsen", false], ["Testvej 12", false], ["a@b.dk", false],
])("isSafeFunctionName(%s) is %s", (name, safe) => {
  expect(isSafeFunctionName(name)).toBe(safe);
});
