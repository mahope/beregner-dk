import type { ReactNode } from "react";
import Link from "next/link";
import { BreadcrumbSchema } from "@/components/StructuredData";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getTranslations } from "@/lib/i18n";
import { localizedPath } from "@/lib/locale-slugs";
import { getRouteDecision } from "@/lib/routing";

const NAV_LABEL: Record<string, string> = { da: "Brødkrumme", no: "Brødsmuler", se: "Brödsmulor" };

interface BreadcrumbItem {
  name: string;
  /** Visible text when it differs from `name`, e.g. a title that follows the year selector. */
  label?: ReactNode;
  href: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

/**
 * Renders both visible breadcrumb navigation and JSON-LD BreadcrumbSchema.
 * Items should NOT include "Forside" — it is prepended automatically.
 *
 * Usage:
 *   <Breadcrumbs items={[{ name: "Sundhed", href: "/kategori/sundhed" }, { name: "BMI Beregner", href: "/bmi" }]} />
 *   → Forside / Sundhed / BMI Beregner
 *
 * A crumb is only rendered as a link when its href actually resolves on the
 * current domain. Sections that exist on one domain only (e.g. /kategori and
 * /blog are Danish) would otherwise hand Swedish and Norwegian visitors a 404,
 * both in the visible trail and in the BreadcrumbList JSON-LD.
 */
export default async function Breadcrumbs({ items }: BreadcrumbsProps) {
  const domainConfig = await getCurrentDomainConfig();
  const t = getTranslations(domainConfig.locale);
  const baseUrl = domainConfig.baseUrl;
  const homeName = t.nav.home;

  // Callers pass the internal (Danish) slug; the trail links to the slug this
  // domain actually serves, so it never hands out a URL that is a 301.
  const allItems = [{ name: homeName, href: "/" } as BreadcrumbItem, ...items].map((item) => ({
    ...item,
    href: localizedPath(item.href, domainConfig.locale),
  }));
  const lastIndex = allItems.length - 1;
  const isLinkable = (item: BreadcrumbItem, index: number) =>
    index < lastIndex &&
    ["allow", "rewrite"].includes(getRouteDecision(domainConfig, item.href).type);

  const schemaItems = allItems
    .filter((item, index) => isLinkable(item, index) || index === lastIndex)
    .map((item, index, items) => ({
      name: item.name,
      url: index < items.length - 1
        ? `${baseUrl}${item.href}`.replace(/\/$/, "")
        : undefined,
    }));

  return (
    <>
      <BreadcrumbSchema items={schemaItems} />
      <nav aria-label={NAV_LABEL[domainConfig.locale] ?? NAV_LABEL.da} className="mb-3 text-sm text-ink-3">
        <ol className="flex flex-wrap items-center gap-1">
          {allItems.map((item, index) => (
            // On phones the current page is the H1 right below; showing it twice
            // made the trail wrap with a dangling slash.
            <li key={item.href} className={index === lastIndex && index > 1 ? "hidden items-center gap-1 sm:flex" : "flex items-center gap-1"}>
              {index > 0 && (
                <span className="text-line-strong" aria-hidden="true">/</span>
              )}
              {isLinkable(item, index) ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-6 items-center underline-offset-2 transition-colors hover:text-accent hover:underline"
                >
                  {item.label ?? item.name}
                </Link>
              ) : (
                <span
                  aria-current={index === lastIndex ? "page" : undefined}
                  className={index === lastIndex ? "text-ink-2" : "text-ink-3"}
                >
                  {item.label ?? item.name}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
