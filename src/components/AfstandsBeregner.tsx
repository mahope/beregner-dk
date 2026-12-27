"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ResultCard } from "@/components/ui/ResultCard";
import dynamic from "next/dynamic";
import { RuteAfstand } from "@/components/RuteAfstand";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { aarstal } from "@/lib/dato-eksempler";
import { formatNumber } from "@/lib/format";

// Only shown once a route is found, so they load then instead of with the page.
const CopyResultButton = dynamic(() => import("@/components/ui/CopyResultButton").then((m) => m.CopyResultButton), { ssr: false });
const ShareCalculation = dynamic(() => import("@/components/ShareCalculation").then((m) => m.ShareCalculation), { ssr: false });

/**
 * Arbejdsdage i det viste år, talt af `aarstal` — det er mandag til fredag minus
 * helligdagene, så tallet ikke er en antagelse i teksten.
 */
const ARBEJDSDAGE = aarstal(AKTIVT_AAR, "da").arbejdsdage;

/** Same rounding as RuteAfstand, and done before doubling, so tur/retur is twice the distance shown. */
function afrundet(kmEnVej: number): number {
  return kmEnVej < 10 ? Math.round(kmEnVej * 10) / 10 : Math.round(kmEnVej);
}

function km(tal: number): string {
  return formatNumber(tal, "da", { maximumFractionDigits: tal < 20 ? 1 : 0 });
}

/**
 * Average speeds for the driving time: city streets first, main roads after that.
 * The speed changes for the rest of the trip only, so a longer route never gets a shorter time.
 */
const BY_KM = 20;
const BY_FART = 50;
const LANDEVEJ_FART = 80;

function koeretidLabel(kmEnVej: number): string {
  return kmEnVej <= BY_KM
    ? `Køretid ved ${BY_FART} km/t i snit, én vej`
    : `Køretid ved ${BY_FART} km/t de første ${BY_KM} km og ${LANDEVEJ_FART} km/t derefter, én vej`;
}

function koeretid(kmEnVej: number): string {
  const timerIAlt = Math.min(kmEnVej, BY_KM) / BY_FART + Math.max(0, kmEnVej - BY_KM) / LANDEVEJ_FART;
  const minutter = Math.max(1, Math.round(timerIAlt * 60));
  const timer = Math.floor(minutter / 60);
  return timer > 0 ? `${timer} t ${minutter % 60} min` : `${minutter} min`;
}

/** The page itself, without inputs (no URL state, and no addresses in links). */
function pageLink() {
  return { fullUrl: typeof window === "undefined" ? "" : `${window.location.origin}${window.location.pathname}` };
}

export default function AfstandsBeregner() {
  const [rute, setRute] = useState<{ km: number; faerge: boolean | null } | null>(null);
  const kmEnVej = rute ? afrundet(rute.km) : null;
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
        explanation="Bilrutens længde ad vej mellem de to adresser, ikke luftlinjen."
        breakdown={
          kmEnVej === null
            ? undefined
            : [
                { label: "Tur/retur", value: `${km(kmEnVej * 2)} km` },
                // The crossing and the wait are not driving, so a ferry route gets no driving time.
                // The backup route service does not say (null), so only a clear no counts.
                ...(rute?.faerge === false
                  ? [{ label: koeretidLabel(kmEnVej), value: koeretid(kmEnVej) }]
                  : []),
                {
                  label: `Tur/retur hver arbejdsdag i ${AKTIVT_AAR} (${ARBEJDSDAGE} dage)`,
                  value: `${km(kmEnVej * 2 * ARBEJDSDAGE)} km om året`,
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
