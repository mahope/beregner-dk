import Link from "next/link";
import { stiMedAar } from "@/lib/aar-fra-url";

interface NaesteSkridtProps {
  /** The calculator the reader is being sent to. */
  href: string;
  /** The action, in imperative Danish: "Beregn din barselsdagpenge". */
  handling: string;
  /** What the calculator does, in one sentence the article has not already said. */
  beskrivelse: string;
  /**
   * The other tool the article is actually about, when there is a second one.
   * Quiet by design: the primary button stays the only button, because two
   * buttons of equal weight is how a reader ends up picking neither.
   */
  sekundaer?: { href: string; handling: string };
  /**
   * Rate year to preselect in the calculator's year selector (`?aar=2027`).
   * Kept apart from `href`, so the article source still names the plain
   * calculator path that `naeste-skridt.test.ts` and `blog-kobling.test.ts`
   * read.
   */
  aar?: number;
}

/**
 * The last thing a reader sees on an article.
 *
 * Every article already links to its calculators mid-text, but the page ended
 * with "Relaterede artikler", so the final click offered was another article.
 * Plausible showed 85 % bounce on /blog/barsel-2026-regler-og-satser (184
 * visitors): people read the answer and left without ever opening the tool the
 * article was written around.
 *
 * One primary action, on the design-system tokens (`docs/design-system.md`):
 * `accent` with `on-accent` text keeps AA contrast in both themes, and the
 * tokens swap under `.dark` by themselves, so there are no `dark:` pairs.
 */
export function NaesteSkridt({ href, handling, beskrivelse, sekundaer, aar }: NaesteSkridtProps) {
  return (
    <section className="mt-10 rounded-lg border border-line bg-surface p-5 not-prose">
      <h2 className="text-lg font-bold text-ink">Regn det ud</h2>
      <p className="mt-1 mb-4 text-ink-2">{beskrivelse}</p>
      <Link
        href={aar ? stiMedAar(href, aar) : href}
        className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 py-2.5 text-sm font-medium text-on-accent transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {handling}
      </Link>
      {sekundaer ? (
        <p className="mt-4 text-sm text-ink-2">
          <Link
            href={sekundaer.href}
            className="inline-block py-1 font-medium underline underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {sekundaer.handling}
          </Link>
        </p>
      ) : null}
    </section>
  );
}
