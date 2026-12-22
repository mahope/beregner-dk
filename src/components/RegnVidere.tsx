import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CalcIcon } from "@/components/ui/icons";
import { REGN_VIDERE } from "@/lib/regn-videre";

/**
 * Reader-specific links on the most visited Danish pages. Clicks are counted
 * as `intern_link` with zone `regn-videre` (the id below), see docs/analytics.md.
 */
export default function RegnVidere({ current }: { current: string }) {
  const valg = REGN_VIDERE[current];
  if (!valg) return null;
  return (
    <section aria-labelledby="regn-videre" className="my-8 print:hidden">
      <h2 id="regn-videre" className="mb-3 text-lg font-semibold text-ink">
        {valg.titel}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-3">
        {valg.links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="group flex h-full items-start gap-3 rounded-lg border border-line bg-surface p-4 transition-colors hover:bg-surface-2"
            >
              <CalcIcon href={link.href} className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink group-hover:underline">{link.title}</span>
                <span className="block text-sm text-ink-3">{link.description}</span>
              </span>
              <ArrowRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink-3 sm:hidden" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
