"use client";

import { createContext, useContext } from "react";

/**
 * The moment the server rendered the page, and the calendar day it was in
 * the site's own time zone.
 *
 * Pages are prerendered and cached (ISR), so the HTML can be an hour old, and
 * after midnight from yesterday. A client component that reads `new Date()`
 * in its first render would then render a different day than the HTML holds,
 * and React throws a hydration error (#418). Components start from these
 * values instead, which are identical on the server and in the hydrating
 * browser, and switch to the reader's own clock after mount.
 */
export interface RenderTid {
  /** ISO timestamp of the server render. */
  nu: string;
  /** "YYYY-MM-DD" of the server render in the site's time zone. */
  iDag: string;
}

const RenderTidContext = createContext<RenderTid | null>(null);

export function RenderTidProvider({
  value,
  children,
}: {
  value: RenderTid;
  children: React.ReactNode;
}) {
  return (
    <RenderTidContext.Provider value={value}>
      {children}
    </RenderTidContext.Provider>
  );
}

/**
 * The server render's time. Outside the provider (unit tests, embeds without
 * the root layout) it falls back to the current clock, as before.
 */
export function useRenderTid(): RenderTid {
  const value = useContext(RenderTidContext);
  if (value) return value;
  const nu = new Date();
  const aar = nu.getFullYear();
  const maaned = String(nu.getMonth() + 1).padStart(2, "0");
  const dag = String(nu.getDate()).padStart(2, "0");
  return { nu: nu.toISOString(), iDag: `${aar}-${maaned}-${dag}` };
}
