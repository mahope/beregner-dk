import { beforeEach, describe, expect, it } from "vitest";
import { markScrollRegions } from "./ScrollRegions";

/** jsdom has no layout, so the test supplies the two widths. */
function setWidths(el: Element, scrollWidth: number, clientWidth: number) {
  Object.defineProperty(el, "scrollWidth", { configurable: true, value: scrollWidth });
  Object.defineProperty(el, "clientWidth", { configurable: true, value: clientWidth });
}

describe("markScrollRegions", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="wrapper" class="overflow-x-auto" style="overflow-x: auto"><table><tbody><tr><td>1</td></tr></tbody></table></div>
      <table id="prose" style="display: block; overflow-x: auto"><tbody><tr><td>1</td></tr></tbody></table>
      <div id="own" class="overflow-x-auto" style="overflow-x: auto" tabindex="0" role="region" aria-label="Satser"></div>
      <ul id="suggestions" class="overflow-y-auto" style="overflow-y: auto" role="listbox" aria-label="Forslag"></ul>`;
  });
  const get = (id: string) => document.getElementById(id) as HTMLElement;

  it("makes an overflowing container a named tab stop", () => {
    setWidths(get("wrapper"), 600, 300);
    markScrollRegions(document, "Tabel, der kan rulles");
    expect(get("wrapper")).toHaveAttribute("tabindex", "0");
    expect(get("wrapper")).toHaveAttribute("role", "group");
    expect(get("wrapper")).toHaveAttribute("aria-label", "Tabel, der kan rulles");
  });

  it("keeps the table role on a table that scrolls by itself", () => {
    setWidths(get("prose"), 600, 300);
    markScrollRegions(document, "Tabel, der kan rulles");
    expect(get("prose")).toHaveAttribute("tabindex", "0");
    expect(get("prose")).not.toHaveAttribute("role");
  });

  it("adds no tab stop when nothing overflows, and removes it again after a resize", () => {
    markScrollRegions(document, "x");
    expect(get("wrapper")).not.toHaveAttribute("tabindex");
    setWidths(get("wrapper"), 600, 300);
    markScrollRegions(document, "x");
    setWidths(get("wrapper"), 600, 600);
    markScrollRegions(document, "x");
    for (const name of ["tabindex", "role", "aria-label"]) expect(get("wrapper")).not.toHaveAttribute(name);
  });

  it("leaves a region that names itself alone", () => {
    setWidths(get("own"), 600, 300);
    markScrollRegions(document, "x");
    expect(get("own")).toHaveAttribute("role", "region");
    expect(get("own")).toHaveAttribute("aria-label", "Satser");
    expect(get("own")).toHaveAttribute("tabindex", "0");
  });

  it("leaves a scrolling suggestion list alone", () => {
    const list = get("suggestions");
    Object.defineProperty(list, "scrollHeight", { configurable: true, value: 600 });
    Object.defineProperty(list, "clientHeight", { configurable: true, value: 300 });
    markScrollRegions(document, "x");
    expect(list).toHaveAttribute("role", "listbox");
    expect(list).toHaveAttribute("aria-label", "Forslag");
    expect(list).not.toHaveAttribute("tabindex");
  });
});
