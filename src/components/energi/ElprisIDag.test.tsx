import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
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

afterEach(cleanup);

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

function vis(props: Parameters<typeof ElprisIDag>[0]) {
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
    vis({ data: d, fraFallback: false, nuIso: "2026-09-24T12:07:00Z", startOmraade: "DK2" });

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
    vis({ data: d, fraFallback: false, nuIso: "2026-09-24T12:07:00Z", startOmraade: "DK2" });
    fireEvent.click(screen.getByLabelText("Kun spotpris"));
    expect(value()).toContain("0,96");
    expect(screen.getByRole("checkbox", { name: "Medregn nettarif" })).toBeDisabled();
  });

  test("switching area changes the price and is kept in the URL", async () => {
    window.history.replaceState({}, "", "/elpris-i-dag");
    const d = await data(medTimeUtc(twoDays as never), "2026-09-24");
    vis({ data: d, fraFallback: false, nuIso: "2026-09-24T12:07:00Z", startOmraade: "DK2" });
    const dk2 = value();
    fireEvent.click(screen.getByLabelText("Vest (DK1)"));
    expect(window.location.search).toBe("?omraade=DK1");
    expect(value()).not.toBe(dk2);
    expect(screen.getByRole("region", { name: /Vestdanmark/ })).toBeInTheDocument();
  });

  test("says tomorrow's prices come around 13 before they are published", async () => {
    const d = await data(today, "2026-11-29");
    // 10:00 Danish time.
    vis({ data: d, fraFallback: false, nuIso: "2026-11-29T09:00:00Z", startOmraade: "DK1" });
    expect(screen.getByText("Morgendagens priser offentliggøres ca. kl. 13.")).toBeInTheDocument();
    expect(screen.queryByLabelText("I morgen")).toBeNull();
  });

  test("shows the last good prices with their time when the source fails", async () => {
    const d = await data(today, "2026-11-29");
    vis({ data: { ...d, hentet: "2026-11-29T08:45:00Z" }, fraFallback: true, nuIso: "2026-11-29T09:00:00Z", startOmraade: "DK1" });
    const note = screen.getByRole("note");
    expect(within(note).getByText(/sidste hentning i dag kl\. 09:45/)).toBeInTheDocument();
    expect(value()).not.toBe("");
  });

  test("renders without data instead of failing", () => {
    vis({ data: null, fraFallback: true, nuIso: "2026-11-29T09:00:00Z", startOmraade: "DK2" });
    expect(screen.getByText("Elpriserne kan ikke hentes lige nu. Prøv igen om lidt.")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Billigste tidspunkter fra nu" })).toBeNull();
  });
});
