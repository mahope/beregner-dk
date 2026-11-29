"use client";

import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { useLocale } from "@/components/LocaleProvider";
import type { Locale } from "@/lib/i18n";
import { trackDa } from "@/lib/analytics-da";

const themeLabels = {
  da: { system: "Tema: Automatisk (følger system)", dark: "Tema: Mørk", light: "Tema: Lys", toggle: "Skift tema" },
  no: { system: "Tema: Automatisk (følger system)", dark: "Tema: Mørk", light: "Tema: Lys", toggle: "Bytt tema" },
  se: { system: "Tema: Automatiskt (följer system)", dark: "Tema: Mörkt", light: "Tema: Ljust", toggle: "Byt tema" },
} as const;

export default function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { locale } = useLocale();
  const l = themeLabels[locale as Locale] || themeLabels.da;

  const cycleTheme = () => {
    const themes: Array<"light" | "dark" | "system"> = ["light", "dark", "system"];
    const currentIndex = themes.indexOf(theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    setTheme(nextTheme);
    trackDa("tema_skiftet", { tema: nextTheme });
  };

  return (
    <button type="button"
      onClick={cycleTheme}
      className="theme-toggle inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
      title={theme === "system" ? l.system : theme === "dark" ? l.dark : l.light}
      aria-label={l.toggle}
    >
      {theme === "system" ? (
        <Monitor aria-hidden="true" className="h-[22px] w-[22px]" />
      ) : resolvedTheme === "dark" ? (
        <Moon aria-hidden="true" className="h-[22px] w-[22px]" />
      ) : (
        <Sun aria-hidden="true" className="h-[22px] w-[22px]" />
      )}
    </button>
  );
}
