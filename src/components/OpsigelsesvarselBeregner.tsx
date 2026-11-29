"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { DatoFelt } from "@/components/job/DatoFelt";
import { CopyResultButton, ResetButton } from "@/components/ui";
import { Checkbox, Segmented } from "@/components/ui/controls";
import { ResultCard } from "@/components/ui/ResultCard";
import { addMonths, formatDato } from "@/lib/barsel/dato";
import {
  beregnOpsigelse,
  formatAnsaettelsestid,
  type OpsigendePart,
  type OpsigelseResultat,
} from "@/lib/opsigelse";

function varselTekst(r: OpsigelseResultat): string {
  if (r.varselDage !== null) return `${r.varselDage} dage`;
  if (r.varselMaaneder !== null) return `${r.varselMaaneder} ${r.varselMaaneder === 1 ? "måned" : "måneder"} til udgangen af en måned`;
  return "Intet lovbestemt varsel";
}

const FORKLARING: Record<OpsigelseResultat["regel"], string> = {
  "foerste-6-maaneder": "Fratræden ligger inden for de første 6 måneder, så varslet er 1 måned (funktionærloven § 2, stk. 2, nr. 1).",
  anciennitet: "Varslet er 3 måneder plus 1 måned for hvert tredje ansættelsesår, højst 6 (§ 2, stk. 2 og 3).",
  "proevetid-arbejdsgiver": "På prøve i højst 3 måneder kan arbejdsgiveren opsige med 14 dages varsel (§ 2, stk. 5).",
  "proevetid-medarbejder": "På prøve kræver funktionærloven intet varsel fra dig. Følg din kontrakt eller overenskomst.",
  medarbejder: "Du siger selv op med 1 måneds varsel til udgangen af en måned (§ 2, stk. 6).",
  "regel-120": "120-dages-reglen giver 1 måneds varsel til udgangen af en måned (§ 5, stk. 2).",
};

export default function OpsigelsesvarselBeregner({ standardDato }: { standardDato: string }) {
  const standardAnsat = addMonths(`${standardDato.slice(0, 7)}-01`, -12 * 4 - 2);
  const [ansat, setAnsat] = useState(standardAnsat);
  const [opsagt, setOpsagt] = useState(standardDato);
  const [part, setPart] = useState<OpsigendePart>("arbejdsgiver");
  const [proevetid, setProevetid] = useState(false);
  const [regel120, setRegel120] = useState(false);

  const r = useMemo(
    () => beregnOpsigelse({ ansat, opsagt, part, proevetid, regel120: part === "arbejdsgiver" && regel120 }),
    [ansat, opsagt, part, proevetid, regel120]
  );

  const nulstil = () => {
    setAnsat(standardAnsat);
    setOpsagt(standardDato);
    setPart("arbejdsgiver");
    setProevetid(false);
    setRegel120(false);
  };

  const vaerdi = r ? (r.fratraedelsesdato ? formatDato(r.fratraedelsesdato) : "Se kontrakten") : null;
  const opsummering = r?.fratraedelsesdato ? `Sidste arbejdsdag ${formatDato(r.fratraedelsesdato)} (${varselTekst(r)})` : "";

  return (
    <div className="space-y-5">
      <Segmented
        label="Hvem opsiger?"
        value={part}
        onChange={setPart}
        options={[
          { value: "arbejdsgiver", label: "Arbejdsgiveren" },
          { value: "medarbejder", label: "Jeg selv" },
        ]}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <DatoFelt label="Første ansættelsesdag" value={ansat} onChange={setAnsat} max={opsagt} />
        <DatoFelt
          label="Dato for opsigelsen"
          value={opsagt}
          onChange={setOpsagt}
          min={ansat}
          helpText="Den dag opsigelsen er givet skriftligt."
        />
      </div>
      <div className="space-y-1">
        <Checkbox
          label="Jeg er ansat på prøve (højst 3 måneder)"
          checked={proevetid}
          onChange={setProevetid}
        />
        {part === "arbejdsgiver" && (
          <Checkbox
            label="Min kontrakt har 120-dages-reglen, og jeg har haft 120 sygedage på 12 måneder"
            checked={regel120}
            onChange={setRegel120}
          />
        )}
      </div>

      <ResultCard
        label="Sidste arbejdsdag (fratrædelsesdag)"
        value={vaerdi}
        emptyText="Opsigelsesdatoen skal ligge efter ansættelsesdatoen."
        summary={opsummering || undefined}
        explanation={r ? FORKLARING[r.regel] : undefined}
        breakdown={
          r
            ? [
                { label: "Ansat ved opsigelsen", value: formatAnsaettelsestid(r.tidVedOpsigelse) },
                { label: "Varsel", value: varselTekst(r) },
                ...(r.tidVedFratraeden
                  ? [{ label: "Ansat ved fratræden", value: formatAnsaettelsestid(r.tidVedFratraeden) }]
                  : []),
                ...(part === "arbejdsgiver"
                  ? [
                      {
                        label: "Fratrædelsesgodtgørelse (§ 2 a)",
                        value: r.godtgoerelseMaaneder > 0 ? `${r.godtgoerelseMaaneder} ${r.godtgoerelseMaaneder === 1 ? "måneds" : "måneders"} løn` : "Ingen",
                        total: true,
                      },
                    ]
                  : []),
              ]
            : undefined
        }
        actions={
          <>
            {opsummering && <CopyResultButton text={opsummering} />}
            <ResetButton onReset={nulstil} className="ml-auto" />
          </>
        }
      >
        {r?.naesteTrin && (
          <p className="mt-4 text-[0.9375rem] text-ink-2">
            Opsiges du senest {formatDato(r.naesteTrin.senesteOpsigelse)}, er varslet {r.varselMaaneder} måneder. Bagefter
            er det {r.naesteTrin.varselMaaneder} måneder.
          </p>
        )}
        {r && r.godtgoerelseMaaneder > 0 && (
          <p className="mt-3 text-[0.9375rem] text-ink-2">
            Se beløbet og skatten i{" "}
            <Link href="/fratraedelsesgodtgoerelse" className="font-medium text-accent underline underline-offset-2">
              beregneren til fratrædelsesgodtgørelse
            </Link>
            .
          </p>
        )}
        <p className="mt-3 text-[0.9375rem] text-ink-3">
          Gælder funktionærer. Din kontrakt eller overenskomst kan give et længere varsel, men aldrig et kortere fra arbejdsgiveren.
        </p>
      </ResultCard>
    </div>
  );
}
