import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { describe, expect, it } from "vitest";
import AegloesningBeregner from "./AegloesningBeregner";
import AfkastBeregner from "./AfkastBeregner";
import ElbilBenzinBeregner from "./ElbilBenzinBeregner";
import EnRepMaxBeregner from "./EnRepMaxBeregner";
import FartBeregner from "./FartBeregner";
import KropsfedtBeregner from "./KropsfedtBeregner";
import { LocaleProvider } from "./LocaleProvider";
import OhmBeregner from "./OhmBeregner";
import PlanetVaegtBeregner from "./PlanetVaegtBeregner";
import ProteinbehovBeregner from "./ProteinbehovBeregner";
import SparemaalBeregner from "./SparemaalBeregner";
import TemperaturBeregner from "./TemperaturBeregner";
import VandbehovBeregner from "./VandbehovBeregner";
import { getDomainConfig } from "@/lib/domain-config";

const calculators: Record<string, ComponentType> = {
  AegloesningBeregner, AfkastBeregner, ElbilBenzinBeregner, EnRepMaxBeregner, FartBeregner, KropsfedtBeregner,
  OhmBeregner, PlanetVaegtBeregner, ProteinbehovBeregner, SparemaalBeregner, TemperaturBeregner, VandbehovBeregner,
};

/** axe found fields here whose visible label named nothing (WCAG 4.1.2). */
describe("every field has a label of its own", () => {
  it.each(Object.entries(calculators))("%s", (_name, Calculator) => {
    const { container } = render(
      <LocaleProvider locale="da" domainConfig={getDomainConfig("minberegner.dk")}>
        <Calculator />
      </LocaleProvider>,
    );
    const fields = [...container.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input, select")];
    expect(fields.length).toBeGreaterThan(0);
    const names = fields.map((field) => field.labels?.[0]?.textContent?.trim() || field.getAttribute("aria-label"));
    expect(names.filter((name) => !name)).toEqual([]);
    expect(new Set(names).size).toBe(names.length);
  });
});
