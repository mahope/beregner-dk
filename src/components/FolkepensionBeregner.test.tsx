import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import type { ComponentProps } from "react";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { satserFor } from "@/lib/satser";
import FolkepensionBeregner from "./FolkepensionBeregner";
import { LocaleProvider } from "./LocaleProvider";

function vis(props: ComponentProps<typeof FolkepensionBeregner>) {
  return render(
    <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
      <FolkepensionBeregner {...props} />
    </LocaleProvider>,
  );
}

const kr = (v: number) => Math.round(v).toLocaleString("da-DK");

function resultat() {
  return document.querySelector("[data-result-value]")?.textContent ?? "";
}

function skriv(label: string | RegExp, tekst: string) {
  const felt = screen.getByLabelText(label);
  fireEvent.change(felt, { target: { value: tekst } });
  fireEvent.blur(felt);
}

afterEach(cleanup);

describe("FolkepensionBeregner", () => {
  test("viser folkepension pr. måned for det valgte år, og årvælgeren skifter satser", () => {
    vis({ standardAar: 2027, valgbareAar: [2026, 2027] });
    skriv(/Din indkomst ud over folkepension/, "0");
    expect(resultat()).toContain(kr(satserFor(2027).folkepension.iAlt.enlig));
    fireEvent.click(screen.getByLabelText("2026"));
    expect(resultat()).toContain(kr(satserFor(2026).folkepension.iAlt.enlig));
  });

  test("spørger kun om partneren for gifte og samlevende", () => {
    vis({ standardAar: 2027 });
    expect(screen.queryByLabelText(/samleverens indkomst/)).toBeNull();
    fireEvent.click(screen.getByLabelText("Gift eller samlevende"));
    expect(screen.getByLabelText(/samleverens indkomst/)).toBeTruthy();
    skriv(/Din indkomst ud over folkepension/, "0");
    expect(resultat()).toContain(kr(satserFor(2027).folkepension.iAlt.samlevende));
  });

  test("ældrecheck-fokus viser 0 kr. og årsagen, når formuen er over grænsen", () => {
    const s = satserFor(2027).pensionstillaeg.aeldrecheck;
    vis({ fokus: "aeldrecheck", standardAar: 2027 });
    skriv(/Din indkomst ud over folkepension/, "0");
    expect(resultat()).toContain(kr(s.maksBeloeb));
    skriv(/likvide formue/, String(s.formuegraense + 1));
    expect(resultat()).toMatch(/^0 kr/);
    expect(screen.getAllByText(/Ingen ældrecheck/).length).toBeGreaterThan(0);
  });
});
