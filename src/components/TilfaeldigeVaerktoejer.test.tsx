import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { getDomainConfig } from "@/lib/domain-config";
import { lykkehjulFragmentPrivacyScript } from "@/lib/lykkehjul-fragment-privacy";
import { encodeNamesFragment } from "@/lib/tilfaeldig";
import { LocaleProvider } from "./LocaleProvider";
import LodtraekningBeregner from "./tilfaeldig/LodtraekningBeregner";
import LykkehjulBeregner, { DEFAULT_WHEEL } from "./tilfaeldig/LykkehjulBeregner";
import PlatEllerKroneBeregner, { streakOf } from "./tilfaeldig/PlatEllerKroneBeregner";
import TerningBeregner from "./tilfaeldig/TerningBeregner";

const trackCalculation = vi.fn();
vi.mock("@/lib/analytics", () => ({ trackCalculation: (...args: unknown[]) => trackCalculation(...args) }));

const domainConfig = getDomainConfig("localhost");
const wrap = (ui: React.ReactNode) => (
  <LocaleProvider locale="da" domainConfig={domainConfig}>
    {ui}
  </LocaleProvider>
);

function reducedMotion(on: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: on && query.includes("reduce"),
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    onchange: null,
    dispatchEvent: vi.fn(),
  }));
}

const resultValue = (label: string) =>
  screen.getByRole("region", { name: label }).querySelector("[data-result-value]")?.textContent ?? null;

beforeEach(() => {
  reducedMotion(true);
  trackCalculation.mockClear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState(null, "", "/");
});

describe("server-HTML er deterministisk (ingen hydreringsfejl)", () => {
  test.each([
    ["lykkehjul", LykkehjulBeregner],
    ["plat eller krone", PlatEllerKroneBeregner],
    ["terning", TerningBeregner],
    ["lodtrækning", LodtraekningBeregner],
  ])("%s", (_name, Component) => {
    const a = renderToString(wrap(<Component />));
    const b = renderToString(wrap(<Component />));
    expect(a).toBe(b);
  });
});

describe("plat eller krone", () => {
  test("et kast giver plat eller krone og tæller", () => {
    render(wrap(<PlatEllerKroneBeregner />));
    fireEvent.click(screen.getByRole("button", { name: "Kast mønten" }));
    expect(["Plat", "Krone"]).toContain(resultValue("Mønten viser"));
    expect(screen.getByText("Kast i alt").nextSibling?.textContent).toBe("1");
    expect(trackCalculation).toHaveBeenCalledWith("plat-eller-krone");
  });

  test("streakOf tæller ens i træk fra det seneste", () => {
    expect(streakOf([])).toBe(0);
    expect(streakOf(["plat"])).toBe(1);
    expect(streakOf(["krone", "krone", "plat", "krone"])).toBe(2);
  });

  test("resultatet står i en aria-live-region", () => {
    render(wrap(<PlatEllerKroneBeregner />));
    const card = screen.getByRole("region", { name: "Mønten viser" });
    expect(card.querySelector("[aria-live='polite']")).not.toBeNull();
  });
});

