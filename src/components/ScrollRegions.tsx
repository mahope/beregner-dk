"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";

const labels = {
  da: "Tabel, der kan rulles",
  no: "Tabell som kan rulles",
  se: "Tabell som kan rullas",
} as const;

const SCROLLERS = "table, .overflow-x-auto, .overflow-y-auto";

/** Makes the wide tables in `root` that scroll right now reachable by keyboard. */
export function markScrollRegions(root: ParentNode, label: string) {
  for (const el of root.querySelectorAll<HTMLElement>(SCROLLERS)) {
    const marked = el.dataset.scrollRegion !== undefined;
    // Leave alone what a component already made focusable or gave a role, such as a listbox.
    if (!marked && (el.hasAttribute("tabindex") || el.hasAttribute("role"))) continue;
    const { overflowX, overflowY } = getComputedStyle(el);
    const scrolls =
      (/auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth) ||
      (/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight);
    if (scrolls === marked) continue;
    if (scrolls) {
      el.dataset.scrollRegion = "";
      el.tabIndex = 0;
      // A <table> keeps its own role and name.
      if (el.tagName !== "TABLE") {
        el.setAttribute("role", "group");
        el.setAttribute("aria-label", label);
      }
    } else {
      for (const name of ["data-scroll-region", "tabindex", "role", "aria-label"]) el.removeAttribute(name);
    }
  }
}

/**
 * Safari does not put scroll containers in the tab order, so a table that
 * scrolls sideways on a phone or at high zoom was out of reach without a
 * pointer (WCAG 2.1.1). Only the tables that overflow become tab stops.
 */
export function ScrollRegions() {
  const { locale } = useLocale();
  const pathname = usePathname();
  const label = labels[locale as keyof typeof labels] ?? labels.da;

  // `pathname` is a dependency because a new page has new tables.
  useEffect(() => {
    const main = document.getElementById("main-content");
    if (!main || typeof ResizeObserver === "undefined") return;
    // Fires at once, and again when the width or the content height changes.
    const observer = new ResizeObserver(() => markScrollRegions(main, label));
    observer.observe(main);
    return () => observer.disconnect();
  }, [pathname, label]);

  return null;
}
