import type { ReactNode } from "react";
import { AarPanel } from "@/components/AarPanel";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { valgbareAar } from "@/lib/satser";

export interface AarIndholdProps {
  /** Renders the copy for one rate year. Called once per year in the selector. */
  children: (aar: number) => ReactNode;
  standardAar?: number;
  valg?: readonly number[];
}

/**
 * Page copy that follows the year selector. Every text, table and example that
 * quotes a rate goes through here, so a reader who picks 2026 never sees 2027
 * amounts in the copy.
 *
 * The years share their element tree (no key per year), so sections the reader
 * has opened stay open when the year changes.
 *
 * Only the default year is in the HTML. The other years travel as component
 * data, so search engines see one set of amounts per address.
 */
export function AarIndhold({ children, standardAar = AKTIVT_AAR, valg = valgbareAar() }: AarIndholdProps) {
  const aarene = valg.includes(standardAar) ? valg : [standardAar, ...valg];
  return (
    <AarPanel
      standardAar={standardAar}
      paneler={aarene.map((aar) => ({ aar, indhold: children(aar) }))}
    />
  );
}
