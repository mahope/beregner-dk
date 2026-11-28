import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { ResultAd } from "@/components/ads/AdBanner";
import { CalcIcon } from "@/components/ui/icons";
import { renderInlineMarkdown } from "@/components/inline-markdown";
import { ADSENSE_PAGES, getAdSenseResultSlot } from "@/lib/ads";
import { CalculatorArea } from "./CalculatorArea";

/*
 * CalculatorShell: the page frame every calculator moves into.
 *
 *   breadcrumbs
 *   H1 + at most two lines of intro        <- first screen on 390x844
 *   calculator (inputs, then ResultCard)   <- sticky result bar on phones
 *   "Næste beregning": 3 links
 *   reserved ad slot (only when AdSense is on)
 *   long content in <details> (still in the HTML)
 *   "Kilder og senest kontrolleret"
 *
 * See docs/design-system.md for the migration guide.
 */

export interface NextCalculation {
  href: string;
  title: string;
  /** One short line: why this is the natural next step. */
  description: string;
}

export interface SourceLink {
  label: string;
  url: string;
}

export interface CalculatorShellProps {
  breadcrumbs?: ReactNode;
  title: ReactNode;
  /** At most two lines on a phone. Everything longer goes in `content`. */
  intro?: ReactNode;
  children: ReactNode;
  next?: NextCalculation[];
  /** Page path for the ad slot; the slot only renders when AdSense is on. */
  adPage?: string;
  /** Long content: ContentSection elements, FAQ, related links. */
  content?: ReactNode;
  sources?: { verifiedAt?: string; items: SourceLink[]; note?: ReactNode };
  /** Desktop-only right rail (popular calculators). */
  rail?: ReactNode;
  stickyLabel?: string;
}

export function CalculatorShell({
  breadcrumbs,
  title,
  intro,
  children,
  next,
  adPage,
  content,
  sources,
  rail,
  stickyLabel,
}: CalculatorShellProps) {
  const main = (
    <article className="min-w-0">
      {breadcrumbs}
      <header className="mb-5 sm:mb-6">
        <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-ink sm:text-4xl">{title}</h1>
        {intro && <p className="mt-2 text-base text-ink-2 sm:text-lg">{intro}</p>}
      </header>

      <CalculatorArea stickyLabel={stickyLabel}>{children}</CalculatorArea>

      {next && next.length > 0 && <NextCalculations items={next} />}
      {adPage && <AdSlot page={adPage} />}

      {content && <div className="mt-10 border-t border-line">{content}</div>}

      {sources && sources.items.length > 0 && <SourcesNote {...sources} />}
    </article>
  );

  if (!rail) return <div className="mx-auto max-w-3xl">{main}</div>;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="max-w-3xl">{main}</div>
      {rail}
    </div>
  );
}

export function NextCalculations({ items }: { items: NextCalculation[] }) {
  return (
    <nav aria-labelledby="naeste-beregning" className="mt-8 print:hidden">
      <h2 id="naeste-beregning" className="mb-3 text-lg font-semibold text-ink">
        Næste beregning
      </h2>
      <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
        {items.slice(0, 3).map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              data-next-calculation=""
              className="group flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-2"
            >
              <CalcIcon href={item.href} className="size-5 shrink-0 text-accent" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink group-hover:underline">{item.title}</span>
                <span className="block text-sm text-ink-3">{item.description}</span>
              </span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Reserved space under the result and actions. Renders only when
 * NEXT_PUBLIC_ADSENSE_ENABLED=1 for a page in ADSENSE_PAGES, and always at a
 * fixed height, so loading (or not loading) an ad can never shift the layout.
 */
export function AdSlot({ page }: { page: string }) {
  // Same check as the ad itself, so the space is never reserved for an ad
  // that ResultAd would refuse to render.
  if (!getAdSenseResultSlot() || !ADSENSE_PAGES.has(page)) return null;
  return (
    <div data-ad-slot-reserved="" className="mt-8 h-[22rem] overflow-hidden print:hidden">
      <ResultAd page={page} />
    </div>
  );
}

/** Long content folded into <details>. The summary holds a real <h2>. */
export function ContentSection({
  title,
  children,
  defaultOpen = false,
  id,
}: {
  title: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  id?: string;
}) {
  return (
    <details id={id} open={defaultOpen} className="mb-details border-b border-line">
      <summary className="flex min-h-14 items-center justify-between gap-4 py-3">
        <h2 className="min-w-0 text-lg font-semibold text-ink sm:text-xl">{title}</h2>
        <ChevronDown aria-hidden="true" className="mb-chevron size-5 shrink-0 text-ink-3" />
      </summary>
      <div className="prose max-w-none pb-6">{children}</div>
    </details>
  );
}

/**
 * FAQ for the shell: every answer is in the HTML (the old FAQ component only
 * rendered an answer after a click), each question its own <details>.
 */
export function FaqSection({ items, title = "Ofte stillede spørgsmål" }: { items: Array<{ question: string; answer: string }>; title?: string }) {
  if (items.length === 0) return null;
  return (
    <ContentSection title={title} id="faq">
      <div className="not-prose divide-y divide-line rounded-md border border-line bg-surface">
        {items.map((item) => (
          <details key={item.question} className="mb-details group">
            <summary className="flex min-h-12 items-center justify-between gap-4 px-4 py-3 font-medium text-ink">
              <h3 className="min-w-0 text-base font-medium">{item.question}</h3>
              <ChevronDown aria-hidden="true" className="mb-chevron size-5 shrink-0 text-ink-3" />
            </summary>
            <p className="px-4 pb-4 text-ink-2">{renderInlineMarkdown(item.answer)}</p>
          </details>
        ))}
      </div>
    </ContentSection>
  );
}

const dateFormatter =new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Copenhagen" });

export function formatVerifiedAt(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? iso : dateFormatter.format(d);
}

export function SourcesNote({ verifiedAt, items, note }: { verifiedAt?: string; items: SourceLink[]; note?: ReactNode }) {
  return (
    <section aria-labelledby="kilder" className="mt-10 rounded-lg bg-surface-2 p-5 text-[0.9375rem] text-ink-2">
      <h2 id="kilder" className="text-base font-semibold text-ink">
        Kilder og senest kontrolleret
      </h2>
      {verifiedAt && (
        <p className="mt-1">
          Satserne er senest kontrolleret <time dateTime={verifiedAt}>{formatVerifiedAt(verifiedAt)}</time>.
        </p>
      )}
      {note && <div className="mt-1">{note}</div>}
      <ul className="mt-3 space-y-1.5">
        {items.map((s) => (
          <li key={s.url}>
            <a href={s.url} rel="noopener" className="text-accent underline underline-offset-2 hover:text-accent-hover">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
