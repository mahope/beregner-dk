"use client";

import type { KalenderDag, KalenderMaaned } from "@/lib/kalender";

/*
 * The calendar grids. Client components so the page's RSC payload carries the
 * year's data once instead of the markup of every cell in both views. Import
 * only types from `@/lib/kalender`: its values pull all of `dage-til.ts` into
 * the browser bundle. Every date comes from `kalenderAar()` on the server, so
 * nothing here reads the clock or formats with the browser's `Intl`, and the
 * first client render matches the HTML.
 */

const UGEDAGE_KORT = ["Man", "Tir", "Ons", "Tor", "Fre", "Lør", "Søn"] as const;

function dagKlasse(d: KalenderDag): string {
  if (d.helligdag && d.officielHelligdag) return "font-bold text-bad";
  if (d.ugedag === 7) return "text-bad";
  if (d.weekend) return "text-ink-2";
  return "text-ink";
}

function dagTitel(d: KalenderDag): string | undefined {
  const dele = [d.helligdag, d.flagdag && d.flagdag !== d.helligdag ? `flagdag: ${d.flagdag}` : d.flagdag ? "flagdag" : null].filter(Boolean);
  return dele.length > 0 ? dele.join(", ") : undefined;
}

const maanedNavn = (m: KalenderMaaned) => m.navn.charAt(0).toUpperCase() + m.navn.slice(1);

/** One small month for the year overview (and the one-page year print). */
export function MiniMaaned({ maaned, aar }: { maaned: KalenderMaaned; aar: number }) {
  return (
    <table className="kalender-mini w-full table-fixed border-collapse text-center text-[0.9375rem] tabular-nums leading-none">
      <caption className="mb-1.5 text-left text-[0.9375rem] font-semibold text-ink">
        {maanedNavn(maaned)} <span className="sr-only">{aar}</span>
      </caption>
      <thead>
        <tr className="text-ink-3">
          <th scope="col" className="w-8 pb-1 text-[0.8125rem] font-normal">
            <abbr title="Ugenummer" className="no-underline">Uge</abbr>
          </th>
          {UGEDAGE_KORT.map((u) => (
            <th key={u} scope="col" className="pb-1 text-[0.8125rem] font-normal">
              {u.charAt(0)}
              <span className="sr-only">{u.slice(1)}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {maaned.uger.map((uge) => (
          <tr key={`${uge.uge}-${uge.dage.find(Boolean)?.iso}`}>
            <th scope="row" className="border-r border-line py-1 pr-1 text-[0.8125rem] font-normal text-ink-3">
              {uge.uge}
            </th>
            {uge.dage.map((d, i) =>
              d ? (
                <td key={d.iso} className={`relative py-1 ${dagKlasse(d)}`} title={dagTitel(d)}>
                  <time dateTime={d.iso}>{d.dag}</time>
                  {d.helligdag && <span className="sr-only">, {d.helligdag}</span>}
                  {d.flagdag && (
                    <>
                      <span aria-hidden="true" className="kalender-flag absolute bottom-0 left-1/2 size-1 -translate-x-1/2 rounded-full bg-accent" />
                      <span className="sr-only">, flagdag</span>
                    </>
                  )}
                </td>
              ) : (
                <td key={`tom-${i}`} />
              )
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The whole year as twelve small months. */
export function AarsOversigt({ maaneder, aar }: { maaneder: KalenderMaaned[]; aar: number }) {
  return (
    <div className="kalender-aar grid grid-cols-1 gap-x-6 gap-y-6 min-[420px]:grid-cols-2 md:grid-cols-3">
      {maaneder.map((m) => (
        <MiniMaaned key={m.maaned} maaned={m} aar={aar} />
      ))}
    </div>
  );
}

/** One month as a large table, with the month's holidays and flag days listed under it. */
export function MaanedTabel({ maaned, aar }: { maaned: KalenderMaaned; aar: number }) {
  const dage = maaned.uger.flatMap((u) => u.dage).filter((d): d is KalenderDag => d !== null);
  const markerede = dage.filter((d) => d.helligdag || d.flagdag);
  return (
    <div className="kalender-maaned">
      <h3 className="mb-3 text-xl font-semibold text-ink">
        {maanedNavn(maaned)} {aar}
      </h3>
      <table className="w-full table-fixed border-collapse text-center tabular-nums">
        <caption className="sr-only">
          {maanedNavn(maaned)} {aar} med ugenumre
        </caption>
        <thead>
          <tr className="text-[0.8125rem] text-ink-3">
            <th scope="col" className="w-10 border-b border-line pb-2 font-medium">
              Uge
            </th>
            {UGEDAGE_KORT.map((u) => (
              <th key={u} scope="col" className="border-b border-line pb-2 font-medium">
                {u}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {maaned.uger.map((uge) => (
            <tr key={`${uge.uge}-${uge.dage.find(Boolean)?.iso}`} className="border-b border-line">
              <th scope="row" className="border-r border-line text-[0.8125rem] font-normal text-ink-3">
                {uge.uge}
              </th>
              {uge.dage.map((d, i) =>
                d ? (
                  <td
                    key={d.iso}
                    className={`kalender-celle h-14 align-top sm:h-16 ${d.weekend ? "bg-surface-2" : ""} ${dagKlasse(d)}`}
                    title={dagTitel(d)}
                  >
                    <span className="flex h-full flex-col items-center gap-1 pt-2">
                      <time dateTime={d.iso} className="text-lg">
                        {d.dag}
                      </time>
                      {d.flagdag && (
                        <span aria-hidden="true" className="kalender-flag size-1.5 rounded-full bg-accent" />
                      )}
                      {(d.helligdag || d.flagdag) && <span className="sr-only">{dagTitel(d)}</span>}
                    </span>
                  </td>
                ) : (
                  <td key={`tom-${i}`} className={i >= 5 ? "bg-surface-2/50" : ""} />
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {markerede.length > 0 && (
        <ul className="kalender-noter mt-3 space-y-1 text-[0.9375rem] text-ink-2">
          {markerede.map((d) => (
            <li key={d.iso}>
              <time dateTime={d.iso} className="tabular-nums">{`${d.dag}. ${maaned.navn}`}</time>:{" "}
              {d.helligdag && (
                <span className={d.officielHelligdag ? "font-semibold text-bad" : ""}>
                  {d.helligdag}
                  {!d.officielHelligdag && " (ikke officiel helligdag)"}
                </span>
              )}
              {d.helligdag && d.flagdag && d.flagdag !== d.helligdag && ". "}
              {d.flagdag && d.flagdag !== d.helligdag && <span>Flagdag: {d.flagdag}</span>}
              {d.helligdag && d.flagdag === d.helligdag && <span className="text-ink-3"> (også flagdag)</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The key under the grids. */
export function KalenderForklaring() {
  return (
    <ul className="kalender-forklaring flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-3">
      <li>
        <span className="font-bold text-bad">12</span> helligdag
      </li>
      <li>
        <span className="text-bad">12</span> søndag
      </li>
      <li className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="kalender-flag inline-block size-1.5 rounded-full bg-accent" /> flagdag
      </li>
      <li>Tallet til venstre er ugenummeret (ISO 8601)</li>
    </ul>
  );
}
