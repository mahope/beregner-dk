import { afterEach, describe, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { getHomeCalculators } from "@/lib/home-data";
import SearchBar from "./SearchBar";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { getSearchContent } from "@/lib/search-content";

const placeholders = {
  da: "Søg blandt alle beregnere...",
  no: "Søk blant alle kalkulatorer...",
  se: "Sök bland alla kalkylatorer...",
} as const;

const adultBmi = {
  title: "BMI Beregner for voksne",
  description: "Beregn BMI for voksne",
  href: "/bmi",
  category: "Sundhed",
};

const childBmiGuide = getSearchContent("da")[0];

function renderSearch(beregnere = [adultBmi, childBmiGuide]) {
  return render(
    <LocaleProvider locale="da" domainConfig={getDomainConfigByLocale("da")}>
      <SearchBar beregnere={beregnere} />
    </LocaleProvider>
  );
}

describe("SearchBar", () => {
  afterEach(() => {
    cleanup();
  });

  test.each(["da", "no", "se"] as const)(
    "uses accessible %s search text",
    (locale) => {
      render(
        <LocaleProvider
          locale={locale}
          domainConfig={getDomainConfigByLocale(locale)}
        >
          <SearchBar beregnere={[]} />
        </LocaleProvider>
      );

      const input = screen.getByRole("combobox", { name: placeholders[locale] });
      expect(input).toHaveAttribute("placeholder", placeholders[locale]);
    }
  );

  test("routes a child BMI query to the guide", () => {
    renderSearch();
    const input = screen.getByRole("combobox", { name: placeholders.da });

    fireEvent.change(input, { target: { value: "BMI for mit barn" } });

    const results = screen.getAllByRole("option");
    expect(results).toHaveLength(1);
    expect(results[0].querySelector("a")).toHaveAttribute("href", childBmiGuide.href);
  });

  test("keeps adult BMI queries on the adult calculator", () => {
    renderSearch();
    const input = screen.getByRole("combobox", { name: placeholders.da });

    fireEvent.change(input, { target: { value: "BMI for voksne" } });

    const results = screen.getAllByRole("option");
    expect(results[0].querySelector("a")).toHaveAttribute("href", adultBmi.href);
  });

  test.each([
    ["hvad får jeg udbetalt", "/loen-efter-skat"],
    ["a-kasse", "/dagpenge"],
    ["huslån", "/boliglaan"],
    [" EL ", "/elberegner"],
  ])("matches the Danish synonym %s", (query, href) => {
    renderSearch([
      ...getHomeCalculators("da").map(({ title, description, href, category }) => ({ title, description, href, category })),
      ...getSearchContent("da"),
    ]);
    fireEvent.change(screen.getByRole("combobox", { name: placeholders.da }), {
      target: { value: query },
    });
    expect(screen.getAllByRole("option")[0].querySelector("a")).toHaveAttribute("href", href);
  });

  test("does not open an empty result list", () => {
    renderSearch();
    const input = screen.getByRole("combobox", { name: placeholders.da });

    fireEvent.change(input, { target: { value: "xyzzy" } });

    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  test("supports keyboard selection and Escape", () => {
    renderSearch();
    const input = screen.getByRole("combobox", { name: placeholders.da });

    fireEvent.change(input, { target: { value: "BMI for mit barn" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    // Ids are unique per search box (the header and the homepage both have one).
    expect(input.getAttribute("aria-activedescendant")).toBe(screen.getAllByRole("option")[0].id);

    fireEvent.keyDown(input, { key: "Escape" });
    expect(input).toHaveAttribute("aria-expanded", "false");
    expect(input).not.toHaveAttribute("aria-activedescendant");
  });
});
