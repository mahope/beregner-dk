"use client";

import { useState } from "react";
import { Flag, Pause, Play, RotateCcw } from "lucide-react";
import {
  STOPUR_START,
  formatStopur,
  omgange,
  stopurForloebet,
  stopurKoerer,
  stopurOmgang,
  stopurSkift,
  type StopurTilstand,
} from "@/lib/tidsvaerktoej";
import { useGenveje, useNu, useWakeLock } from "./hooks";
import { Genvejstekst, KnapRaekke, Statuslinje, StorVisning, TidsKnap, TidsPanel } from "./ui";

export default function StopurVaerktoej() {
  const [s, setS] = useState<StopurTilstand>(STOPUR_START);
  const koerer = stopurKoerer(s);
  const nu = useNu(koerer);
  useWakeLock(koerer);

  // Before the first effect `nu` is 0; a stopped watch never reads it, and a
  // running one has always been started after mount, so the server and the
  // first client render agree.
  const forloebet = koerer ? stopurForloebet(s, Math.max(nu, s.startetVed ?? 0)) : s.akkumuleret;

  const skift = () => setS((x) => stopurSkift(x, Date.now()));
  const omgang = () => setS((x) => stopurOmgang(x, Date.now()));
  const nulstil = () => setS((x) => (stopurKoerer(x) ? x : STOPUR_START));

  useGenveje({ skift, omgang, nulstil });

  const liste = omgange(s.mellemtider);
  const igangvaerende = s.mellemtider.length > 0 ? forloebet - s.mellemtider[s.mellemtider.length - 1] : null;
  const harTid = forloebet > 0;

  return (
    <div data-calculator="">
      <TidsPanel label="Stopur">
        <StorVisning testId="stopur-visning">{formatStopur(forloebet)}</StorVisning>
        <KnapRaekke>
          <TidsKnap variant="primaer" onClick={skift} aria-keyshortcuts="Space">
            {koerer ? <Pause aria-hidden="true" size={20} /> : <Play aria-hidden="true" size={20} />}
            {koerer ? "Stop" : harTid ? "Fortsæt" : "Start"}
          </TidsKnap>
          {koerer ? (
            <TidsKnap onClick={omgang} aria-keyshortcuts="O">
              <Flag aria-hidden="true" size={18} />
              Omgang
            </TidsKnap>
          ) : (
            <TidsKnap onClick={nulstil} disabled={!harTid} aria-keyshortcuts="N">
              <RotateCcw aria-hidden="true" size={18} />
              Nulstil
            </TidsKnap>
          )}
        </KnapRaekke>
        <Statuslinje>{koerer ? "Stopuret kører." : harTid ? `Stoppet ved ${formatStopur(forloebet)}.` : ""}</Statuslinje>
        <Genvejstekst dele={[["Mellemrum", "start og stop"], ["O", "omgang"], ["N", "nulstil"]]} />
      </TidsPanel>

      {liste.length > 0 && (
        <section aria-labelledby="omgange" className="mt-6 rounded-lg border border-line bg-surface">
          <h2 id="omgange" className="border-b border-line px-4 py-3 text-base font-semibold text-ink">
            Omgange
          </h2>
          <table className="w-full text-[0.9375rem] tabular-nums">
            <thead className="bg-surface-2 text-left text-sm text-ink-3">
              <tr>
                <th scope="col" className="px-4 py-2 font-medium">Omgang</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Omgangstid</th>
                <th scope="col" className="px-4 py-2 text-right font-medium">Samlet</th>
              </tr>
            </thead>
            <tbody>
              {koerer && igangvaerende !== null && (
                <tr className="border-t border-line text-ink-3">
                  <th scope="row" className="px-4 py-2 text-left font-normal">{liste.length + 1}</th>
                  <td className="px-4 py-2 text-right">{formatStopur(igangvaerende)}</td>
                  <td className="px-4 py-2 text-right">{formatStopur(forloebet)}</td>
                </tr>
              )}
              {liste.map((o) => (
                <tr key={o.nr} className="border-t border-line text-ink-2">
                  <th scope="row" className="px-4 py-2 text-left font-normal">
                    {o.nr}
                    {o.hurtigst && <span className="ml-2 rounded-sm bg-good-soft px-1.5 py-0.5 text-xs font-medium text-good">Hurtigst</span>}
                    {o.langsomst && <span className="ml-2 rounded-sm bg-warn-soft px-1.5 py-0.5 text-xs font-medium text-warn">Langsomst</span>}
                  </th>
                  <td className="px-4 py-2 text-right text-ink">{formatStopur(o.tid)}</td>
                  <td className="px-4 py-2 text-right">{formatStopur(o.mellemtid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
