"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CopyResultButton } from "@/components/ui";
import { Checkbox, Segmented } from "@/components/ui/controls";
import { ResultCard } from "@/components/ui/ResultCard";
import { addDays, formatKlokkeslaet, type PriceArea } from "@/lib/energi/elpriser";
import {
  aktuelt,
  billigsteVindue,
  dagOrd,
  dagsOversigt,
  dkTid,
  forDato,
  type Interval,
  klokken,
  krKwh,
  morgendagStatus,
  type Niveau,
  type PrisInterval,
  type PrisValg,
  prisAlle,
  prisNiveau,
  tilTimer,
  vindueTekst,
} from "@/lib/energi/elpris-i-dag";
import { type ElprisIDagData, grundlagFor } from "@/lib/energi/elpris-i-dag-hent";
import { ELPRIS_SATSER, nettarifCFor } from "@/lib/energi/elpris-satser";

const OMRAADER: Record<PriceArea, { kort: string; navn: string; hint: string }> = {
  DK1: { kort: "Vest (DK1)", navn: "Vestdanmark (DK1)", hint: "Jylland og Fyn" },
  DK2: { kort: "Øst (DK2)", navn: "Østdanmark (DK2)", hint: "Sjælland, øerne og Bornholm" },
};

/** The three cheapest-window questions on the page: duration in minutes and what it is typically for. */
const VINDUER = [
  { minutter: 60, titel: "1 time", brug: "opvaskemaskinen" },
  { minutter: 120, titel: "2 timer", brug: "vaskemaskinen" },
  { minutter: 180, titel: "3 timer", brug: "elbilen" },
] as const;

type Props = {
  data: ElprisIDagData | null;
  fraFallback: boolean;
  /** "Now" from when the HTML was built, so the first render matches it. */
  nuIso: string;
};

const niveauTekst: Record<Niveau, { tekst: string; tone: "good" | "neutral" | "bad" }> = {
  billig: { tekst: "Billig lige nu", tone: "good" },
  middel: { tekst: "Middel", tone: "neutral" },
  dyr: { tekst: "Dyr lige nu", tone: "bad" },
};

/** Seconds after load to ask for the page again when it came without prices. */
const NYE_FORSOEG = [5, 30, 60, 120];

/** The server keeps an empty page for 20 seconds, so a refresh soon brings the prices. */
function HentIgen({ onOpgivet }: { onOpgivet: () => void }) {
  const router = useRouter();
  useEffect(() => {
    let aktiv = true;
    const forsoeg = async (sidste: boolean) => {
      // A refresh that fails makes Next leave the page, so ask for the page first.
      const ok = await fetch(window.location.href, { cache: "no-store", signal: AbortSignal.timeout(10_000) }).then((r) => r.ok, () => false);
      if (!aktiv) return;
      if (ok) router.refresh();
      if (sidste) onOpgivet();
    };
    const ids = NYE_FORSOEG.map((s, i) => window.setTimeout(() => forsoeg(i === NYE_FORSOEG.length - 1), s * 1000));
    return () => {
      aktiv = false;
      for (const id of ids) window.clearTimeout(id);
    };
  }, [router, onOpgivet]);
  return null;
}

