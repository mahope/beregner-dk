import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import pricelist from "@/lib/energi/__fixtures__/datahub-pricelist-2026-09.json";
import twoDays from "@/lib/energi/__fixtures__/dayahead-2026-09-24.json";
import today from "@/lib/energi/__fixtures__/dayahead-2026-11-29.json";
import { type ElprisIDagData, hentElprisIDag } from "@/lib/energi/elpris-i-dag-hent";
import { getDomainConfig } from "@/lib/domain-config";
import { LocaleProvider } from "@/components/LocaleProvider";
import ElprisIDag from "./ElprisIDag";

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
  trackShare: vi.fn(),
  trackResultCopied: vi.fn(),
  trackAffiliateClick: vi.fn(),
}));

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh }),
}));

afterEach(() => {
  cleanup();
  refresh.mockClear();
  vi.useRealTimers();
  window.history.replaceState({}, "", "/elpris-i-dag");
});

/** The September fixture predates TimeUTC in our request; September is UTC+2. */
function medTimeUtc(json: { records: Array<Record<string, unknown>> }) {
  return {
    records: json.records.map((r) => ({
      ...r,
      TimeUTC: new Date(Date.parse(`${r.TimeDK as string}+02:00`)).toISOString().slice(0, 19),
    })),
  };
}

async function data(spot: unknown, idag: string): Promise<ElprisIDagData> {
  return hentElprisIDag(idag, async (url) => (url.includes("DayAheadPrices") ? spot : pricelist), "2026-09-24T11:50:00Z");
}

/** Renders with the reader's clock at `laeserIso`, by default the time the HTML was built. */
function vis(props: Parameters<typeof ElprisIDag>[0], laeserIso = props.nuIso) {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(laeserIso) });
  return render(
    <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
      <ElprisIDag {...props} />
    </LocaleProvider>,
  );
}

const value = () => document.querySelector("[data-result-value]")?.textContent ?? "";

