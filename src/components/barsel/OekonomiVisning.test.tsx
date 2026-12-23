import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { analyserPlan } from "@/lib/barsel/motor";
import { beregnOekonomi } from "@/lib/barsel/oekonomi";
import { standardPlan } from "@/lib/barsel/skabeloner";
import OekonomiVisning from "./OekonomiVisning";

const IDAG = "2026-09-25";

function visning(dato: string) {
  const base = standardPlan(IDAG);
  const plan = {
    ...base,
    dato,
    foraeldre: base.foraeldre.map((f, i) => ({
      ...f,
      maanedsloen: 60000,
      loenUnderBarsel: [],
      perioder: i === 0 ? [{ start: 0, slut: 10, type: "orlov" as const }] : [],
    })),
  };
  const analyse = analyserPlan(plan, IDAG);
  const { container } = render(
    <OekonomiVisning plan={plan} analyse={analyse} oekonomi={beregnOekonomi(plan, analyse)} />,
  );
  return container.textContent ?? "";
}

test("a plan across New Year shows both weekly rates and the date of the new one", () => {
  expect(visning("2026-12-07")).toContain("5.085 kr./uge før skat (5.195 kr. fra 4. januar 2027)");
});

test("a plan inside 2027 shows one weekly rate", () => {
  const tekst = visning("2027-03-01");
  expect(tekst).toContain("5.195 kr./uge før skat");
  expect(tekst).not.toContain("5.195 kr. fra");
});
