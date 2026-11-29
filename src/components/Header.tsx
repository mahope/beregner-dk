"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import dynamic from "next/dynamic";

// The search box (and its synonym table) loads on first use, so it adds no
// JavaScript to a page until someone actually searches.
const SearchBar = dynamic(() => import("./SearchBar"), { ssr: false });
import { useLocale } from "./LocaleProvider";
import { getNavigation, type NavItem } from "@/lib/navigation";
import { CalcIcon } from "@/components/ui/icons";
import { getTranslations } from "@/lib/i18n";
import { trackDa } from "@/lib/analytics-da";
import { showsAdSettings } from "@/lib/ads";
import { AdPreferenceToggle } from "./ads/AdPreferenceToggle";

/*
 * Site header: logo, search on every page, category menu and theme toggle.
 * Sizes inside the bar are px on purpose: at 150 % text zoom the text grows,
 * the icons and their 44 px targets do not, so the bar never overflows.
 */

const headerLabels = {
  da: { menu: "Menu", closeMenu: "Luk menu", search: "Søg", closeSearch: "Luk søgning", main: "Hovedmenu", tools: "Søg, tema og menu" },
  no: { menu: "Meny", closeMenu: "Lukk meny", search: "Søk", closeSearch: "Lukk søk", main: "Hovedmeny", tools: "Søk, tema og meny" },
  se: { menu: "Meny", closeMenu: "Stäng meny", search: "Sök", closeSearch: "Stäng sök", main: "Huvudmeny", tools: "Sök, tema och meny" },
} as const;

const iconButton =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink";

/** The mark: a petrol tile with an equals sign. The answer, not the keypad. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" className={className}>
      <rect width="28" height="28" rx="7" fill="var(--color-accent)" />
      <rect x="7" y="9.5" width="14" height="3" rx="1.5" fill="var(--color-on-accent)" />
      <rect x="7" y="15.5" width="14" height="3" rx="1.5" fill="var(--color-on-accent)" />
    </svg>
  );
}

function DesktopMenu({ item, open, onToggle, onClose }: { item: NavItem; open: boolean; onToggle: () => void; onClose: () => void }) {
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  if (!item.children) {
    return (
      <Link href={item.href ?? "/"} className="whitespace-nowrap rounded-md px-2.5 py-2 text-[15px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink">
        {item.name}
      </Link>
    );
  }

  return (
    <div
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          onClose();
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className={`flex h-11 items-center gap-1 whitespace-nowrap rounded-md px-2.5 text-[15px] font-medium transition-colors ${
          open ? "bg-surface-2 text-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
        }`}
      >
        {item.name}
        <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border border-line bg-surface py-1.5 shadow-overlay"
      >
        <ul>
          {item.children.map((child) => (
            <li key={child.href}>
              <Link
                href={child.href}
                onClick={onClose}
                className="flex min-h-10 items-center gap-2.5 px-4 py-2 text-[15px] text-ink-2 hover:bg-surface-2 hover:text-ink"
              >
                <CalcIcon href={child.href} className="h-4 w-4 flex-shrink-0 text-ink-3" />
                {child.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Tailwind's `lg` breakpoint, where the mobile menu is hidden. */
const DESKTOP_QUERY = "(min-width: 64rem)";

function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [locked]);
}

