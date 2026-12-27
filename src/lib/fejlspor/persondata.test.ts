import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

// Every person, number, address and code here is made up.
const planted: Record<string, string> = {
  name: "Opdigt Testsen",
  mail: "opdigt.testsen@example.com",
  phone: "+45 12 34 56 78",
  "phone without a code": "12345678",
  "CPR-like number": "010190-1234",
  address: "Testvej 12, 9999 Prøveby",
  cookie: "session=opdigtcookie1",
  token: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.c2lnbmF0dXJl",
  "named token": "token=hemmeligopdigt",
  "free text": "jeg skylder min bror penge",
};
// Any part of a planted value that is long enough to say something.
const parts = Object.values(planted).flatMap((value) => [value, encodeURIComponent(value), ...value.split(/[ .,=@-]+/)])
  .filter((part) => part.length >= 4 && part !== "example" && part !== "session" && part !== "token");
// Our own random ids and the time can hold any digits, so they are not searched.
const leaks = () => {
  const text = sent.join("\n").replace(/"(?:event_id":"[0-9a-f]{32}"|timestamp":[\d.]+)/g, "").toLowerCase();
  return parts.filter((part) => text.includes(part.toLowerCase()));
};

let sent: string[];
const events = () => sent.map((body) => JSON.parse(body.split("\n")[2]));

beforeEach(() => {
  sent = [];
  vi.resetModules();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_FEJLSPOR_DSN", "https://public@example.com/42");
  vi.stubEnv("FEJLSPOR_RELEASE", "f66baa77ada51de6db6ff1e2fd4beeaad0aa8c29");
  vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => {
    sent.push(String(init.body));
    return new Response();
  }));
});

