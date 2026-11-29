import type { ReactNode } from "react";
import { ContentSection } from "@/components/shell/CalculatorShell";

export interface Spoergested {
  /** Who to ask, e.g. "Din fagforening eller a-kasse". */
  hvem: string;
  /** When they are the right place to ask. */
  hvornaar: ReactNode;
}

/**
 * "Hvornår skal du spørge …": a short list of where to get a binding answer,
 * so the calculator never pretends to be one.
 */
export function HvemSpoerger({ steder, titel }: { steder: Spoergested[]; titel?: string }) {
  return (
    <ContentSection title={titel ?? "Hvornår skal du spørge din fagforening, kommune eller Udbetaling Danmark?"}>
      <p>Beregneren giver et vejledende tal. Et bindende svar får du her:</p>
      <ul>
        {steder.map((s) => (
          <li key={s.hvem}>
            <strong>{s.hvem}:</strong> {s.hvornaar}
          </li>
        ))}
      </ul>
    </ContentSection>
  );
}
