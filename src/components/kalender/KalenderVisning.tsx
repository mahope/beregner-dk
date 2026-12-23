"use client";

import { ChevronLeft, ChevronRight, Printer } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Segmented, Select } from "@/components/ui/controls";

type Visning = "aar" | "maaned";

const knap =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-surface-2";

/**
 * Switches between the year overview and one month at a time, and prints
 * either. The grids are passed in as nodes from the server page, so they do
 * not re-render when the view changes; this component only toggles `hidden`.
 * `startMaaned` is chosen on the server, so the first client render matches
 * the HTML exactly.
 */
export function KalenderVisning({
  aar,
  aarsOversigt,
  maaneder,
  maanedsnavne,
  startMaaned,
  forklaring,
}: {
  aar: number;
  aarsOversigt: ReactNode;
  maaneder: ReactNode[];
  maanedsnavne: readonly string[];
  /** 0-11. */
  startMaaned: number;
  forklaring: ReactNode;
}) {
  const [visning, setVisning] = useState<Visning>("aar");
  const [maaned, setMaaned] = useState(startMaaned);

  const print = (v: Visning) => {
    const foer = visning;
    setVisning(v);
    // Put the user's own view back once the print dialog closes.
    window.addEventListener("afterprint", () => setVisning(foer), { once: true });
    // Let React commit the visible view before the print dialog snapshots it.
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  };

  return (
    <section aria-label={`Kalender ${aar}`} data-kalender-print-omraade="" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
      <div className="kalender-styring mb-5 flex flex-col gap-3 print:hidden sm:flex-row sm:items-end sm:justify-between">
        <Segmented
          label="Visning"
          hideLabel
          value={visning}
          onChange={setVisning}
          options={[
            { value: "aar", label: "Hele året" },
            { value: "maaned", label: "Måned" },
          ]}
          className="sm:min-w-64"
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={knap} onClick={() => print("aar")}>
            <Printer aria-hidden="true" className="size-4" /> Print året
          </button>
          <button type="button" className={knap} onClick={() => print("maaned")}>
            <Printer aria-hidden="true" className="size-4" /> Print måned
          </button>
        </div>
      </div>

      <h2 className="kalender-print-titel hidden text-2xl font-bold text-ink print:block">Kalender {aar}</h2>

      <div hidden={visning !== "aar"} data-kalender-visning="aar">
        {aarsOversigt}
      </div>

      <div hidden={visning !== "maaned"} data-kalender-visning="maaned">
        <div className="mb-4 flex items-end gap-2 print:hidden">
          <button
            type="button"
            className={`${knap} px-3`}
            onClick={() => setMaaned((m) => Math.max(0, m - 1))}
            disabled={maaned === 0}
            aria-label="Forrige måned"
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <Select
            label="Måned"
            value={String(maaned)}
            onChange={(v) => setMaaned(Number(v))}
            options={maanedsnavne.map((navn, i) => ({ value: String(i), label: `${navn.charAt(0).toUpperCase()}${navn.slice(1)} ${aar}` }))}
            className="min-w-0 flex-1"
          />
          <button
            type="button"
            className={`${knap} px-3`}
            onClick={() => setMaaned((m) => Math.min(maaneder.length - 1, m + 1))}
            disabled={maaned === maaneder.length - 1}
            aria-label="Næste måned"
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
        {maaneder.map((node, i) => (
          <div key={i} hidden={i !== maaned}>
            {node}
          </div>
        ))}
      </div>

      <div className="mt-5">{forklaring}</div>
    </section>
  );
}
