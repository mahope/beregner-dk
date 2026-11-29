import type { ButtonHTMLAttributes, ReactNode } from "react";

/*
 * Shared pieces for the time tools: the big reading, the buttons and the
 * shortcut hint. Semantic tokens only (docs/design-system.md).
 */

export function TidsPanel({ children, label }: { children: ReactNode; label: string }) {
  return (
    <section aria-label={label} className="rounded-lg border border-line bg-surface p-5 shadow-raised sm:p-8">
      {children}
    </section>
  );
}

/**
 * The one loud number on the page. `aria-live` is off on purpose: a screen
 * reader announcing every hundredth would make the page unusable. The
 * buttons and `status` carry what changed.
 */
export function StorVisning({ children, under, testId }: { children: ReactNode; under?: ReactNode; testId?: string }) {
  return (
    <div className="text-center">
      <p
        data-tid-visning=""
        data-testid={testId}
        className="mb-total inline-block font-semibold leading-none tracking-tight text-ink tabular-nums text-[clamp(3rem,15vw,6.5rem)]"
      >
        {children}
      </p>
      {under && <div className="mt-3 text-base text-ink-2">{under}</div>}
    </div>
  );
}

type Variant = "primaer" | "sekundaer" | "stille";

const variantKlasse: Record<Variant, string> = {
  primaer: "bg-accent text-on-accent hover:bg-accent-hover",
  sekundaer: "border border-line-strong bg-surface text-ink hover:bg-surface-2",
  stille: "text-ink-2 hover:bg-surface-2 hover:text-ink",
};

export function TidsKnap({
  variant = "sekundaer",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-12 min-w-28 items-center justify-center gap-2 rounded-md px-5 text-base font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 ${variantKlasse[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function KnapRaekke({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div>;
}

export function Genvejstekst({ dele }: { dele: Array<[string, string]> }) {
  return (
    <p className="mt-5 hidden text-center text-sm text-ink-3 sm:block">
      {dele.map(([tast, hvad], i) => (
        <span key={tast}>
          {i > 0 && ", "}
          <kbd className="rounded-sm border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[0.8125rem] text-ink-2">{tast}</kbd>{" "}
          {hvad}
        </span>
      ))}
    </p>
  );
}

export function Statuslinje({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="mt-4 min-h-6 text-center text-[0.9375rem] text-ink-3">
      {children}
    </p>
  );
}
