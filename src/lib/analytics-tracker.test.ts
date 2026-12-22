// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { leavePage, startPage, trackCalculation } from "./analytics-deep";
import { isCleanEvent } from "./analytics-taxonomy";
import { fieldId, onRouteStart, slugify, startDeepTracking, zoneOf } from "./analytics-tracker";
import { umamiBeforeSend } from "./umami-before-send";

const track = vi.fn();
const cookieSet = vi.fn();
let localSet: ReturnType<typeof vi.spyOn>;
let sessionSet: ReturnType<typeof vi.spyOn>;

function events() {
  vi.runAllTimers();
  return track.mock.calls.map(([event, data]) => ({ event: event as string, data: data as Record<string, unknown> }));
}

function click(el: Element) {
  el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}

beforeAll(() => {
  document.documentElement.lang = "da";
  // Spy on every way a script could persist an id.
  const proto = Object.getPrototypeOf(document);
  const desc = Object.getOwnPropertyDescriptor(Document.prototype, "cookie") ?? Object.getOwnPropertyDescriptor(proto, "cookie");
  Object.defineProperty(document, "cookie", {
    configurable: true,
    get: () => desc?.get?.call(document) ?? "",
    set: (v: string) => {
      cookieSet(v);
      desc?.set?.call(document, v);
    },
  });
  localSet = vi.spyOn(Storage.prototype, "setItem");
  sessionSet = localSet;
  startDeepTracking();
});

afterAll(() => {
  document.documentElement.lang = "";
});

beforeEach(() => {
  vi.useFakeTimers();
  window.umami = { track };
  track.mockClear();
  window.history.replaceState(null, "", "/loen-efter-skat");
  startPage("/forrige-side");
  startPage("/loen-efter-skat");
  document.body.innerHTML = "";
});

afterEach(() => {
  leavePage();
  vi.runAllTimers();
  vi.useRealTimers();
  window.umami = undefined;
});

describe("central tracker", () => {
  it("installs Umami's before-send hook", () => {
    expect((window as unknown as Record<string, unknown>).umamiBeforeSend).toBe(umamiBeforeSend);
  });

  it("tracks first interaction and the calculation from calculator fields only", () => {
    document.body.innerHTML = `
      <header><input type="search" id="q"></header>
      <main><label for="bl">Bruttoløn pr. måned</label><input id="bl" type="text"><select name="kommune"></select></main>`;
    trackCalculation("loen-efter-skat");
    const search = document.getElementById("q") as HTMLInputElement;
    search.value = "løn";
    search.dispatchEvent(new Event("input", { bubbles: true }));
    const input = document.getElementById("bl") as HTMLInputElement;
    input.value = "41250";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("select")?.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true })); // blur: no extra burst
    vi.advanceTimersByTime(1000);

    const got = events();
    expect(got.map((e) => e.event)).toEqual(["foerste_interaktion", "beregning_udført"]);
    expect(got[0].data.felt).toBe("bruttoløn-pr-måned");
    expect(got[1].data).toMatchObject({ felter: 2, felt_liste: "bruttoløn-pr-måned,kommune" });
    expect(JSON.stringify(got)).not.toContain("41250");
  });

  it("tracks next-calculation, internal and outgoing links with their zone", () => {
    document.body.innerHTML = `
      <main>
        <nav aria-labelledby="naeste-beregning"><a data-next-calculation href="/skat">Skat</a></nav>
        <aside><nav aria-labelledby="populaere-beregnere"><a href="/bmi">BMI</a></nav></aside>
        <section><h2>Kilder 2026</h2><a href="https://skat.dk/satser?x=1">Skat</a></section>
        <a rel="sponsored nofollow" href="https://partner.dk/?subid=1">Partner</a>
        <div role="dialog"><a href="https://twitter.com/intent/tweet">X</a></div>
      </main>`;
    for (const a of document.querySelectorAll("a")) {
      a.addEventListener("click", (e) => e.preventDefault());
      click(a);
    }
    expect(events()).toEqual([
      { event: "naeste_beregning", data: { side: "/loen-efter-skat", fra: "/loen-efter-skat", til: "/skat" } },
      { event: "intern_link", data: { side: "/loen-efter-skat", fra: "/loen-efter-skat", til: "/bmi", zone: "populaere-beregnere" } },
      { event: "udgaaende_link", data: { side: "/loen-efter-skat", domaene: "skat.dk", zone: "kilder" } },
    ]);
  });

  it("tracks details opening (not closing), the sticky bar and print", () => {
    document.body.innerHTML = `
      <main>
        <details id="faq"><summary><h2>Ofte stillede spørgsmål</h2></summary>x</details>
        <details><summary><h3>Hvad er 37 timer?</h3></summary>y</details>
        <button data-testid="sticky-result"><span>Se resultat</span></button>
      </main>`;
    const [faq, other] = [...document.querySelectorAll("summary")];
    click(faq);
    (faq.parentElement as HTMLDetailsElement).open = true;
    click(faq); // closing: no event
    click(other);
    click(document.querySelector("[data-testid=sticky-result] span") as Element);
    window.dispatchEvent(new Event("beforeprint"));
    expect(events().map((e) => [e.event, e.data.afsnit])).toEqual([
      ["fold_ud", "faq"],
      ["fold_ud", "hvad-er-timer"],
      ["sticky_resultat", undefined],
      ["print", undefined],
    ]);
  });

  it("reports a field error once per field", async () => {
    document.body.innerHTML = `<main><input name="alder" aria-invalid="false"></main>`;
    const input = document.querySelector("input") as HTMLInputElement;
    input.setAttribute("aria-invalid", "true");
    await Promise.resolve(); // MutationObserver callback
    input.setAttribute("aria-invalid", "false");
    input.setAttribute("aria-invalid", "true");
    await Promise.resolve();
    expect(events()).toEqual([{ event: "felt_fejl", data: { side: "/loen-efter-skat", felt: "alder" } }]);
  });

  it("starts a new page on route change, and blur is not a recalculation", () => {
    trackCalculation("loen-efter-skat");
    document.body.innerHTML = `<main><input name="loen"></main>`;
    document.querySelector("input")?.dispatchEvent(new Event("input", { bubbles: true }));
    vi.advanceTimersByTime(1000);
    // Blur after typing fires "change": not a recalculation.
    document.querySelector("input")?.dispatchEvent(new Event("change", { bubbles: true }));
    vi.advanceTimersByTime(1000);
    onRouteStart("/bmi");
    const got = events();
    expect(got.at(-1)).toEqual({ event: "beregning_opsummering", data: { side: "/loen-efter-skat", genberegninger: 0 } });
  });

  it("sends only taxonomy-clean payloads and never touches cookies or storage", () => {
    document.body.innerHTML = `<main><input name="vaegt"><a href="https://ekstern.dk/a?b=c">x</a></main>`;
    trackCalculation("bmi");
    const input = document.querySelector("input") as HTMLInputElement;
    input.value = "82";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    vi.advanceTimersByTime(1000);
    const a = document.querySelector("a") as HTMLAnchorElement;
    a.addEventListener("click", (e) => e.preventDefault());
    click(a);
    window.dispatchEvent(new Event("pagehide"));
    const got = events();
    expect(got.length).toBeGreaterThan(2);
    for (const { event, data } of got) expect(isCleanEvent(event, data), event).toBe(true);
    expect(cookieSet).not.toHaveBeenCalled();
    expect(localSet).not.toHaveBeenCalled();
    expect(sessionSet).not.toHaveBeenCalled();
    expect(document.cookie).toBe("");
  });
});

