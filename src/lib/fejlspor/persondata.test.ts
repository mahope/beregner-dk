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
  return Object.assign(error, { user: value, params: [value], digest: value });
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
    tags: { app: "minberegner" }, exception: { values: [{ type: "RangeError" }] },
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
