"use client";

import type { ReactNode } from "react";
import { useValgtAar } from "./use-valgt-aar";

export interface AarPanelProps {
  /** Rendered copy per year, default year included. */
  paneler: readonly { aar: number; indhold: ReactNode }[];
  standardAar: number;
}

/** Client half of `AarIndhold`: shows the panel for the chosen year. */
export function AarPanel({ paneler, standardAar }: AarPanelProps) {
  const valgt = useValgtAar(standardAar);
  const panel =
    paneler.find((p) => p.aar === valgt) ?? paneler.find((p) => p.aar === standardAar) ?? paneler[0];
  return panel?.indhold ?? null;
}