describe("terning", () => {
  test("slår det valgte antal og viser summen", () => {
    render(wrap(<TerningBeregner />));
    fireEvent.change(screen.getByLabelText("Antal terninger"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Slå med terningerne" }));
    const faces = screen.getAllByRole("img", { name: /^Terning \d viser [1-6]$/ });
    expect(faces).toHaveLength(3);
    const values = faces.map((f) => Number(f.getAttribute("aria-label")!.slice(-1)));
    expect(resultValue("Summen af terningerne")).toBe(String(values.reduce((a, b) => a + b, 0)));
  });
});

describe("lodtrækning", () => {
  test("trækker det ønskede antal forskellige vindere fra listen", () => {
    render(wrap(<LodtraekningBeregner />));
    fireEvent.change(screen.getByLabelText("Deltagere (én pr. linje)"), { target: { value: "Anna\nBo\nCarl\nDitte" } });
    const antal = screen.getByLabelText("Antal vindere");
    fireEvent.change(antal, { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Træk vindere" }));
    const items = screen.getByRole("region", { name: "Vinderne" }).querySelectorAll("ol li");
    const names = [...items].map((li) => li.textContent);
    expect(names).toHaveLength(3);
    expect(new Set(names).size).toBe(3);
    for (const name of names) expect(["Anna", "Bo", "Carl", "Ditte"]).toContain(name);
  });

  test("for mange vindere giver en fejl, ikke et crash", () => {
    render(wrap(<LodtraekningBeregner />));
    fireEvent.change(screen.getByLabelText("Deltagere (én pr. linje)"), { target: { value: "Anna, Bo" } });
    fireEvent.change(screen.getByLabelText("Antal vindere"), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Træk vindere" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Der er kun 2 navne på listen.");
  });

  test("tilfældigt tal holder sig i intervallet", () => {
    render(wrap(<LodtraekningBeregner />));
    fireEvent.change(screen.getByLabelText("Fra"), { target: { value: "5" } });
    fireEvent.change(screen.getByLabelText("Til"), { target: { value: "7" } });
    for (let i = 0; i < 20; i++) {
      fireEvent.click(screen.getByRole("button", { name: "Træk et tal" }));
      const v = Number(resultValue("Dit tilfældige tal"));
      expect(v >= 5 && v <= 7).toBe(true);
    }
  });

  test("fra større end til giver en fejl", () => {
    render(wrap(<LodtraekningBeregner />));
    fireEvent.change(screen.getByLabelText("Fra"), { target: { value: "10" } });
    fireEvent.change(screen.getByLabelText("Til"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Træk et tal" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Fra skal være mindre end eller lig med til.");
  });
});

describe("lykkehjul", () => {
  test("starter med en neutral liste og vælger et felt fra den", () => {
    render(wrap(<LykkehjulBeregner />));
    fireEvent.click(screen.getByRole("button", { name: "Drej hjulet" }));
    expect(DEFAULT_WHEEL).toContain(resultValue("Hjulet stoppede på"));
  });

  test("uden reduceret bevægelse vises vinderen først, når hjulet står stille", () => {
    vi.useFakeTimers();
    reducedMotion(false);
    render(wrap(<LykkehjulBeregner />));
    fireEvent.click(screen.getByRole("button", { name: "Drej hjulet" }));
    expect(resultValue("Hjulet stoppede på")).toBeNull();
    expect(screen.getByRole("button", { name: "Hjulet drejer …" })).toBeDisabled();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(DEFAULT_WHEEL).toContain(resultValue("Hjulet stoppede på"));
  });

  test("fjern vinder tager feltet af listen", () => {
    render(wrap(<LykkehjulBeregner />));
    fireEvent.click(screen.getByRole("button", { name: "Drej hjulet" }));
    const winner = resultValue("Hjulet stoppede på")!;
    fireEvent.click(screen.getByRole("button", { name: `Fjern ${winner} fra hjulet` }));
    const list = (screen.getByLabelText("Felter på hjulet (ét pr. linje)") as HTMLTextAreaElement).value.split("\n");
    expect(list).toHaveLength(DEFAULT_WHEEL.length - 1);
    expect(list).not.toContain(winner);
  });

  test("et delt hjul læses fra fragmentet efter hydrering", () => {
    window.history.replaceState(null, "", `/lykkehjul${encodeNamesFragment(["Ærø", "Bornholm"])}`);
    render(wrap(<LykkehjulBeregner />));
    expect((screen.getByLabelText("Felter på hjulet (ét pr. linje)") as HTMLTextAreaElement).value).toBe("Ærø\nBornholm");
  });

  test("et delt hjul læses også, når head-scriptet har fjernet fragmentet fra adressen", () => {
    window.history.replaceState(null, "", `/lykkehjul${encodeNamesFragment(["Ærø", "Bornholm"])}`);
    new Function(lykkehjulFragmentPrivacyScript)();
    expect(window.location.href).not.toContain("Bornholm");
    expect(window.location.hash).toBe("");
    render(wrap(<LykkehjulBeregner />));
    expect((screen.getByLabelText("Felter på hjulet (ét pr. linje)") as HTMLTextAreaElement).value).toBe("Ærø\nBornholm");
  });

  test("deling kopierer linket med felterne i fragmentet, men lægger dem ikke i adressen", async () => {
    window.history.replaceState(null, "", "/lykkehjul");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(wrap(<LykkehjulBeregner />));
    fireEvent.change(screen.getByLabelText("Felter på hjulet (ét pr. linje)"), { target: { value: "Anna\nBo" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Del hjulet" }));
    });
    // Analytics reads location.href, so the names must not be in it.
    expect(window.location.href).not.toMatch(/Anna|#n=/);
    expect(writeText.mock.calls[0][0]).toContain(encodeNamesFragment(["Anna", "Bo"]));
    for (const call of trackCalculation.mock.calls) expect(JSON.stringify(call)).not.toMatch(/Anna|Bo/);
  });

  test("uden adgang til udklipsholderen vises linket i et felt", async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("nej")) } });
    render(wrap(<LykkehjulBeregner />));
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Del hjulet" }));
    });
    expect((screen.getByLabelText("Link til hjulet") as HTMLInputElement).value).toContain("#n=");
    expect(window.location.hash).toBe("");
  });

  test("listen kan ikke ændres, mens hjulet drejer", () => {
    vi.useFakeTimers();
    reducedMotion(false);
    render(wrap(<LykkehjulBeregner />));
    fireEvent.click(screen.getByRole("button", { name: "Drej hjulet" }));
    expect(screen.getByLabelText("Felter på hjulet (ét pr. linje)")).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Tøm listen" })).toBeDisabled();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByLabelText("Felter på hjulet (ét pr. linje)")).not.toHaveAttribute("readonly");
  });

  test("kræver mindst to felter", () => {
    render(wrap(<LykkehjulBeregner />));
    fireEvent.change(screen.getByLabelText("Felter på hjulet (ét pr. linje)"), { target: { value: "Kun én" } });
    expect(screen.getByRole("button", { name: "Drej hjulet" })).toBeDisabled();
  });
});
