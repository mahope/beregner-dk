"use client";

import { useSyncExternalStore } from "react";
import { getServerValgtAar, getValgtAar, subscribeValgtAar } from "@/lib/valgt-aar";

/** The chosen rate year, or `standardAar` on the server and until a choice is made. */
export function useValgtAar(standardAar: number): number {
  return useSyncExternalStore(subscribeValgtAar, getValgtAar, getServerValgtAar) ?? standardAar;
}