export default function ElprisIDag({ data, fraFallback, nuIso }: Props) {
  const [omraade, setOmraade] = useState<PriceArea>("DK2");
  const [medAfgifter, setMedAfgifter] = useState(true);
  const [medNettarif, setMedNettarif] = useState(true);
  const [visDag, setVisDag] = useState<"idag" | "imorgen">("idag");
  const [oploesning, setOploesning] = useState<"time" | "kvarter">("time");
  const [nu, setNu] = useState(nuIso);
  const [opgivet, setOpgivet] = useState(false);
  const opgiv = useCallback(() => setOpgivet(true), []);

  // The HTML is cached and the same for everyone, so the reader's own time and
  // the area in the URL are applied right after hydration. "Now" then keeps moving.
  useEffect(() => {
    setNu(new Date().toISOString());
    if (new URLSearchParams(window.location.search).get("omraade")?.toUpperCase() === "DK1") setOmraade("DK1");
    const id = window.setInterval(() => setNu(new Date().toISOString()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const vaelgOmraade = (a: PriceArea) => {
    setOmraade(a);
    // In the URL, not a cookie, so a shared or bookmarked link opens the same area.
    const url = new URL(window.location.href);
    url.searchParams.set("omraade", a);
    // Not the old state: then Next would not learn the new address, and a refresh would undo it.
    window.history.replaceState(null, "", url);
  };

  const valg: PrisValg = { medAfgifter, medNettarif: medAfgifter && medNettarif };
  const idag = dkTid(nu).dato;
  const imorgen = addDays(idag, 1);
  const o = data?.omraader[omraade] ?? null;

  const beregnet = useMemo(() => {
    if (!o) return null;
    const grundlag = (dato: string) => grundlagFor(o, dato);
    const v = { medAfgifter, medNettarif: medAfgifter && medNettarif };
    const kvarterer = prisAlle(o.intervaller, grundlag, v);
    const timer = prisAlle(tilTimer(o.intervaller), grundlag, v);
    return { kvarterer, timer, grundlagIdag: grundlag(idag) };
  }, [o, medAfgifter, medNettarif, idag]);

  const harIdag = !!beregnet && forDato(beregnet.kvarterer, idag).length > 0;
  const harImorgen = !!beregnet && forDato(beregnet.kvarterer, imorgen).length > 0;
  const status = morgendagStatus(harImorgen, { hour: dkTid(nu).time });
  const dag = visDag === "imorgen" && harImorgen ? imorgen : idag;

  const nuKvarter = beregnet ? aktuelt(beregnet.kvarterer, nu) : null;
  const dagensKvarterer = beregnet ? forDato(beregnet.kvarterer, idag) : [];
  const niveau = nuKvarter ? prisNiveau(nuKvarter.pris.total, dagensKvarterer.map((x) => x.pris.total)) : null;
  const grundlagIdag = beregnet?.grundlagIdag;

  const vist = beregnet ? forDato(oploesning === "time" ? beregnet.timer : beregnet.kvarterer, dag) : [];
  const oversigt = dagsOversigt(vist);
  const vinduer = VINDUER.map((w) => ({ ...w, v: beregnet ? billigsteVindue(beregnet.kvarterer, w.minutter, nu) : null }));
  // Highlight the cheapest 3-hour window in the chart, found at the chart's
  // own resolution so whole bars light up (the list above uses quarters).
  const fremhaevet = beregnet
    ? billigsteVindue(oploesning === "time" ? beregnet.timer : beregnet.kvarterer, VINDUER[2].minutter, nu)
    : null;

  const medHvad = !medAfgifter
    ? "Ren spotpris ekskl. moms, uden tariffer og afgifter."
    : `Inkl. spotpris, ${valg.medNettarif && grundlagIdag ? `nettarif (${grundlagIdag.netselskab}, C-kunde), ` : ""}Energinets tariffer, elafgift og ${pct(ELPRIS_SATSER.moms)} moms. Uden elselskabets tillæg og abonnement.`;

  const resultText = nuKvarter
    ? `Elprisen ${OMRAADER[omraade].navn} kl. ${klokken(nuKvarter)}-${klokken(dkTid(nuKvarter.slutUtc))}: ${krKwh(nuKvarter.pris.total)} kr./kWh`
    : "";

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-lg border border-line bg-surface p-4 sm:p-5">
        <Segmented
          label="Prisområde"
          value={omraade}
          onChange={vaelgOmraade}
          options={(["DK1", "DK2"] as const).map((a) => ({ value: a, label: OMRAADER[a].kort }))}
        />
        <p className="-mt-2 text-sm text-ink-3">
          {OMRAADER.DK1.kort}: {OMRAADER.DK1.hint}. {OMRAADER.DK2.kort}: {OMRAADER.DK2.hint}.
        </p>
        <Segmented
          label="Pris"
          value={medAfgifter ? "alt" : "spot"}
          onChange={(v) => setMedAfgifter(v === "alt")}
          options={[
            { value: "alt", label: "Med afgifter og moms" },
            { value: "spot", label: "Kun spotpris" },
          ]}
        />
        <Checkbox
          label="Medregn nettarif"
          checked={medAfgifter && medNettarif}
          disabled={!medAfgifter}
          onChange={setMedNettarif}
          description={
            grundlagIdag
              ? `Typisk C-kunde hos ${grundlagIdag.netselskab}, tidsdifferentieret (${grundlagIdag.tarifKilde === "live" ? "dagens tarif fra DatahubPricelist" : `standardtarif fra ${formatDato(nettarifCFor(omraade, grundlagIdag.dato).fra)}`}).`
              : "Typisk C-kunde, tidsdifferentieret."
          }
        />
      </div>

      {!data && <HentIgen onOpgivet={opgiv} />}

      {fraFallback && data && (
        <p role="note" className="rounded-md border-l-4 border-warn bg-warn-soft p-4 text-[0.9375rem] text-ink">
          Energi Data Service svarer ikke lige nu. Du ser priserne fra sidste hentning {dagOrd(dkTid(data.hentet).dato, idag)} kl.{" "}
          {formatKlokkeslaet(data.hentet)}.
        </p>
      )}

      <ResultCard
        label={`Elprisen lige nu i ${OMRAADER[omraade].navn}`}
        value={nuKvarter ? krKwh(nuKvarter.pris.total) : null}
        unit="kr./kWh"
        emptyText={
          !data
            ? `Elpriserne kan ikke hentes lige nu. ${opgivet ? "Genindlæs siden om lidt." : "Siden prøver selv igen om lidt."}`
            : !harIdag
              ? "Dagens priser er ikke hentet endnu. Prøv igen om lidt."
              : "Der er ingen pris for det aktuelle kvarter."
        }
        status={niveau ? niveauTekst[niveau].tekst : undefined}
        statusTone={niveau ? niveauTekst[niveau].tone : "neutral"}
        explanation={
          nuKvarter ? (
            <>
              Kl. {klokken(nuKvarter)}-{klokken(dkTid(nuKvarter.slutUtc))} i dag. {medHvad}
            </>
          ) : undefined
        }
        breakdown={
          nuKvarter && medAfgifter
            ? [
                { label: "Spotpris", value: `${krKwh(nuKvarter.pris.spot)} kr.` },
                ...(valg.medNettarif ? [{ label: "Nettarif", value: `${krKwh(nuKvarter.pris.nettarif)} kr.` }] : []),
                { label: "Energinets tariffer", value: `${krKwh(nuKvarter.pris.energinet)} kr.` },
                { label: "Elafgift", value: `${krKwh(nuKvarter.pris.elafgift)} kr.` },
                { label: `Moms ${pct(ELPRIS_SATSER.moms)}`, value: `${krKwh(nuKvarter.pris.moms)} kr.` },
                { label: "I alt pr. kWh", value: `${krKwh(nuKvarter.pris.total)} kr.`, total: true },
              ]
            : undefined
        }
        actions={nuKvarter ? <CopyResultButton text={resultText} /> : undefined}
      />

      {beregnet && harIdag && (
        <section aria-labelledby="billigste-tider" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
          <h2 id="billigste-tider" className="text-lg font-semibold text-ink">
            Billigste tidspunkter fra nu
          </h2>
          <p className="mt-1 text-sm text-ink-3">
            Sammenhængende tid med den laveste gennemsnitspris
            {harImorgen ? ", også hen over midnat." : `. Morgendagens priser kommer ca. kl. ${ELPRIS_SATSER.offentliggoerelseTime}.`}
          </p>
          <ul className="mt-3 divide-y divide-line">
            {vinduer.map((w) => (
              <li key={w.minutter} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                <span className="min-w-0">
                  <span className="block font-medium text-ink">
                    {w.titel} til {w.brug}
                  </span>
                  <span className="block text-ink-2">{w.v ? vindueTekst(w.v, idag) : "Ikke nok kendte priser tilbage i dag"}</span>
                </span>
                {w.v && <span className="shrink-0 tabular-nums text-ink">{krKwh(w.v.gennemsnit)} kr./kWh i snit</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {beregnet && harIdag && (
        <section aria-labelledby="elpris-graf" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
          <h2 id="elpris-graf" className="text-lg font-semibold text-ink">
            Elpris {dagOrd(dag, idag)} {oploesning === "time" ? "time for time" : "kvarter for kvarter"}
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {harImorgen ? (
              <Segmented
                label="Dag"
                hideLabel
                value={visDag}
                onChange={setVisDag}
                options={[
                  { value: "idag", label: "I dag" },
                  { value: "imorgen", label: "I morgen" },
                ]}
              />
            ) : (
              <p className="flex min-h-11 items-center rounded-md bg-surface-2 px-3 text-[0.9375rem] text-ink-2">
                {status === "venter"
                  ? `Morgendagens priser offentliggøres ca. kl. ${ELPRIS_SATSER.offentliggoerelseTime}.`
                  : `Morgendagens priser plejer at komme ca. kl. ${ELPRIS_SATSER.offentliggoerelseTime}. De er ikke kommet endnu, så prøv igen om lidt.`}
              </p>
            )}
            <Segmented
              label="Opløsning"
              hideLabel
              value={oploesning}
              onChange={setOploesning}
              options={[
                { value: "time", label: "Pr. time" },
                { value: "kvarter", label: "Pr. kvarter" },
              ]}
            />
          </div>

          <PrisGraf intervaller={vist} nu={dag === idag ? nu : null} fremhaevet={fremhaevet} fremhaevetTekst={oploesning === "time" ? "Billigste 3 hele timer" : "Billigste 3 timer"} />

          {oversigt && (
            <dl className="mt-4 grid grid-cols-1 gap-2 text-[0.9375rem] sm:grid-cols-3">
              <Tal label="Billigst" vaerdi={`${krKwh(oversigt.min.pris.total)} kr.`} detalje={`kl. ${klokken(oversigt.min)}`} />
              <Tal label="Dyrest" vaerdi={`${krKwh(oversigt.max.pris.total)} kr.`} detalje={`kl. ${klokken(oversigt.max)}`} />
              <Tal label="Gennemsnit" vaerdi={`${krKwh(oversigt.gennemsnit)} kr.`} detalje="pr. kWh" />
            </dl>
          )}

          <PrisTabel intervaller={vist} nu={dag === idag ? nu : null} medAfgifter={medAfgifter} />

          {data && (
            <p className="mt-3 text-sm text-ink-3">
              Priser hentet {dagOrd(dkTid(data.hentet).dato, idag)} kl. {formatKlokkeslaet(data.hentet)} fra Energi Data Service.
              Spotprisen handles pr. kvarter; timeprisen er gennemsnittet af de fire kvarterer. {medHvad}
            </p>
          )}
        </section>
      )}
    </div>
  );
}

function Tal({ label, vaerdi, detalje }: { label: string; vaerdi: string; detalje: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 rounded-md bg-surface-2 px-3 py-2 sm:block">
      <dt className="text-ink-3">{label}</dt>
      <dd className="tabular-nums text-ink">
        <span className="font-semibold">{vaerdi}</span> <span className="text-ink-3">{detalje}</span>
      </dd>
    </div>
  );
}

const pct = (n: number) => `${(n * 100).toLocaleString("da-DK")} %`;

function formatDato(iso: string): string {
  return new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${iso}T12:00:00Z`),
  );
}

function erIVindue(iv: Interval, v: { startUtc: string; slutUtc: string } | null) {
  return !!v && iv.startUtc >= v.startUtc && iv.slutUtc <= v.slutUtc;
}

function erNu(iv: Interval, nu: string | null) {
  if (!nu) return false;
  const t = Date.parse(nu);
  return Date.parse(iv.startUtc) <= t && t < Date.parse(iv.slutUtc);
}

/** CSS bar chart (no chart library). Handles negative prices with a zero line. */
function PrisGraf({
  intervaller,
  nu,
  fremhaevet,
  fremhaevetTekst,
}: {
  intervaller: PrisInterval[];
  nu: string | null;
  fremhaevet: { startUtc: string; slutUtc: string } | null;
  fremhaevetTekst: string;
}) {
  if (intervaller.length === 0) return null;
  const totals = intervaller.map((x) => x.pris.total);
  const top = Math.max(...totals, 0.01);
  const bund = Math.min(...totals, 0);
  const span = top - bund;
  const nulPct = (-bund / span) * 100;
  const o = dagsOversigt(intervaller)!;
  const harFremhaevet = intervaller.some((iv) => erIVindue(iv, fremhaevet));

  return (
    <figure className="mt-5">
      <div
        className="relative flex h-44 items-stretch gap-px"
        role="img"
        aria-label={`Elpris for ${intervaller.length} perioder. Billigst kl. ${klokken(o.min)}: ${krKwh(o.min.pris.total)} kr./kWh. Dyrest kl. ${klokken(o.max)}: ${krKwh(o.max.pris.total)} kr./kWh.`}
      >
        <div aria-hidden="true" className="absolute inset-x-0 border-t border-line-strong" style={{ bottom: `${nulPct}%` }} />
        {intervaller.map((iv) => {
          const h = (Math.abs(iv.pris.total) / span) * 100;
          const nuHer = erNu(iv, nu);
          const billig = erIVindue(iv, fremhaevet);
          return (
            <div key={iv.startUtc} className="relative min-w-0 flex-1" title={`kl. ${klokken(iv)}: ${krKwh(iv.pris.total)} kr./kWh`}>
              <div
                className={`absolute inset-x-0 rounded-t-sm ${billig ? "bg-good" : "bg-accent"} ${nuHer ? "" : billig ? "" : "opacity-70"}`}
                style={
                  iv.pris.total >= 0
                    ? { bottom: `${nulPct}%`, height: `max(2px, ${h}%)` }
                    : { top: `${100 - nulPct}%`, height: `max(2px, ${h}%)` }
                }
              />
              {nuHer && <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-ink" />}
            </div>
          );
        })}
      </div>
      <div aria-hidden="true" className="mt-1 flex gap-px text-xs text-ink-3">
        {intervaller.map((iv) => (
          <div key={iv.startUtc} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">
            {iv.minut === 0 && iv.time % 3 === 0 ? String(iv.time).padStart(2, "0") : ""}
          </div>
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-2">
        {harFremhaevet && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block size-3 rounded-sm bg-good" />
            {fremhaevetTekst}
          </span>
        )}
        {nu && intervaller.some((iv) => erNu(iv, nu)) && (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-3 w-0.5 bg-ink" />
            Nu
          </span>
        )}
        <span>Kr./kWh</span>
      </figcaption>
    </figure>
  );
}

function PrisTabel({ intervaller, nu, medAfgifter }: { intervaller: PrisInterval[]; nu: string | null; medAfgifter: boolean }) {
  if (intervaller.length === 0) return null;
  return (
    <details className="mb-details mt-4 rounded-md border border-line">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 py-2 font-medium text-accent">
        Vis alle {intervaller.length} priser som tabel
      </summary>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
      <div className="mb-scroll-x" role="region" aria-label="Elpriser i tabel" tabIndex={0}>
        <table className="w-full border-collapse text-[0.9375rem]">
          <thead>
            <tr>
              <th scope="col" className="border-b-2 border-line bg-surface-2 px-3 py-2 text-left font-semibold text-ink">
                Tid
              </th>
              <th scope="col" className="border-b-2 border-line bg-surface-2 px-3 py-2 text-right font-semibold text-ink">
                Spotpris
              </th>
              {medAfgifter && (
                <th scope="col" className="border-b-2 border-line bg-surface-2 px-3 py-2 text-right font-semibold text-ink">
                  Tariffer, afgift og moms
                </th>
              )}
              <th scope="col" className="border-b-2 border-line bg-surface-2 px-3 py-2 text-right font-semibold text-ink">
                I alt
              </th>
            </tr>
          </thead>
          <tbody>
            {intervaller.map((iv) => {
              const nuHer = erNu(iv, nu);
              return (
                <tr key={iv.startUtc} className={`border-b border-line ${nuHer ? "bg-accent-soft font-semibold text-accent-ink" : ""}`}>
                  <th scope="row" className="px-3 py-1.5 text-left font-medium">
                    {klokken(iv)}-{klokken(dkTid(iv.slutUtc))}
                    {nuHer && <span className="ml-2 text-sm">(nu)</span>}
                  </th>
                  <td className="px-3 py-1.5 text-right tabular-nums">{krKwh(iv.pris.spot)}</td>
                  {medAfgifter && <td className="px-3 py-1.5 text-right tabular-nums">{krKwh(iv.pris.total - iv.pris.spot)}</td>}
                  <td className="px-3 py-1.5 text-right tabular-nums">{krKwh(iv.pris.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="px-3 py-2 text-sm text-ink-3">Kr./kWh. Spotprisen er ekskl. moms.</p>
    </details>
  );
}
