import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import ValutaOmregner from "./ValutaOmregner";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";
import type { KursData } from "@/lib/valuta";

vi.mock("@/lib/analytics", () => ({
  trackCalculation: vi.fn(),
  initScrollDepthTracking: vi.fn(() => () => {}),
  trackShare: vi.fn(),
  trackResultCopied: vi.fn(),
  trackAffiliateClick: vi.fn(),
}));

const navigation = vi.hoisted(() => ({ pathname: null as string | null }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => navigation.pathname,
}));

const domainConfig = getDomainConfig("localhost");
// Rates chosen so the swapped direction gives a clearly different number.
const kursData: KursData = { dato: "2026-11-27", kilde: "nationalbanken", kurser: { EUR: 7.5, SEK: 0.6, USD: 6.8 } };

function ui(props: Partial<Parameters<typeof ValutaOmregner>[0]> = {}) {
  return (
    <LocaleProvider locale="da" domainConfig={domainConfig}>
      <ValutaOmregner kursData={kursData} {...props} />
    </LocaleProvider>
  );
}

const resultat = (c: HTMLElement) => c.querySelector("[data-result-value]")?.textContent?.replace(/\s+/g, " ").trim();

describe("ValutaOmregner", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/valuta");
    navigation.pathname = null;
  });
  afterEach(() => cleanup());

  test("serverens første HTML har allerede resultat og kursdato", () => {
    const html = renderToString(ui());
    expect(html).toContain("data-result-value");
    expect(html).toContain("13,33"); // 100 DKK = 13,33 EUR
    expect(html).toContain("27. november 2026");
    expect(html).toContain('dateTime="2026-11-27"');
  });

  test("regner om og bytter valutaerne", () => {
    const { container } = render(ui({ startFra: "SEK", startTil: "DKK", startBeloeb: 100 }));
    expect(resultat(container)).toBe("60,00 DKK");
    fireEvent.click(screen.getByRole("button", { name: /Byt valutaerne om/ }));
    expect(resultat(container)).toBe("166,67 SEK");
    expect(screen.getByLabelText("Fra")).toHaveValue("DKK");
    expect(screen.getByLabelText("Til")).toHaveValue("SEK");
  });

  test("dansk talformat i beløbsfeltet", () => {
    const { container } = render(ui({ startFra: "EUR", startTil: "DKK" }));
    const felt = screen.getByLabelText(/Beløb i euro/);
    fireEvent.change(felt, { target: { value: "1.000,5" } });
    expect(resultat(container)).toBe("7.503,75 DKK");
  });

  test("mest brugte valutaer står først i listen", () => {
    render(ui());
    const grupper = screen.getByLabelText("Fra").querySelectorAll("optgroup");
    expect(grupper[0].getAttribute("label")).toBe("Mest brugte");
    const foerste = Array.from(grupper[0].querySelectorAll("option")).map((o) => o.getAttribute("value"));
    expect(foerste).toEqual(["DKK", "EUR", "USD", "SEK"]);
  });

  test("link til par-siden, når der findes en", () => {
    render(ui({ startFra: "SEK", startTil: "DKK" }));
    expect(screen.getByRole("link", { name: /SEK til DKK/ })).toHaveAttribute("href", "/valuta/sek-til-dkk");
  });

  // The prerendered pair page sees its internal path on the server and the
  // public one in the browser; both must hide the link, or hydration fails.
  test.each(["/valuta/sek-til-dkk", "/minberegner.dk/valuta/sek-til-dkk"])(
    "intet link til par-siden, man står på (%s)",
    (sti) => {
      navigation.pathname = sti;
      const html = renderToString(ui({ startFra: "SEK", startTil: "DKK" }));
      expect(html).not.toContain("Se tabel og kurshistorik");
    },
  );

  test("vejledende kurser bliver sagt tydeligt", () => {
    render(ui({ kursData: { ...kursData, kilde: "vejledende" } }));
    expect(screen.getByText(/Vejledende kurser \(de seneste kurser kunne ikke hentes\)/)).toBeInTheDocument();
  });
});
