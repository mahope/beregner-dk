"use client";

import { Baby, ChevronDown, HandHeart, HeartHandshake, Plus, Trash2, User, Users, type LucideIcon } from "lucide-react";
import { KONSTELLATIONER, erAdoption, rolleFor } from "@/lib/barsel/regler";
import { saetNaertstaaende, skiftKonstellation } from "@/lib/barsel/skabeloner";
import { isIsoDate } from "@/lib/barsel/dato";
import type { Beskaeftigelse, BarselsPlan, Foraelder } from "@/lib/barsel/types";
import { PERSON_DOT, harEksempelLoen, kr } from "./farver";
import { Segment, TalFelt, inputKlasse, labelKlasse } from "./Felter";
import InfoTip from "./InfoTip";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { AKTIVE_SATSER, AKTIVT_SATS_AAR, satserFor } from "@/lib/satser";

const { barsel: BARSEL_VIST, su: SU_VIST } = satserFor(AKTIVT_AAR);

const daKr = (n: number) => n.toLocaleString("da-DK");

interface Props {
  plan: BarselsPlan;
  opdater: (fn: (p: BarselsPlan) => BarselsPlan) => void;
}

const BESKAEFTIGELSER: { value: Beskaeftigelse; label: string }[] = [
  { value: "loenmodtager", label: "Lønmodtager" },
  { value: "selvstaendig", label: "Selvstændig" },
  { value: "ledig", label: "Ledig (a-kasse)" },
  { value: "studerende", label: "Studerende (SU)" },
];

const BESKAEFTIGELSE_KORT: Record<Beskaeftigelse, string> = {
  loenmodtager: "Lønmodtager",
  selvstaendig: "Selvstændig",
  ledig: "Ledig",
  studerende: "Studerende",
};

const KONSTELLATION_BESKRIVELSE: Record<string, string> = {
  "mor-far": "24 uger hver",
  "mor-medmor": "24 uger hver",
  "to-foraeldre": "24 uger hver",
  solo: "46 uger",
  "adoption-par": "24 uger hver",
  "adoption-solo": "46 uger",
};

const KONSTELLATION_IKON: Record<string, LucideIcon> = {
  "mor-far": Users,
  "mor-medmor": Users,
  "to-foraeldre": HeartHandshake,
  solo: User,
  "adoption-par": HandHeart,
  "adoption-solo": Baby,
};

const summaryKlasse =
  "flex cursor-pointer list-none items-center gap-3 rounded-lg px-4 py-3 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-gray-800 [&::-webkit-details-marker]:hidden";

const panelKlasse = "group min-w-0 rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900/40";

/** One-line summary shown on a closed "Løn og detaljer" panel. */
function resume(f: Foraelder): string {
  const dele: string[] = [BESKAEFTIGELSE_KORT[f.beskaeftigelse]];
  if (f.beskaeftigelse === "loenmodtager" || f.beskaeftigelse === "selvstaendig") {
    dele.push(harEksempelLoen(f) ? `eksempelløn ${kr(f.maanedsloen)}` : `${kr(f.maanedsloen)} om måneden`);
  }
  if (f.loenUnderBarsel.length > 0) dele.push("løn under barsel");
  if (f.udskudteUger > 0) dele.push(`${f.udskudteUger} udskudte uger`);
  return dele.join(" · ");
}

/** Open a "Løn og detaljer" panel and move focus to it (used by links elsewhere on the page). */
export function aabenDetaljer(id: string) {
  const el = document.getElementById(id);
  if (!(el instanceof HTMLDetailsElement)) return;
  el.open = true;
  const roligt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "center", behavior: roligt ? "auto" : "smooth" });
  el.querySelector<HTMLElement>("summary")?.focus({ preventScroll: true });
}

