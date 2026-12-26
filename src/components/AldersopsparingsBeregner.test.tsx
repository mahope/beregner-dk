import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import AldersopsparingsBeregner from "./AldersopsparingsBeregner";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";

afterEach(cleanup);

test("årgang 1966 når syvårsgrænsen i 2027, uanset dags dato", () => {
  render(
    <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
      <AldersopsparingsBeregner standardAar={2026} valgbareAar={[2026, 2027]} />
    </LocaleProvider>,
  );
  fireEvent.change(screen.getByLabelText("Dit fødselsår"), { target: { value: "1966" } });
  expect(screen.getByText("PAL-skat, 15,3 % af afkastet")).toBeTruthy();
  const graense = () => screen.getByText("Din beløbsgrænse").parentElement?.textContent;
  expect(graense()).toContain("9.900");
  expect(screen.getByText("Året det høje beløb slår til").parentElement?.textContent).toContain("66.000");
  fireEvent.change(screen.getByLabelText("Årlig indbetaling"), { target: { value: "20000" } });
  fireEvent.change(screen.getByLabelText("Antal år du indbetaler"), { target: { value: "2" } });
  expect(screen.getByText("Samlet afgift via årsopgørelsen").parentElement?.textContent).toContain("2.020");
  fireEvent.click(screen.getByLabelText("2027"));
  expect(graense()).toContain("66.000");
  fireEvent.click(screen.getByLabelText("2026"));
  expect(graense()).toContain("9.900");
});

test("kopiteksten har kun afgiftslinjen, når der er en afgift", () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  render(
    <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
      <AldersopsparingsBeregner standardAar={2026} valgbareAar={[2026, 2027]} />
    </LocaleProvider>,
  );
  const kopier = (indbetaling: string) => {
    fireEvent.change(screen.getByLabelText("Årlig indbetaling"), { target: { value: indbetaling } });
    fireEvent.click(screen.getByRole("button", { name: /kopi/i }));
    return String(writeText.mock.lastCall?.[0]);
  };
  const udenAfgift = kopier("9900");
  expect(udenAfgift).toContain("Indbetalt:");
  expect(udenAfgift).not.toContain("Samlet afgift");
  expect(kopier("20000")).toContain("Samlet afgift via årsopgørelsen:");
});

test("sammenligningen med frie midler trækker afgiften fra i forskellen", () => {
  render(
    <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
      <AldersopsparingsBeregner standardAar={2027} valgbareAar={[2026, 2027]} />
    </LocaleProvider>,
  );
  const afgiftslinje = "Afgift for at indbetale over grænsen";
  const forskel = () => screen.getByText("Forskel").parentElement?.textContent;
  fireEvent.change(screen.getByLabelText("Dit fødselsår"), { target: { value: "1990" } });
  fireEvent.change(screen.getByLabelText("Antal år du indbetaler"), { target: { value: "5" } });
  expect(screen.queryByText(afgiftslinje)).toBeNull();
  expect(forskel()).toContain("+ ");

  fireEvent.change(screen.getByLabelText("Årlig indbetaling"), { target: { value: "20000" } });
  expect(screen.getByText(afgiftslinje).parentElement?.textContent).toContain("- 9.800 kr.");
  expect(forskel()).toContain("- 4.418 kr.");
});

test("det urørte standardbeløb følger året, et tastet beløb bliver stående", () => {
  render(
    <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
      <AldersopsparingsBeregner standardAar={2027} valgbareAar={[2026, 2027]} />
    </LocaleProvider>,
  );
  const felt = () => (screen.getByLabelText("Årlig indbetaling") as HTMLInputElement).value;
  expect(felt()).toBe("10200");
  fireEvent.click(screen.getByLabelText("2026"));
  expect(felt()).toBe("9900");
  fireEvent.change(screen.getByLabelText("Årlig indbetaling"), { target: { value: "5000" } });
  fireEvent.click(screen.getByLabelText("2027"));
  expect(felt()).toBe("5000");
  fireEvent.click(screen.getByRole("button", { name: /nulstil/i }));
  expect(felt()).toBe("10200");
});
