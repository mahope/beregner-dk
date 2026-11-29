import Link from "next/link";
import { getLocale } from "@/lib/get-locale";
import { getTranslations } from "@/lib/i18n";
import { getRelatedCalculators, getCalculatorsByLocale } from "@/lib/calculator-list";
import type { Calculator } from "@/lib/calculator-list";
import { CalcIcon } from "@/components/ui/icons";
import { omregnSti, parSomLinkerTil } from "@/lib/omregn";

interface RelatedCalculatorsProps {
  current?: string;
  calculators?: Calculator[];
}

export async function RelatedCalculators({
  current,
  calculators,
}: RelatedCalculatorsProps) {
  const locale = await getLocale();
  const t = getTranslations(locale);

  let items: Calculator[];

  if (calculators && calculators.length > 0) {
    items = calculators;
  } else if (current) {
    items = getRelatedCalculators(current, locale);
  } else {
    items = getCalculatorsByLocale(locale).slice(0, 5);
  }

  // The unit pair pages (/omregn) are Danish only and are not in the
  // calculator list; link back to the ones that link to this page.
  const omregnere = current && locale === "da" ? parSomLinkerTil(current) : [];

  if (items.length === 0 && omregnere.length === 0) return null;

  return (
    <section className="mt-12 pt-8 border-t dark:border-gray-700">
      <h2 className="text-xl font-bold mb-4 dark:text-white">{t.ui.relatedCalculators}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((calc) => (
          <Link
            key={calc.href}
            href={calc.href}
            className="p-4 bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 hover:shadow-md dark:hover:bg-gray-700 transition-shadow flex items-center gap-3"
          >
            <CalcIcon href={calc.href} className="h-8 w-8 text-gray-500 dark:text-gray-400 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium dark:text-white">{calc.title}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{calc.description}</p>
            </div>
          </Link>
        ))}
      </div>
      {omregnere.length > 0 && (
        <nav aria-labelledby="omregn-direkte" className="mt-6">
          <h3 id="omregn-direkte" className="mb-2 text-base font-semibold text-ink">
            Omregn direkte
          </h3>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {omregnere.map((p) => (
              <li key={p.slug}>
                <Link href={omregnSti(p.slug)} className="text-accent underline underline-offset-2 hover:text-accent-hover">
                  {p.navn}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </section>
  );
}

export default RelatedCalculators;
