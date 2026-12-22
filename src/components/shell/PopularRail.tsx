import Link from "next/link";
import { CalcIcon } from "@/components/ui/icons";
import { getPopularCalculators } from "@/lib/calculator-list";
import { t, type Locale } from "@/lib/i18n";
import { localizedPath } from "@/lib/locale-slugs";

/**
 * Desktop rail with the most used calculators, for CalculatorShell's `rail`.
 * A server component: the list is resolved on the server, so the calculator
 * list never ships to the browser (the client Sidebar costs ~8.5 KB gzip).
 */
export function PopularRail({ locale, currentHref }: { locale: Locale; currentHref?: string }) {
  const current = currentHref && localizedPath(currentHref, locale);
  const items = getPopularCalculators(locale).filter((b) => b.href !== current);

  return (
    <aside className="hidden shrink-0 lg:block lg:w-[18rem]">
      <nav aria-labelledby="populaere-beregnere" className="sticky top-24 rounded-lg border border-line bg-surface p-4">
        <h2 id="populaere-beregnere" className="mb-2 text-[0.9375rem] font-semibold text-ink">
          {t(locale, "ui.popularCalculators")}
        </h2>
        <ul>
          {items.map((b) => (
            <li key={b.href}>
              <Link
                href={b.href}
                className="flex min-h-10 items-center gap-2.5 rounded-md px-2 text-[0.9375rem] text-ink-2 hover:bg-surface-2 hover:text-ink"
              >
                <CalcIcon href={b.href} className="h-[18px] w-[18px] shrink-0 text-ink-3" aria-hidden="true" />
                {b.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