afterEach(() => {
  vi.doUnmock("node:fs/promises");
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const CHUNK = "/app/.next/server/chunks/ssr/src_1a2b3c._.js";

/** An error with the value in every place that an app or a library could put it. */
function errorWith(value: string, frames = true) {
  const error = new RangeError(`could not calculate for ${value}\n    at ${value} (${CHUNK}:1:2)`, { cause: new Error(value) });
  error.stack = `RangeError: ${error.message}` + (frames ? `\n    at calculate (${CHUNK}?q=${value}:10:20)\n    at async renderPage (/home/${value}/lib/x.js:3:4)` : "");
  return Object.assign(error, { user: value, params: [value], digest: value, fejlspor_filter: value });
}

async function reportOnServer(error: unknown, value: string) {
  const { onRequestError } = await import("../../instrumentation");
  const before = sent.length;
  onRequestError(error, {
    path: `/valuta/${encodeURIComponent(value)}?q=${encodeURIComponent(value)}`,
    method: "GET",
    headers: { host: "minberegner.dk", cookie: value, authorization: `Bearer ${value}`, referer: `https://minberegner.dk/?q=${value}`, "x-forwarded-for": value },
  }, { routerKind: "App Router", routePath: "/[domain]/valuta/[par]", routeType: "render", revalidateReason: undefined });
  await vi.waitFor(() => expect(sent.length).toBe(before + 1));
}

test.each(Object.entries(planted))("the server never sends a %s", async (_kind, value) => {
  await reportOnServer(errorWith(value), value);
  await reportOnServer(value, value);
  expect(leaks()).toEqual([]);
});

test("the server still sends what is needed to find the mistake", async () => {
  await reportOnServer(errorWith(planted.name), planted.name);
  expect(events()[0]).toMatchObject({
    fejlspor_filter: "1",
    level: "error",
    environment: "production",
    release: "f66baa77ada51de6db6ff1e2fd4beeaad0aa8c29",
    tags: { page: "/valuta/:par", locale: "da" },
    exception: { values: [{
      type: "RangeError",
      value: "Unhandled exception",
      stacktrace: { frames: expect.arrayContaining([
        expect.objectContaining({ filename: "/.next/server/chunks/ssr/src_1a2b3c._.js", function: "calculate", lineno: 10, colno: 20 }),
      ]) },
    }] },
  });
});

// Names from a real build. Turbopack puts the source of a chunk in brackets.
const bracketed = [
  "/.next/server/chunks/ssr/[root-of-the-server]__0a1b2c3._.js",
  "/.next/server/chunks/[turbopack]_runtime.js",
  "/.next/server/app/[domain]/valuta/[par]/page.js",
  "/.next/server/app/(legal)/[...rest]/page.js",
  "/.next/server/chunks/ssr/0h08_@acme_api_dist_index_mjs_0a1b2c3._.js",
];

test.each(bracketed)("the server keeps the name of the chunk %s", async (name) => {
  const error = new RangeError("bad");
  error.stack = `RangeError: bad\n    at calculate (/app${name}:10:20)`;
  await reportOnServer(error, "x");
  expect(events()[0].exception.values[0].stacktrace.frames).toEqual([
    expect.objectContaining({ filename: name, function: "calculate", lineno: 10, colno: 20 }),
  ]);
});

test.each(["missing", "broken"])("only the kind, the app and the time are sent when the filter is %s", async (how) => {
  vi.doMock("node:fs/promises", () => ({
    readFile: how === "missing" ? async () => { throw new Error("ENOENT"); } : async () => new Uint8Array([1, 2, 3]),
  }));
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  for (const value of Object.values(planted)) await reportOnServer(errorWith(value), value);
  expect(leaks()).toEqual([]);
  expect(log).toHaveBeenCalledTimes(1);
  for (const event of events()) {
    expect(event).toEqual({
      event_id: expect.stringMatching(/^[0-9a-f]{32}$/),
      timestamp: expect.any(Number),
      platform: "javascript",
      level: "error",
      tags: { app: "minberegner" },
      exception: { values: [{ type: "RangeError" }] },
      fejlspor_filter: "1",
    });
  }
});

test.each(Object.entries(planted))("the browser client never sends a %s", async (_kind, value) => {
  const { createAppFejlspor } = await import("../fejlspor-config");
  const client = createAppFejlspor(true);
  await client.captureException(errorWith(value), { url: "/dato", locale: "da" });
  await client.captureException(errorWith(value, false), { url: "/dato", locale: "da" });
  await client.captureException(value, { url: "/dato", locale: "da" });
  // A stack made before the message changed still has the old text in it.
  const changed = errorWith(value);
  changed.message = "changed";
  await client.captureException(changed, { url: "/dato", locale: "da" });
  expect(sent).toHaveLength(4);
  expect(leaks()).toEqual([]);
  // Fejlspor refuses an event without the mark, and the mark never comes from the error.
  expect(events().map((event) => event.fejlspor_filter)).toEqual(["1", "1", "1", "1"]);
});

// A mail address has its own `@`, and the token looks like a name in code, so neither can be tried here.
test.each(Object.entries(planted).filter(([, value]) => !/@|^[\w.]+$/.test(value) || /^\d/.test(value)))(
  "a %s is never sent as the name of a function", async (_kind, value) => {
    const { createAppFejlspor } = await import("../fejlspor-config");
    const file = "https://minberegner.dk/_next/static/chunks/main.js";
    const v8 = new RangeError("bad");
    v8.stack = `RangeError: bad\n    at ${value} (${file}:1:2)`;
    const safari = new RangeError("worse");
    safari.stack = `RangeError: worse\n    at ${value} (${file}:1:2)\n    at ok (${file}:3:4)`;
    await createAppFejlspor(true).captureException(v8, { url: "/dato" });
    await reportOnServer(safari, "x");
    expect(leaks()).toEqual([]);
    for (const event of events()) expect(event.exception.values[0].stacktrace.frames.at(-1)).toMatchObject({ function: "?", lineno: 1 });
    const { isSafeFunctionName, parseStack } = await import("./index");
    // Firefox and Safari write `name@address`, without the message.
    expect(parseStack(`${value}@${file}:1:2`).map((frame) => isSafeFunctionName(frame.function))).toEqual([false]);
  },
);

test("the mark never comes from the page, also when the event cannot be built", async () => {
  const { createClient } = await import("./index");
  const context = { url: "/dato", locale: "da", fejlspor_filter: planted.name };
  for (const frameFilename of [(name: string) => name, () => { throw new Error(planted.name); }]) {
    const client = createClient({ app: "minberegner", dsn: "https://public@example.com/42", environment: "production", browser: true, frameFilename });
    const error = new RangeError("bad");
    error.stack = "RangeError: bad\n    at ok (https://minberegner.dk/_next/static/chunks/main.js:1:2)";
    await client.captureException(error, context);
  }
  expect(events().map((event) => event.fejlspor_filter)).toEqual(["1", "1"]);
  expect(leaks()).toEqual([]);
});

/** Every value in an event with the path to it, without the ones that are new each time. */
function values(value: unknown, path = ""): string[] {
  if (value === null || typeof value !== "object") return [`${path}=${JSON.stringify(value)}`];
  return Object.entries(value).flatMap(([key, inner]) => values(inner, `${path}/${key}`));
}

test("a server client without the filter gets no mark", async () => {
  const { createAppFejlspor } = await import("../fejlspor-config");
  await createAppFejlspor().captureException(errorWith(planted.name));
  expect(events()[0]).not.toHaveProperty("fejlspor_filter");
  expect(leaks()).toEqual([]);
});

// The name of our own client and the address of a published page are fixed texts that the filter does not know.
test.each([
  ["/dato", ["/sdk/name=\"fejlspor.js\""]],
  ["/su", ["/request/url=\"https://minberegner.dk/su\"", "/sdk/name=\"fejlspor.js\""]],
])("on %s the shared filter would only change fixed texts from the browser", async (page, fixed) => {
  vi.stubEnv("NEXT_PUBLIC_FEJLSPOR_RELEASE", "f66baa77ada51de6db6ff1e2fd4beeaad0aa8c29");
  const { createAppFejlspor } = await import("../fejlspor-config");
  const { cleanOnServer } = await import("./server-filter");
  const error = errorWith(planted.name, false);
  error.stack += ["calculate", "async onClick"].map((name) => `\n    at ${name} (https://minberegner.dk/_next/static/chunks/3f-main.js?q=${planted.name}:10:20)`).join("");
  await createAppFejlspor(true).captureException(error, { url: `https://minberegner.dk${page}?q=${planted.name}`, locale: "da" });
  const { fejlspor_filter: mark, ...event } = events()[0];
  expect(mark).toBe("1");
  expect(event.exception.values[0].stacktrace.frames).toHaveLength(2);
  expect(event.release).toBe("f66baa77ada51de6db6ff1e2fd4beeaad0aa8c29");
  const kept = values(await cleanOnServer(event));
  expect(kept).toContain("/fejlspor_filter=\"1\"");
  expect(values(event).filter((entry) => !kept.includes(entry))).toEqual(fixed);
});

test("many errors at once neither hold the server nor disappear", async () => {
  const { cleanOnServer, MOST_PER_MINUTE } = await import("./server-filter");
  const { createClient } = await import("./index");
  const client = createClient({ app: "minberegner", dsn: "https://public@example.com/42", environment: "production", clean: cleanOnServer });
  await client.captureException(errorWith(planted.name));
  let longest = 0;
  let last = performance.now();
  let running = true;
  const watch = () => {
    longest = Math.max(longest, performance.now() - last);
    last = performance.now();
    if (running) setImmediate(watch);
  };
  watch();
  const started = performance.now();
  await Promise.all(Array.from({ length: 200 }, () => client.captureException(errorWith(planted.name))));
  running = false;
  longest = Math.max(longest, performance.now() - last);
  const all = performance.now() - started;
  expect(sent).toHaveLength(201);
  expect(leaks()).toEqual([]);
  expect(events().filter((event) => event.exception.values[0].stacktrace)).toHaveLength(MOST_PER_MINUTE);
  // Others get their turn in between, so no single wait is most of the work.
  expect(longest).toBeLessThan(all / 2);
});

test("the filter is tried again a minute after it could not be loaded", async () => {
  const real = await vi.importActual<typeof import("node:fs/promises")>("node:fs/promises");
  let fail = true;
  vi.doMock("node:fs/promises", () => ({
    readFile: async (file: string) => { if (fail) throw new Error("EMFILE"); return real.readFile(file); },
  }));
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  const clock = vi.spyOn(Date, "now").mockReturnValue(1_800_000_000_000);
  await reportOnServer(errorWith(planted.name), planted.name);
  fail = false;
  await reportOnServer(errorWith(planted.name), planted.name);
  clock.mockReturnValue(1_800_000_060_001);
  await reportOnServer(errorWith(planted.name), planted.name);
  expect(events().map((event) => Boolean(event.exception.values[0].stacktrace))).toEqual([false, false, true]);
});

test("the browser client sends only the kind, the app and the time when it cannot build the event", async () => {
  const { createClient } = await import("./index");
  const client = createClient({
    app: "minberegner", dsn: "https://public@example.com/42", environment: "production", browser: true,
    frameFilename: () => { throw new Error(planted.name); },
  });
  await client.captureException(errorWith(planted.name), { url: "/dato" });
  expect(events()).toEqual([{
    event_id: expect.any(String), timestamp: expect.any(Number), platform: "javascript", level: "error",
    tags: { app: "minberegner" }, exception: { values: [{ type: "RangeError" }] }, fejlspor_filter: "1",
  }]);
});

test("the copy of the filter is the one that was tested", () => {
  const folder = `${process.cwd()}/vendor/fejlspor-filter`;
  const sums = readFileSync(`${folder}/SHA256SUMS`, "utf8").trim().split("\n").filter((line) => !line.startsWith("#"));
  expect(sums).toHaveLength(2);
  for (const line of sums) {
    const [sum, name] = line.split(/\s+/);
    expect(createHash("sha256").update(readFileSync(`${folder}/${name}`)).digest("hex")).toBe(sum);
  }
});
