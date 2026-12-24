"use client";

import { useMemo, useState } from "react";
import { DatoFelt } from "@/components/job/DatoFelt";
import { AarVaelger, CopyResultButton, ResetButton } from "@/components/ui";
import { NumberInput } from "@/components/ui/NumberInput";
import { ResultCard } from "@/components/ui/ResultCard";
import { formatDato } from "@/lib/barsel/dato";
import { satserFor } from "@/lib/satser";
import { beregnTidligPension } from "@/lib/tidlig-pension";

const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;
const aarTekst = (n: number) => `${n} år`;

const STANDARD = { foedt: "1964-06-15", anciennitet: 43 } as const;

export default function TidligPensionBeregner({
  standardAar,
  valgbareAar,
}: {
  standardAar: number;
  valgbareAar: readonly number[];
}) {
  const [aar, setAar] = useState(standardAar);
  const [foedt, setFoedt] = useState<string>(STANDARD.foedt);
  const [anciennitet, setAnciennitet] = useState<number | null>(STANDARD.anciennitet);
  const [arbejde, setArbejde] = useState<number | null>(null);
  const [depot, setDepot] = useState<number | null>(null);
  const [livsvarig, setLivsvarig] = useState<number | null>(null);
  const satser = satserFor(aar).tidligPension;

  const r = useMemo(
    () =>
      anciennitet === null
        ? null
        : beregnTidligPension({
            foedselsdato: foedt,
            anciennitet,
            arbejdsindkomst: arbejde ?? 0,
            pensionsdepot: depot ?? 0,
            livsvarigYdelse: livsvarig ?? 0,
            satser,
          }),
    [foedt, anciennitet, arbejde, depot, livsvarig, satser]
  );

  const nulstil = () => {
    setAar(standardAar);
    setFoedt(STANDARD.foedt);
    setAnciennitet(STANDARD.anciennitet);
    setArbejde(null);
    setDepot(null);
    setLivsvarig(null);
  };

  const harRet = r !== null && r.antalAar > 0;

  return (
    <div className="space-y-5">
      <AarVaelger aar={aar} valg={valgbareAar} onChange={setAar} />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <DatoFelt label="Din fødselsdato" value={foedt} onChange={setFoedt} min="1955-07-01" />
        <NumberInput
          label="År på arbejdsmarkedet"
          value={anciennitet}
          onValueChange={setAnciennitet}
          decimal={false}
          unit="år"
          min={0}
          max={50}
          helpText="Hele år fra du fyldte 16. Udbetaling Danmark kan vise dit tal."
        />
      </div>
      <details className="rounded-md border border-line bg-surface px-4 py-2">
        <summary className="min-h-11 cursor-pointer py-2 font-medium text-ink">Arbejde og pensionsopsparing (valgfrit)</summary>
        <div className="grid grid-cols-1 gap-5 pb-3 pt-2 sm:grid-cols-2">
          <NumberInput
            label="Arbejdsindkomst om året under tidlig pension"
            value={arbejde}
            onValueChange={setArbejde}
            unit="kr."
            min={0}
            helpText="Før skat, inkl. AM-bidrag."
          />
          <NumberInput
            label="Pensionsopsparing i depot"
            value={depot}
            onValueChange={setDepot}
            unit="kr."
            min={0}
            helpText="Rate, aldersopsparing og andre depoter."
          />
          <NumberInput
            label="Livsvarige pensioner om året"
            value={livsvarig}
            onValueChange={setLivsvarig}
            unit="kr."
            min={0}
            helpText="Den beregnede årlige ydelse fra pensionsselskabet."
          />
        </div>
      </details>

      <ResultCard
        label="Tidlig pension om måneden før skat"
        value={r ? r.udbetalingMaaned.toLocaleString("da-DK") : null}
        unit="kr."
        emptyText="Ordningen gælder for dig, der er født 1. juli 1955 eller senere."
        status={r && !harRet ? `Ingen ret: du mangler ${r.manglerTilNaeste} år` : r ? `${r.antalAar} år før folkepension` : undefined}
        statusTone={harRet ? "good" : "warn"}
        explanation={
          r
            ? harRet
              ? `Tidligst fra ${formatDato(r.tidligPensionFra!)}. Din folkepensionsalder er ${r.pensionsalderTekst}.`
              : `Med ${aarTekst(r.krav.krav[0])} på arbejdsmarkedet kan du gå 1 år før folkepensionsalderen på ${r.pensionsalderTekst}.`
            : undefined
        }
        breakdown={
          r
            ? [
                { label: "Folkepension fra", value: formatDato(r.folkepensionFra) },
                {
                  label: r.krav.krav.length === 4 ? "Krav for 1, 2, 3 og 4 år" : "Krav for 1, 2 og 3 år",
                  value: `${r.krav.krav.join(", ")} år${r.krav.foreloebig ? " (foreløbigt)" : ""}`,
                },
                { label: "Du kan søge fra", value: formatDato(r.kanSoegeFra) },
                ...(harRet
                  ? [
                      { label: `Fuld sats ${aar}`, value: kr(r.fuldMaaned) },
                      ...(r.nedsaettelseArbejde > 0 ? [{ label: "Nedsat for arbejdsindkomst", value: `-${kr(r.nedsaettelseArbejde)}` }] : []),
                      ...(r.nedsaettelsePension > 0 ? [{ label: "Nedsat for pensionsopsparing", value: `-${kr(r.nedsaettelsePension)}` }] : []),
                      { label: "Udbetaling om måneden", value: kr(r.udbetalingMaaned), total: true },
                      { label: `I alt over ${aarTekst(r.antalAar)} (før skat)`, value: kr(r.iAlt) },
                    ]
                  : []),
              ]
            : undefined
        }
        actions={
          <>
            {r && harRet && (
              <CopyResultButton text={`Tidlig pension: ${r.antalAar} år, ${kr(r.udbetalingMaaned)} om måneden før skat`} />
            )}
            <ResetButton onReset={nulstil} className="ml-auto" />
          </>
        }
      >
        {r && harRet && r.manglerTilNaeste !== null && (
          <p className="mt-4 text-[0.9375rem] text-ink-2">
            Med {aarTekst(r.manglerTilNaeste)} mere på arbejdsmarkedet kan du gå {r.antalAar + 1} år før.
          </p>
        )}
        <p className="mt-3 text-[0.9375rem] text-ink-3">
          Udbetaling Danmark afgør din anciennitet ud fra indkomstregistret og ATP. Satsen reguleres hvert år.
        </p>
      </ResultCard>
    </div>
  );
}