function MobileMenu({
  open,
  onClose,
  navigation,
  allCalculatorsLabel,
  label,
  closeLabel,
  id,
  showAdPreference,
}: {
  open: boolean;
  onClose: () => void;
  navigation: NavItem[];
  allCalculatorsLabel: string;
  label: string;
  closeLabel: string;
  id: string;
  showAdPreference: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  useBodyScrollLock(open);

  // The panel is lg:hidden. If the window grows to desktop width while it is
  // open, close it, or the body would stay scroll-locked behind a menu that
  // is no longer shown.
  useEffect(() => {
    if (!open || typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia(DESKTOP_QUERY);
    if (desktop.matches) {
      onClose();
      return;
    }
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) onClose();
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
  }, [open]);

  // Focus trap: Tab and Shift+Tab cycle inside the panel; Escape closes.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusable = [...panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter(
      (el) => !el.closest("[hidden]"),
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="absolute inset-x-0 top-full z-40 h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain border-t border-line bg-canvas lg:hidden"
    >
      <nav className="mx-auto max-w-6xl space-y-1 p-4">
        {/* A close control inside the modal, for screen readers that keep the
            reading cursor within aria-modal and for touch without Escape. */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <X aria-hidden="true" className="h-5 w-5" />
            {closeLabel}
          </button>
        </div>
        <Link href="/" onClick={onClose} className="flex min-h-12 items-center rounded-md px-3 font-semibold text-ink hover:bg-surface-2">
          {allCalculatorsLabel}
        </Link>
        {navigation.map((item) =>
          item.children ? (
            <div key={item.name}>
              <button
                type="button"
                aria-expanded={openCategory === item.name}
                onClick={() => setOpenCategory(openCategory === item.name ? null : item.name)}
                className="flex min-h-12 w-full items-center justify-between rounded-md px-3 text-left font-semibold text-ink hover:bg-surface-2"
              >
                {item.name}
                <ChevronDown aria-hidden="true" className={`h-5 w-5 text-ink-3 transition-transform ${openCategory === item.name ? "rotate-180" : ""}`} />
              </button>
              {openCategory === item.name && (
                <ul className="mb-2 ml-3 border-l-2 border-line pl-2">
                  {item.children.map((child) => (
                    <li key={child.href}>
                      <Link
                        href={child.href}
                        onClick={onClose}
                        className="flex min-h-11 items-center gap-2.5 rounded-md px-3 text-ink-2 hover:bg-surface-2 hover:text-ink"
                      >
                        <CalcIcon href={child.href} className="h-4 w-4 flex-shrink-0 text-ink-3" />
                        {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <Link key={item.name} href={item.href ?? "/"} onClick={onClose} className="flex min-h-12 items-center rounded-md px-3 font-semibold text-ink hover:bg-surface-2">
              {item.name}
            </Link>
          ),
        )}
        {showAdPreference && <AdPreferenceToggle source="menu" className="mt-4 border-t border-line px-3 pt-4 text-ink-2" />}
      </nav>
    </div>
  );
}

export default function Header() {
  const { locale, domainConfig } = useLocale();
  const navigation = getNavigation(locale);
  const t = getTranslations(locale);
  const l = headerLabels[locale as keyof typeof headerLabels] ?? headerLabels.da;
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [desktopSearch, setDesktopSearch] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuId = useId();
  const searchId = useId();

  // Close everything on navigation.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setDesktopSearch(false);
    setOpenDropdown(null);
  }, [pathname]);

  // Desktop dropdowns close on outside click.
  useEffect(() => {
    if (!openDropdown) return;
    const onDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenDropdown(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [openDropdown]);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    searchButtonRef.current?.focus();
  }, []);

  const siteName = domainConfig.siteName;
  const shortName = siteName.split(".")[0];

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface print:static">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4">
        <Link href="/" className="mr-auto flex min-w-0 items-center gap-2.5 rounded-md py-1 text-ink lg:shrink-0" aria-label={siteName}>
          <LogoMark className="shrink-0" />
          <span className="truncate text-[19px] font-bold tracking-tight">
            <span className="hidden sm:inline">{siteName}</span>
            <span className="sm:hidden">{shortName}</span>
          </span>
        </Link>

        <nav ref={navRef} aria-label={l.main} className="hidden items-center gap-0.5 lg:flex">
          {navigation.map((item) => (
            <DesktopMenu
              key={item.name}
              item={item}
              open={openDropdown === item.name}
              onToggle={() => setOpenDropdown(openDropdown === item.name ? null : item.name)}
              onClose={() => setOpenDropdown(null)}
            />
          ))}
        </nav>

        <div className="hidden w-56 xl:block">
          {desktopSearch ? (
            <SearchBar variant="header" autoFocus onNavigate={() => setDesktopSearch(false)} />
          ) : (
            <button
              type="button"
              onClick={() => setDesktopSearch(true)}
              onFocus={() => setDesktopSearch(true)}
              className="flex min-h-11 w-full items-center gap-2 rounded-md border border-line bg-surface px-3 text-left text-base text-ink-3 hover:border-line-strong"
            >
              <Search aria-hidden="true" className="h-[18px] w-[18px]" />
              <span className="truncate">{t.ui.searchPlaceholder}</span>
            </button>
          )}
        </div>

        <div role="group" aria-label={l.tools} className="flex shrink-0 items-center gap-1">
          <button
            ref={searchButtonRef}
            type="button"
            className={`${iconButton} xl:hidden`}
            aria-expanded={searchOpen}
            aria-controls={searchId}
            aria-label={searchOpen ? l.closeSearch : l.search}
            onClick={() => {
              setMenuOpen(false);
              setSearchOpen((o) => !o);
            }}
          >
            {searchOpen ? <X aria-hidden="true" className="h-[22px] w-[22px]" /> : <Search aria-hidden="true" className="h-[22px] w-[22px]" />}
          </button>

          <ThemeToggle />

          <button
            ref={menuButtonRef}
            type="button"
            className={`${iconButton} lg:hidden`}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? l.closeMenu : l.menu}
            onClick={() => {
              setSearchOpen(false);
              if (!menuOpen) trackDa("mobilmenu_aabnet");
              setMenuOpen((o) => !o);
            }}
          >
            {menuOpen ? <X aria-hidden="true" className="h-6 w-6" /> : <Menu aria-hidden="true" className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div id={searchId} className="border-t border-line bg-surface px-4 py-3 xl:hidden">
          <div className="mx-auto max-w-xl">
            <SearchBar variant="header" autoFocus onNavigate={() => setSearchOpen(false)} onEscape={closeSearch} />
          </div>
        </div>
      )}

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        navigation={navigation}
        allCalculatorsLabel={t.nav.allCalculators}
        label={l.main}
        closeLabel={l.closeMenu}
        id={menuId}
        showAdPreference={showsAdSettings(locale)}
      />
    </header>
  );
}
