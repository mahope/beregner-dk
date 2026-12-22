"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ResultCard } from "@/components/ui/ResultCard";
import dynamic from "next/dynamic";
import { RuteAfstand } from "@/components/RuteAfstand";
import { aarstal } from "@/lib/dato-eksempler";
import { formatNumber } from "@/lib/format";

// Only shown once a route is found, so they load then instead of with the page.
const CopyResultButton = dynamic(() => import("@/components/ui/CopyResultButton").then((m) => m.CopyResultButton), { ssr: false });
const ShareCalculation = dynamic(() => import("@/components/ShareCalculation").then((m) => m.ShareCalculation), { ssr: false });

/**
 * Arbejdsdage i 2026, talt af `aarstal` — det er mandag til fredag minus
 * helligdagene, så tallet ikke er en antagelse i teksten.
 */
const ARBEJDSDAGE_2026 = aarstal(2026, "da").arbejdsdage;

/** Samme afrunding som RuteAfstand bruger, så de to steder ikke viser 12 og 12,4. */
function km(tal: number): string {
  return formatNumber(tal, "da", { maximumFractionDigits: tal < 10 ? 1 : 0 });
}

/** Average speed for the driving time: mostly city streets on short trips, main roads on longer ones. */
function snitfart(kmEnVej: number): number {
  return kmEnVej < 20 ? 50 : 80;
}

function koeretid(kmEnVej: number): string {
  const minutter = Math.max(1, Math.round((kmEnVej / snitfart(kmEnVej)) * 60));
  const timer = Math.floor(minutter / 60);
  return timer > 0 ? `${timer} t ${minutter % 60} min` : `${minutter} min`;
}

/** The page itself, without inputs (no URL state, and no addresses in links). */
function pageLink() {
  return { fullUrl: typeof window === "undefined" ? "" : `${window.location.origin}${window.location.pathname}` };
}

export default function AfstandsBeregner() {
  const [rute, setRute] = useState<{ km: number; faerge: boolean | null } | null>(null);
  const kmEnVej = rute?.km ?? null;
  // Stable, and also run when an address changes, so the card never keeps the old route's km.
  const ryd = useCallback(() => setRute(null), []);
  const resultatTekst =
    kmEnVej === null ? "" : `Kørselsafstand: ${km(kmEnVej)} km én vej, ${km(kmEnVej * 2)} km tur/retur`;

  return (
    <div className="space-y-6">
      <RuteAfstand
        visning="kort"
        onAfstand={(km, { faerge }) => setRute({ km, faerge })}
        onRyddet={ryd}
        fraLabel="Fra-adresse"
        tilLabel="Til-adresse"
      />
      <ResultCard
        label="Kørselsafstand, én vej"
        value={kmEnVej === null ? null : km(kmEnVej)}
        unit="km"
        emptyText="Vælg begge adresser, så står afstanden her."
        explanation="Den korteste bilrute ad vej mellem de to adresser, ikke luftlinjen."
        breakdown={
          kmEnVej === null
            ? undefined
            : [
                { label: "Tur/retur", value: `${km(kmEnVej * 2)} km` },
                // The crossing and the wait are not driving, so a ferry route gets no driving time.
                ...(rute?.faerge
                  ? []
                  : [{ label: `Køretid ved ${snitfart(kmEnVej)} km/t i snit, én vej`, value: koeretid(kmEnVej) }]),
                {
                  label: `Tur/retur hver arbejdsdag i 2026 (${ARBEJDSDAGE_2026} dage)`,
                  value: `${km(kmEnVej * 2 * ARBEJDSDAGE_2026)} km om året`,
                },
              ]
        }
        actions={
          kmEnVej === null ? undefined : (
            <>
            <CopyResultButton text={resultatTekst} />
            <ShareCalculation getShareableLink={pageLink} calculatorName="Afstand mellem adresser" resultSummary={resultatTekst} />
            <Link
              href="/befordringsfradrag"
              className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 font-medium text-on-accent hover:bg-accent-hover"
            >
              Læg afstanden ind i dit kørselsfradrag
            </Link>
            </>
          )
        }
      />
    </div>
  );
}
