import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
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
  const graense = () => screen.getByText("Din beløbsgrænse").parentElement?.textContent;
  expect(graense()).toContain("9.900");
  fireEvent.click(screen.getByLabelText("2027"));
  expect(graense()).toContain("66.000");
  fireEvent.click(screen.getByLabelText("2026"));
  expect(graense()).toContain("9.900");
});
