import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import Header from "./Header";
import { LocaleProvider } from "./LocaleProvider";
import { getDomainConfig } from "@/lib/domain-config";
// The header search loads this index lazily. Load it up front, so the import
// cannot still be running when the test file ends.
import "@/lib/search-index-light";

vi.mock("next/navigation", () => ({ usePathname: () => "/bmi" }));

// jsdom's viewport is 1024px wide, which matches the desktop query and closes
// the mobile menu as soon as it opens. These tests run at phone width.
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.style.overflow = "";
});

function renderHeader() {
  return render(
    <LocaleProvider locale="da" domainConfig={getDomainConfig("localhost")}>
      <Header />
    </LocaleProvider>,
  );
}

describe("Header", () => {
  test("mobile menu button is labelled in Danish and reports its state", () => {
    renderHeader();
    const button = screen.getByRole("button", { name: "Menu" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAccessibleName("Luk menu");
    expect(screen.getByRole("dialog", { name: "Hovedmenu" })).toBeInTheDocument();
  });

  test("Escape closes the menu and returns focus to the button", () => {
    renderHeader();
    const button = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(button);
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(button);
  });

  test("locks page scroll while the menu is open", () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(document.body.style.overflow).toBe("");
  });

  test("the dialog has its own close button", () => {
    renderHeader();
    const button = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(button);
    const dialog = screen.getByRole("dialog");
    const close = [...dialog.querySelectorAll("button")].find((b) => b.textContent === "Luk menu");
    expect(close).toBeDefined();
    fireEvent.click(close as HTMLButtonElement);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(button);
  });

  test("growing the window to desktop width closes the menu and unlocks scroll", () => {
    let listener: ((e: { matches: boolean }) => void) | null = null;
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => {
        listener = cb;
      },
      removeEventListener: () => {},
    }));
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    expect(document.body.style.overflow).toBe("hidden");
    expect(listener).not.toBeNull();
    act(() => listener?.({ matches: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
  });

  test("opening the menu at desktop width closes it at once and leaves scroll unlocked", () => {
    vi.stubGlobal("matchMedia", () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    renderHeader();
    const button = screen.getByRole("button", { name: "Menu" });
    fireEvent.click(button);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(document.body.style.overflow).toBe("");
  });

  test("Tab from the last item wraps to the first (focus trap)", () => {
    renderHeader();
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    const dialog = screen.getByRole("dialog");
    const focusable = dialog.querySelectorAll<HTMLElement>("a[href], button");
    const last = focusable[focusable.length - 1];
    last.focus();
    fireEvent.keyDown(dialog, { key: "Tab" });
    expect(document.activeElement).toBe(focusable[0]);
  });

  test("search is available on every page from the header", async () => {
    renderHeader();
    const toggle = screen.getAllByRole("button", { name: "Søg" })[0];
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    // The search box is loaded on first use (next/dynamic).
    expect((await screen.findAllByRole("combobox")).length).toBeGreaterThan(0);
    // Opening it also loads the search index. An import still running when the
    // file ends fails the whole run with an unhandled rejection.
    await act(() => vi.dynamicImportSettled());
  });

  test("desktop category menus expose aria-expanded and close on Escape", () => {
    renderHeader();
    const okonomi = screen.getByRole("button", { name: "Økonomi" });
    expect(okonomi).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(okonomi);
    expect(okonomi).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(okonomi, { key: "Escape" });
    expect(okonomi).toHaveAttribute("aria-expanded", "false");
  });
});
