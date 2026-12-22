import Link from "next/link";
import {
  beloebTabel,
  findValuta,
  formatBeloeb,
  formatKortDato,
  formatKurs,
  formatKursDato,
  historikStatistik,
  kursMellem,
  MEST_BRUGTE,
  parSti,
  sparklinePunkter,
  type KursData,
  type KursPunkt,
} from "@/lib/valuta";

/* Server-rendered tables for the currency pages. No client JavaScript. */

const th = "border border-line p-3 text-left font-semibold";
const td = "border border-line p-3 tabular-nums";

function ScrollTabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1)
    <div className="mb-scroll-x not-prose mt-4" role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}

/** Today's rate for the most used currencies, with links to the pair pages. */
export function DagensKurser({ kursData }: { kursData: KursData }) {
  const koder = MEST_BRUGTE.filter((k) => k !== "DKK" && kursData.kurser[k]);
  return (
    <ScrollTabel label="Dagens valutakurser">
      <table className="w-full min-w-[26rem] border-collapse text-[0.9375rem]">
        <caption className="sr-only">Valutakurser {formatKursDato(kursData.dato)}</caption>
        <thead>
          <tr className="bg-surface-2">
            <th className={th}>Valuta</th>
            <th className={th}>1 enhed i DKK</th>
            <th className={th}>100 DKK i valutaen</th>
          </tr>
        </thead>
        <tbody>
          {koder.map((kode) => {
            const iDkk = kursMellem(kode, "DKK", kursData.kurser) as number;
            const link = parSti(kode, "DKK") ?? parSti("DKK", kode);
            const navn = findValuta(kode)?.navn ?? kode;
            return (
              <tr key={kode}>
                <td className="border border-line p-3">
                  {link ? (
                    <Link href={link} className="font-medium text-accent underline underline-offset-2">
                      {kode} {navn}
                    </Link>
                  ) : (
                    <>
                      {kode} {navn}
                    </>
                  )}
                </td>
                <td className={td}>{formatKurs(iDkk)} kr.</td>
                <td className={td}>
                  {formatBeloeb(100 / iDkk)} {kode}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollTabel>
  );
}

/** Typical amounts for a pair. */
export function BeloebTabel({ fra, til, kursData }: { fra: string; til: string; kursData: KursData }) {
  const rows = beloebTabel(fra, til, kursData.kurser);
  if (rows.length === 0) return null;
  return (
    <ScrollTabel label={`${fra} til ${til}, typiske beløb`}>
      <table className="w-full min-w-[18rem] border-collapse text-[0.9375rem]">
        <caption className="sr-only">
          {fra} til {til} ved kursen {formatKursDato(kursData.dato)}
        </caption>
        <thead>
          <tr className="bg-surface-2">
            <th className={th}>{fra}</th>
            <th className={th}>{til}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.fra}>
              <td className={td}>
                {r.fra.toLocaleString("da-DK")} {fra}
              </td>
              <td className={td}>
                {formatBeloeb(r.til)} {til}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollTabel>
  );
}

const W = 320;
const H = 80;

/**
 * The last 30 days: lowest, highest, change, a small line chart and every
 * day in a table (the table is the accessible version of the chart).
 */
export function KursHistorik({ fra, til, punkter }: { fra: string; til: string; punkter: KursPunkt[] }) {
  const s = historikStatistik(punkter);
  if (!s) return null;
  const pts = sparklinePunkter(punkter, W, H);
  const pct = s.aendringPct.toLocaleString("da-DK", { maximumFractionDigits: 2, minimumFractionDigits: 2, signDisplay: "exceptZero" });
  const retning = s.aendringPct > 0 ? "steget" : s.aendringPct < 0 ? "faldet" : "uændret";
  return (
    <>
      <p>
        Fra {formatKursDato(s.foerste.dato)} til {formatKursDato(s.sidste.dato)} er kursen {retning}{" "}
        {s.aendringPct !== 0 && <>{pct} %, </>}
        fra {formatKurs(s.foerste.kurs)} til {formatKurs(s.sidste.kurs)} {til} pr. {fra}. Laveste kurs var{" "}
        {formatKurs(s.laveste.kurs)} ({formatKortDato(s.laveste.dato)}), højeste {formatKurs(s.hoejeste.kurs)} (
        {formatKortDato(s.hoejeste.dato)}).
      </p>
      <figure className="not-prose mt-4 rounded-md border border-line bg-surface p-4">
        <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="h-24 w-full text-accent" role="img" aria-label={`Kursen på ${fra} i ${til} de seneste 30 dage`} preserveAspectRatio="none">
          <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        <figcaption className="mt-2 flex justify-between text-sm text-ink-3 tabular-nums">
          <span>{formatKortDato(s.foerste.dato)}</span>
          <span>{formatKortDato(s.sidste.dato)}</span>
        </figcaption>
      </figure>
      <ScrollTabel label={`Kurshistorik ${fra} til ${til}`}>
        <table className="w-full min-w-[18rem] border-collapse text-[0.9375rem]">
          <caption className="sr-only">
            1 {fra} i {til} pr. dag
          </caption>
          <thead>
            <tr className="bg-surface-2">
              <th className={th}>Dato</th>
              <th className={th}>
                1 {fra} i {til}
              </th>
            </tr>
          </thead>
          <tbody>
            {[...punkter].reverse().map((p) => (
              <tr key={p.dato}>
                <td className={td}>
                  <time dateTime={p.dato}>{formatKursDato(p.dato)}</time>
                </td>
                <td className={td}>{formatKurs(p.kurs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollTabel>
    </>
  );
}