export default function Opsaetning({ plan, opdater }: Props) {
  const adoption = erAdoption(plan.konstellation);

  const opdaterForaelder = (index: number, fn: (f: Foraelder) => Foraelder) =>
    opdater((p) => ({ ...p, foraeldre: p.foraeldre.map((f, i) => (i === index ? fn(f) : f)) }));

  return (
    <div className="space-y-6">
      <Segment
        label="Hvem skal holde barsel?"
        value={plan.konstellation}
        kolonner="grid-cols-2 lg:grid-cols-3"
        options={KONSTELLATIONER.map((k) => ({
          value: k.id,
          label: k.titel,
          beskrivelse: KONSTELLATION_BESKRIVELSE[k.id],
          ikon: KONSTELLATION_IKON[k.id],
        }))}
        onChange={(k) => opdater((p) => skiftKonstellation(p, k))}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="barsel-datotype" className={labelKlasse}>
            {adoption ? "Modtagelse" : "Fødsel"}
          </label>
          <select
            id="barsel-datotype"
            className={inputKlasse}
            value={plan.datoType}
            onChange={(e) => opdater((p) => ({ ...p, datoType: e.target.value === "foedsel" ? "foedsel" : "termin" }))}
          >
            <option value="termin">{adoption ? "Forventet modtagelse" : "Barnet er ikke født endnu"}</option>
            <option value="foedsel">{adoption ? "Barnet er modtaget" : "Barnet er født"}</option>
          </select>
        </div>
        <div>
          <label htmlFor="barsel-dato" className={labelKlasse}>
            {plan.datoType === "termin" ? (adoption ? "Forventet dato" : "Terminsdato") : adoption ? "Modtaget den" : "Født den"}
          </label>
          <input
            id="barsel-dato"
            type="date"
            className={inputKlasse}
            value={plan.dato}
            onChange={(e) => {
              if (isIsoDate(e.target.value)) {
                const dato = e.target.value;
                opdater((p) => ({ ...p, dato }));
              }
            }}
          />
        </div>
        <div>
          <label htmlFor="barsel-antal" className={labelKlasse}>
            Antal børn
          </label>
          <select
            id="barsel-antal"
            className={inputKlasse}
            value={plan.antalBoern}
            onChange={(e) => opdater((p) => ({ ...p, antalBoern: Number(e.target.value) as BarselsPlan["antalBoern"] }))}
          >
            <option value={1}>1 barn</option>
            <option value={2}>Tvillinger</option>
            <option value={3}>Trillinger</option>
            <option value={4}>4 eller flere</option>
          </select>
        </div>
      </div>

      {(adoption || plan.konstellation === "solo") && (
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {adoption && (
            <label className="inline-flex items-center gap-2 text-sm text-gray-800 dark:text-gray-100">
              <input
                type="checkbox"
                className="h-5 w-5 rounded border-gray-300"
                checked={plan.adoptionUdland}
                onChange={(e) => {
                  const on = e.target.checked;
                  opdater((p) => ({ ...p, adoptionUdland: on }));
                }}
              />
              Adoption fra udlandet (4 uger før modtagelsen i stedet for 1)
            </label>
          )}
          {plan.konstellation === "solo" && (
            <label className="inline-flex items-center gap-2 text-sm text-gray-800 dark:text-gray-100">
              <input
                type="checkbox"
                className="h-5 w-5 rounded border-gray-300"
                checked={plan.naertstaaende}
                onChange={(e) => {
                  const on = e.target.checked;
                  opdater((p) => saetNaertstaaende(p, on));
                }}
              />
              Giv uger til en nærtstående (forælder eller søskende over 18 år)
            </label>
          )}
        </div>
      )}

      <div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">Løn og detaljer</h3>
        <p className="mb-3 text-sm text-gray-600 dark:text-gray-300">Valgfrit. Bruges til at regne økonomien ud og bliver i din browser.</p>
        <div className={`grid items-start gap-3 ${plan.foraeldre.length > 1 ? "lg:grid-cols-2" : ""}`}>
          {plan.foraeldre.map((f, i) => (
            <ForaelderKort key={f.id} f={f} index={i} rolle={rolleFor(plan.konstellation, i)} opdater={(fn) => opdaterForaelder(i, fn)} />
          ))}
          <details id="barsel-detaljer-faelles" className={`${panelKlasse} ${plan.foraeldre.length > 1 ? "lg:col-span-2" : ""}`}>
            <summary className={summaryKlasse}>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-gray-900 dark:text-white">Indlæggelse og skat</span>
                <span className="block truncate text-sm text-gray-600 dark:text-gray-300">
                  {plan.indlaeggelsesUger > 0 ? `Barnet indlagt ${plan.indlaeggelsesUger} uger · ` : ""}Kommuneskat{" "}
                  {plan.kommuneskatPct.toLocaleString("da-DK")} %
                </span>
              </span>
              <ChevronDown className="h-5 w-5 shrink-0 text-gray-500 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="grid gap-4 border-t border-gray-200 p-4 dark:border-gray-700 sm:grid-cols-2 lg:max-w-2xl">
              <TalFelt
                label="Barnet indlagt (uger)"
                value={plan.indlaeggelsesUger}
                min={0}
                max={52}
                onChange={(v) => opdater((p) => ({ ...p, indlaeggelsesUger: Math.round(v) }))}
                hjaelp="Fx hvis barnet er født for tidligt. Forlænger orloven."
              />
              <TalFelt
                label="Kommuneskat"
                value={plan.kommuneskatPct}
                min={20}
                max={30}
                step={0.01}
                suffix="%"
                onChange={(v) => opdater((p) => ({ ...p, kommuneskatPct: v }))}
                hjaelp={`Gennemsnittet i ${AKTIVT_SATS_AAR} er ca. ${Math.round(AKTIVE_SATSER.skat.kommuneskatSnit * 100)} %. Kirkeskat er ikke medregnet.`}
              />
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}

function ForaelderKort({
  f,
  index,
  rolle,
  opdater,
}: {
  f: Foraelder;
  index: number;
  rolle: ReturnType<typeof rolleFor>;
  opdater: (fn: (f: Foraelder) => Foraelder) => void;
}) {
  const idPrefix = `barsel-${f.id}`;
  const erLoenmodtager = f.beskaeftigelse === "loenmodtager";
  return (
    <details id={`barsel-detaljer-${f.id}`} className={panelKlasse}>
      <summary className={summaryKlasse}>
        <span className={`h-3 w-3 shrink-0 rounded-full ${PERSON_DOT[index]}`} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-gray-900 dark:text-white">
            {f.navn || (rolle === "naertstaaende" ? "Nærtstående" : `Person ${index + 1}`)}
          </span>
          <span className="block truncate text-sm text-gray-600 dark:text-gray-300">{resume(f)}</span>
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 text-gray-500 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="border-t border-gray-200 p-4 dark:border-gray-700">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${idPrefix}-navn`} className={labelKlasse}>
              Navn eller rolle
            </label>
            <input
              id={`${idPrefix}-navn`}
              type="text"
              maxLength={40}
              className={inputKlasse}
              value={f.navn}
              onChange={(e) => {
                const navn = e.target.value;
                opdater((x) => ({ ...x, navn }));
              }}
            />
          </div>
          <div>
            <label htmlFor={`${idPrefix}-besk`} className={labelKlasse}>
              Beskæftigelse
            </label>
            <select
              id={`${idPrefix}-besk`}
              className={inputKlasse}
              value={f.beskaeftigelse}
              onChange={(e) => {
                const beskaeftigelse = e.target.value as Beskaeftigelse;
                opdater((x) => ({ ...x, beskaeftigelse }));
              }}
            >
              {BESKAEFTIGELSER.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          {(f.beskaeftigelse === "loenmodtager" || f.beskaeftigelse === "selvstaendig") && (
            <TalFelt
              id={`${idPrefix}-loen`}
              label={erLoenmodtager ? "Månedsløn før skat" : "Overskud pr. måned"}
              value={f.maanedsloen}
              min={0}
              max={500000}
              step={500}
              suffix="kr."
              onChange={(v) => opdater((x) => ({ ...x, maanedsloen: v }))}
              hjaelp={
                harEksempelLoen(f)
                  ? "Eksempel. Skriv din egen løn for at se jeres økonomi."
                  : erLoenmodtager
                    ? undefined
                    : `Fuld sats kræver ca. ${daKr(Math.round(BARSEL_VIST.selfEmployedProfitForMaxRate / 12))} kr. om måneden (${daKr(BARSEL_VIST.selfEmployedProfitForMaxRate)} kr. om året) i ${AKTIVT_AAR}.`
              }
            />
          )}
          {erLoenmodtager && (
            <TalFelt
              id={`${idPrefix}-timer`}
              label="Timer pr. uge"
              value={f.ugentligeTimer}
              min={1}
              max={60}
              step={0.5}
              suffix="timer"
              onChange={(v) => opdater((x) => ({ ...x, ugentligeTimer: v }))}
            />
          )}
          {(f.beskaeftigelse === "ledig" || f.beskaeftigelse === "studerende") && (
            <TalFelt
              id={`${idPrefix}-ydelse`}
              label={f.beskaeftigelse === "ledig" ? "Dagpenge pr. måned" : "SU pr. måned"}
              value={f.ydelseMaaned}
              min={0}
              max={100000}
              step={100}
              suffix="kr."
              onChange={(v) => opdater((x) => ({ ...x, ydelseMaaned: v }))}
              hjaelp={
                f.beskaeftigelse === "ledig"
                  ? `Barselsdagpenge svarer til din a-dagpengesats (højst ${daKr(BARSEL_VIST.maxWeeklyRate)} kr. om ugen i ${AKTIVT_AAR}).`
                  : `Udeboende SU ${AKTIVT_AAR}: ${daKr(SU_VIST.udeboende)} kr. Forsørgertillæg kommer oveni.`
              }
            />
          )}
        </div>

        {erLoenmodtager && (
          <div className="mt-4">
            <div className="flex items-center gap-1">
              <p className={labelKlasse}>Løn under barsel fra arbejdsgiveren</p>
              <InfoTip begreb="dagpenge" className="mb-1" />
            </div>
            <p className="mb-2 text-xs text-gray-600 dark:text-gray-400">
              Se din overenskomst eller kontrakt. Ugerne tæller fra din første orlovsuge, fx 14 uger med 100 % løn.
            </p>
            <ul className="space-y-2">
              {f.loenUnderBarsel.map((s, si) => (
                <li key={si} className="flex items-end gap-2">
                  <div className="w-24">
                    <TalFelt
                      id={`${idPrefix}-seg-${si}-uger`}
                      label="Uger"
                      value={s.uger}
                      min={0}
                      max={60}
                      onChange={(v) =>
                        opdater((x) => ({
                          ...x,
                          loenUnderBarsel: x.loenUnderBarsel.map((y, yi) => (yi === si ? { ...y, uger: Math.round(v) } : y)),
                        }))
                      }
                    />
                  </div>
                  <div className="w-28">
                    <TalFelt
                      id={`${idPrefix}-seg-${si}-pct`}
                      label="Af lønnen"
                      value={s.procent}
                      min={0}
                      max={100}
                      suffix="%"
                      onChange={(v) =>
                        opdater((x) => ({
                          ...x,
                          loenUnderBarsel: x.loenUnderBarsel.map((y, yi) => (yi === si ? { ...y, procent: Math.round(v) } : y)),
                        }))
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => opdater((x) => ({ ...x, loenUnderBarsel: x.loenUnderBarsel.filter((_, yi) => yi !== si) }))}
                    className="mb-0.5 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                    aria-label={`Fjern lønperiode ${si + 1}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            {f.loenUnderBarsel.length < 4 && (
              <button
                type="button"
                onClick={() =>
                  opdater((x) => ({
                    ...x,
                    loenUnderBarsel: [...x.loenUnderBarsel, { uger: x.loenUnderBarsel.length === 0 ? (rolle === "foedende" ? 14 : 10) : 4, procent: 100 }],
                  }))
                }
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-400 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-white dark:border-gray-500 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tilføj uger med løn
              </button>
            )}
          </div>
        )}

        {erLoenmodtager && rolle !== "naertstaaende" && (
          <div className="mt-4 max-w-[14rem]">
            <TalFelt
              id={`${idPrefix}-udskudt`}
              label="Udskudte uger"
              info="udskudt"
              value={f.udskudteUger}
              min={0}
              max={32}
              onChange={(v) => opdater((x) => ({ ...x, udskudteUger: Math.round(v) }))}
            />
          </div>
        )}
      </div>
    </details>
  );
}
