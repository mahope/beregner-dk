"use client";

import { useState } from "react";
import { ArrowDownUp } from "lucide-react";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { CopyResultButton } from "@/components/ui/CopyResultButton";
import { ENHEDER, enhedNavn, formatInput, formatVaerdi, omregn, type EnhedId } from "@/lib/omregn";

export interface OmregnParBeregnerProps {
  fra: EnhedId;
  til: EnhedId;
  standard: number;
}

/**
 * One value, one result, and a button that swaps the direction in place.
 * The swapped direction keeps the number the reader is looking at: after
 * "55 tommer = 139,7 cm", swapping shows "139,7 cm = 55 tommer".
 */
export default function OmregnParBeregner({ fra, til, standard }: OmregnParBeregnerProps) {
  const [retning, setRetning] = useState<{ fra: EnhedId; til: EnhedId }>({ fra, til });
  const [vaerdi, setVaerdi] = useState<number | null>(standard);
  const [synk, setSynk] = useState(0);
  const a = ENHEDER[retning.fra];
  const b = ENHEDER[retning.til];
  const temperatur = a.dimension === "temperatur";
  const resultat = vaerdi === null ? null : omregn(vaerdi, retning.fra, retning.til);
  const resultatTekst = resultat === null ? null : formatVaerdi(resultat, retning.til);

  const byt = () => {
    if (resultat !== null) setVaerdi(Number(resultat.toPrecision(10)));
    setRetning((r) => ({ fra: r.til, til: r.fra }));
    setSynk((n) => n + 1);
  };

  const fraNavn = vaerdi === null ? a.flertal : enhedNavn(a, vaerdi);
  const tilNavn = resultat === null ? b.flertal : enhedNavn(b, resultat);
  const linje = vaerdi !== null && resultatTekst !== null ? `${formatInput(vaerdi)} ${fraNavn} = ${resultatTekst} ${tilNavn}` : "";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <NumberInput
          className="min-w-0 flex-1 basis-56"
          label={`Antal ${a.flertal}`}
          unit={a.symbol}
          value={vaerdi}
          onValueChange={setVaerdi}
          allowNegative={temperatur}
          valueSyncKey={synk}
          maximumFractionDigits={6}
        />
        <button
          type="button"
          onClick={byt}
          className="inline-flex min-h-12 items-center gap-2 rounded-md border border-line-strong bg-surface px-4 text-base font-medium text-ink transition-colors hover:bg-surface-2"
        >
          <ArrowDownUp aria-hidden="true" size={18} />
          Byt om
          <span className="sr-only">
            {" "}
            til {b.flertal} til {a.flertal}
          </span>
        </button>
      </div>
      <ResultCard
        label={`${a.flertal[0].toUpperCase()}${a.flertal.slice(1)} omregnet til ${b.flertal}`}
        value={resultatTekst}
        unit={b.symbol}
        explanation={linje}
        emptyText={`Skriv et antal ${a.flertal}, så står svaret i ${b.flertal} her.`}
        summary={linje}
        actions={linje ? <CopyResultButton text={linje} /> : undefined}
      />
    </div>
  );
}
