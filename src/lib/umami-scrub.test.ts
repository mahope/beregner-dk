import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { UMAMI_BEFORE_SEND_SCRIPT } from "./umami-scrub";

type Payload = { url: string; referrer?: string; name?: string };
type BeforeSend = (type: string, payload: Payload) => Payload | false;

/** Runs the real inline script against a minimal browser stub. */
function load(): BeforeSend {
  const sandbox: Record<string, unknown> = { location: new URL("https://beraknare.se/"), URL, URLSearchParams };
  sandbox.window = sandbox;
  vm.runInNewContext(UMAMI_BEFORE_SEND_SCRIPT, sandbox);
  return sandbox.umamiBeforeSend as BeforeSend;
}

// Objects from the vm realm fail toEqual against local ones.
const plain = (value: unknown) => JSON.parse(JSON.stringify(value));

describe("umamiBeforeSend (inline hook for the non-Danish locales)", () => {
  it("cuts the query string to utm_* and ref, and drops the hash", () => {
    const send = load();
    const out = send("event", { url: "https://beraknare.se/lon?s=secret-state&utm_source=mail&ref=nyhetsbrev#s=abc" });
    expect((out as Payload).url).toBe("/lon?utm_source=mail&ref=nyhetsbrev");
    expect((send("event", { url: "/bmi?s=abc", name: "e" }) as Payload).url).toBe("/bmi");
  });

  it("strips the query from referrers and turns same-site referrers into a path", () => {
    const send = load();
    expect((send("event", { url: "/a", referrer: "/lon?s=1" }) as Payload).referrer).toBe("/lon");
    expect((send("event", { url: "/b", referrer: "https://www.google.com/search?q=x" }) as Payload).referrer).toBe(
      "https://www.google.com/search",
    );
  });

  it("drops a pageview that repeats the previous URL, but not named events", () => {
    const send = load();
    expect(plain(send("event", { url: "/a" }))).toEqual({ url: "/a" });
    expect(send("event", { url: "/a?s=1#x" })).toBe(false);
    expect(send("event", { url: "/a", name: "beregning_udført" })).toBeTruthy();
  });

  it("drops the payload when the URL cannot be parsed", () => {
    expect(load()("event", { url: "http://[" })).toBe(false);
  });
});
