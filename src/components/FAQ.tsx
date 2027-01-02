"use client";

import { useState } from "react";
import { renderInlineMarkdown } from "@/components/inline-markdown";
import { useLocale } from "@/components/LocaleProvider";
import { faqKey } from "@/lib/faq-key";
import { t } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items: FAQItem[];
  title?: string;
}

export function FAQ({ items, title }: FAQProps) {
  const { locale } = useLocale();
  const faqTitle = title || t(locale as Locale, "ui.faq");
  const [openKey, setOpenKey] = useState<string | null>(null);

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold mb-6 dark:text-white">{faqTitle}</h2>
      <div className="space-y-3">
        {items.map((item, index) => {
          const key = faqKey(items, index);
          return (
          <div
            key={key}
            className="border dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800"
          >
            <button type="button"
              onClick={() => setOpenKey(openKey === key ? null : key)}
              className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors dark:text-white"
              aria-expanded={openKey === key}
            >
              <span className="font-medium pr-4">{item.question}</span>
              <span
                className={`text-2xl text-gray-400 transition-transform ${
                  openKey === key ? "rotate-45" : ""
                }`}
              >
                +
              </span>
            </button>
            {openKey === key && (
              <div className="px-6 pb-4 text-gray-600 dark:text-gray-300">
                <p>{renderInlineMarkdown(item.answer)}</p>
              </div>
            )}
          </div>
          );
        })}
      </div>
    </section>
  );
}

// Export for use in data files
export type { FAQItem };
export default FAQ;