describe("ElprisIDag", () => {
  test("shows the price now with taxes, the cheapest windows and tomorrow", async () => {
    const d = await data(medTimeUtc(twoDays as never), "2026-09-24");
    // 14:07 Danish time on 24/9.
    vis({ data: d, fraFallback: false, nuIso: "2026-09-24T12:07:00Z" });

    // DK2 14:00 quarter: spot 0,961586 (fixture) + Radius summer tariff 0,159262
    // + Energinet 0,115 + elafgift 0,008, all × 1,25 = 1,55 kr.
    expect(value()).toContain("1,55");
    expect(screen.getByText(/Kl\. 14:00-14:15 i dag/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Billigste tidspunkter fra nu" })).toBeInTheDocument();
    expect(screen.getByText("1 time til opvaskemaskinen")).toBeInTheDocument();
    expect(screen.getByText("3 timer til elbilen")).toBeInTheDocument();
    expect(screen.getByLabelText("I morgen")).toBeInTheDocument();
  });

  test("shows the bare spot price when taxes are switched off", async () => {
    const d = await data(medTimeUtc(twoDays as never), "2026-09-24");
    vis({ data: d, fraFallback: false, nuIso: "2026-09-24T12:07:00Z" });
    fireEvent.click(screen.getByLabelText("Kun spotpris"));
    expect(value()).toContain("0,96");
    expect(screen.getByRole("checkbox", { name: "Medregn nettarif" })).toBeDisabled();
  });

  test("switching area changes the price and is kept in the URL", async () => {
    window.history.replaceState({}, "", "/elpris-i-dag");
    const d = await data(medTimeUtc(twoDays as never), "2026-09-24");
    vis({ data: d, fraFallback: false, nuIso: "2026-09-24T12:07:00Z" });
    const dk2 = value();
    fireEvent.click(screen.getByLabelText("Vest (DK1)"));
    expect(window.location.search).toBe("?omraade=DK1");
    expect(value()).not.toBe(dk2);
    expect(screen.getByRole("region", { name: /Vestdanmark/ })).toBeInTheDocument();
  });

  test("cached HTML from yesterday switches to the reader's own time and the area in the URL", async () => {
    window.history.replaceState({}, "", "/elpris-i-dag?omraade=DK1");
    const d = await data(medTimeUtc(twoDays as never), "2026-09-24");
    // Built 23:50 on 24/9, read 00:20 on 25/9 (Danish time).
    vis({ data: d, fraFallback: false, nuIso: "2026-09-24T21:50:00Z" }, "2026-09-24T22:20:00Z");
    expect(screen.getByText(/Kl\. 00:15-00:30 i dag/)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Vestdanmark/ })).toBeInTheDocument();
  });

  test("says tomorrow's prices come around 13 before they are published", async () => {
    const d = await data(today, "2026-11-29");
    // 10:00 Danish time.
    window.history.replaceState({}, "", "/elpris-i-dag?omraade=DK1");
    vis({ data: d, fraFallback: false, nuIso: "2026-11-29T09:00:00Z" });
    expect(screen.getByText("Morgendagens priser offentliggøres ca. kl. 13.")).toBeInTheDocument();
    expect(screen.queryByLabelText("I morgen")).toBeNull();
  });

  test("shows the last good prices with their time when the source fails", async () => {
    const d = await data(today, "2026-11-29");
    window.history.replaceState({}, "", "/elpris-i-dag?omraade=DK1");
    vis({ data: { ...d, hentet: "2026-11-29T08:45:00Z" }, fraFallback: true, nuIso: "2026-11-29T09:00:00Z" });
    const note = screen.getByRole("note");
    expect(within(note).getByText(/sidste hentning i dag kl\. 09:45/)).toBeInTheDocument();
    expect(value()).not.toBe("");
  });

  test("renders without data instead of failing", () => {
    vis({ data: null, fraFallback: true, nuIso: "2026-11-29T09:00:00Z" });
    expect(screen.getByText("Elpriserne kan ikke hentes lige nu. Siden prøver selv igen om lidt.")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Billigste tidspunkter fra nu" })).toBeNull();
  });

  describe("without prices", () => {
    const nuIso = "2026-11-29T09:00:00Z";
    const side = (props: Partial<Parameters<typeof ElprisIDag>[0]> = {}) => (
      <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
        <ElprisIDag data={null} fraFallback nuIso={nuIso} {...props} />
      </LocaleProvider>
    );
    const gaa = (sekunder: number) => act(() => vi.advanceTimersByTimeAsync(sekunder * 1000));
    const hent = vi.fn();
    beforeEach(() => {
      vi.useFakeTimers({ now: new Date(nuIso) });
      hent.mockReset().mockImplementation(async () => new Response("ok"));
      vi.stubGlobal("fetch", hent);
    });
    afterEach(() => vi.unstubAllGlobals());

    test("asks again by itself, and stops when they come", async () => {
      const d = await data(today, "2026-11-29");
      const { rerender } = render(side());
      expect(refresh).not.toHaveBeenCalled();
      await gaa(31);
      expect(refresh).toHaveBeenCalledTimes(2);

      rerender(side({ data: d, fraFallback: false }));
      expect(value()).not.toBe("");
      await gaa(600);
      expect(refresh).toHaveBeenCalledTimes(2);
    });

    test("never refreshes while the page cannot be fetched, as Next would then leave it", async () => {
      hent.mockImplementationOnce(async () => new Response("", { status: 502 })).mockRejectedValueOnce(new Error("offline"));
      render(side());
      await gaa(31);
      expect(hent).toHaveBeenCalledTimes(2);
      expect(refresh).not.toHaveBeenCalled();
      await gaa(30);
      expect(refresh).toHaveBeenCalledTimes(1);
    });

    test("stops when the source stays down, and says so", async () => {
      render(side());
      await gaa(24 * 3600);
      expect(refresh).toHaveBeenCalledTimes(4);
      expect(screen.getByText("Elpriserne kan ikke hentes lige nu. Genindlæs siden om lidt.")).toBeInTheDocument();
    });
  });

  test("gives Next the new address when the area changes, so a refresh keeps it", async () => {
    const d = await data(today, "2026-11-29");
    vis({ data: d, fraFallback: false, nuIso: "2026-11-29T09:00:00Z" });
    const replaceState = vi.spyOn(window.history, "replaceState");
    fireEvent.click(screen.getByLabelText("Vest (DK1)"));
    // Next ignores a call that carries its own state object.
    expect(replaceState).toHaveBeenCalledWith(null, "", expect.objectContaining({ search: "?omraade=DK1" }));
    replaceState.mockRestore();
  });
});