describe("helpers", () => {
  it("slugify removes digits so no number leaks through our copy", () => {
    expect(slugify("Din løn: 41.250 kr.")).toBe("din-løn-kr");
    expect(slugify(null)).toBe("");
  });

  it("fieldId prefers name and label over React's generated ids", () => {
    document.body.innerHTML = `<label for="«r3»">Højde (cm)</label><input id="«r3»"><input id="vaegt"><input name="alder">`;
    const [a, b, c] = [...document.querySelectorAll("input")];
    expect(fieldId(a)).toBe("højde-cm");
    expect(fieldId(b)).toBe("vaegt");
    expect(fieldId(c)).toBe("alder");
  });

  it("zoneOf names a section by its own id, or by the heading a generated id points to", () => {
    document.body.innerHTML = `
      <nav aria-labelledby="populaere-beregnere"><h2 id="populaere-beregnere">Populære beregnere</h2><a href="/bmi">BMI</a></nav>
      <section aria-labelledby="_r_5_"><h2 id="_r_5_">Guides om emnet</h2><a href="/guide">Guide</a></section>`;
    const [a, b] = [...document.querySelectorAll("a")];
    expect(zoneOf(a)).toBe("populaere-beregnere");
    expect(zoneOf(b)).toBe("guides-om-emnet");
  });

  it("zoneOf uses the landmark when nothing is labelled", () => {
    document.body.innerHTML = `<footer><div><a href="/om">Om</a></div></footer>`;
    expect(zoneOf(document.querySelector("a") as Element)).toBe("footer");
  });
});

describe("umamiBeforeSend", () => {
  it("strips query and hash from url and referrer", () => {
    expect(umamiBeforeSend("event", { url: "https://minberegner.dk/bmi?v=82#s=1", referrer: "https://google.com/search?q=løn+41250" })).toEqual({
      url: "https://minberegner.dk/bmi",
      referrer: "https://google.com/search",
    });
  });

  it("cleans event data and drops unknown events, identify and errors", () => {
    expect(umamiBeforeSend("event", { name: "beregning_udført", data: { loen: 41250, loen_spand: "400000-499999" } })).toMatchObject({
      data: { loen_spand: "400000-499999" },
    });
    expect(umamiBeforeSend("event", { name: "noget_nyt", data: {} })).toBe(false);
    expect(umamiBeforeSend("identify", { id: "bruger-1" })).toBe(false);
    expect(umamiBeforeSend("error", { message: "x" })).toBe(false);
    expect(umamiBeforeSend("performance", { url: "/bmi?a=1", lcp: 1200 })).toEqual({ url: "/bmi", lcp: 1200, referrer: undefined });
  });
});
