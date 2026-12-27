import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import AfstandsBeregner from "./AfstandsBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";

vi.mock("@/lib/adresse", () => ({
  hentAdressePunkt: vi.fn(async () => ({ lat: 55.6, lon: 12.5 })),
}));
// The autocomplete has its own network lookups; here a click stands for a choice.
vi.mock("@/components/AdresseFelt", () => ({
  AdresseFelt: ({ label, onValg, onRyd }: { label: string; onValg: (a: unknown) => void; onRyd: () => void }) => (
    <div>
      <button type="button" onClick={() => onValg({ type: "adresse", id: label, titel: label, husnummerId: label })}>{`vælg ${label}`}</button>
      <button type="button" onClick={onRyd}>{`ryd ${label}`}</button>
    </div>
  ),
}));

const svar = (over = {}) => ({ km: 120, faerge: false, betalingsbro: false, kmMedFaerge: null, kilde: "valhalla", ...over });
const kort = () => screen.getByRole("region", { name: "Kørselsafstand, én vej" });
const tal = () => kort().querySelector("[data-result-value]");
const klik = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

function start(fetchMock: ReturnType<typeof vi.fn>) {
  vi.stubGlobal("fetch", fetchMock);
  render(
    <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
      <AfstandsBeregner />
    </LocaleProvider>,
  );
  klik("vælg Fra-adresse");
  klik("vælg Til-adresse");
}
const ok = (body: unknown) => vi.fn(async () => ({ ok: true, json: async () => body }));

describe("AfstandsBeregner", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  test("removes the old distance when an address changes", async () => {
    start(ok(svar()));
    await waitFor(() => expect(tal()).toHaveTextContent("120 km"));
    klik("ryd Til-adresse");
    expect(tal()).toBeNull();
  });

  test.each([
    [19.9, "Køretid ved 50 km/t i snit, én vej", "24 min"],
    [20, "Køretid ved 50 km/t i snit, én vej", "24 min"],
    [21, "Køretid ved 50 km/t de første 20 km og 80 km/t derefter, én vej", "25 min"],
    [32, "Køretid ved 50 km/t de første 20 km og 80 km/t derefter, én vej", "33 min"],
    [120, "Køretid ved 50 km/t de første 20 km og 80 km/t derefter, én vej", "1 t 39 min"],
  ])("a longer route never gets a shorter driving time: %s km", async (km, label, tid) => {
    start(ok(svar({ km })));
    await waitFor(() => expect(kort()).toHaveTextContent(label));
    expect(screen.getByText(label).parentElement).toHaveTextContent(new RegExp(`én vej\\s*${tid}$`));
  });

  test("the return trip is twice the distance shown one way", async () => {
    start(ok(svar({ km: 187.3 })));
    await waitFor(() => expect(tal()).toHaveTextContent("187 km"));
    expect(kort()).toHaveTextContent("374 km");
    expect(kort()).not.toHaveTextContent("375 km");
  });

  test.each([
    ["with a ferry", true],
    ["that may have a ferry", null],
  ])("gives no driving time for a route %s", async (_, faerge) => {
    start(ok(svar({ faerge })));
    await waitFor(() => expect(tal()).toHaveTextContent("120 km"));
    expect(kort()).not.toHaveTextContent("Køretid");
  });

  test("does not point to a km field that this page does not have", async () => {
    start(ok(svar({ betalingsbro: true })));
    await waitFor(() => expect(tal()).not.toBeNull());
    expect(document.body).not.toHaveTextContent(/herunder|rette tallet|brofradraget/);
  });

  test("offers a retry when the route lookup fails", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, json: async () => ({ error: "Afstanden kunne ikke beregnes lige nu." }) })
      .mockResolvedValueOnce({ ok: true, json: async () => svar() });
    start(fetchMock);
    fireEvent.click(await screen.findByRole("button", { name: "Prøv igen" }));
    await waitFor(() => expect(tal()).toHaveTextContent("120 km"));
    expect(document.body).not.toHaveTextContent("feltet herunder");
  });
});
