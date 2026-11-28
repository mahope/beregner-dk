import type { Metadata } from "next";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { ContentSection, NextCalculations, SourcesNote } from "@/components/shell/CalculatorShell";
import { DesignSystemShowcase } from "./DesignSystemShowcase";

export const metadata: Metadata = {
  title: "Design System",
  robots: { index: false, follow: false },
};

/*
 * Living reference for docs/design-system.md. Every swatch reads the token
 * itself, so the page shows the real value in light and dark mode.
 */

const farver: Array<{ token: string; brug: string; border?: boolean }> = [
  { token: "canvas", brug: "Sidens baggrund", border: true },
  { token: "surface", brug: "Paneler, felter, resultat", border: true },
  { token: "surface-2", brug: "Nedsænket: tabelhoveder, segmentspor" },
  { token: "ink", brug: "Overskrifter og tal" },
  { token: "ink-2", brug: "Brødtekst" },
  { token: "ink-3", brug: "Hjælpetekst, enheder" },
  { token: "line", brug: "Skillelinjer (pynt)" },
  { token: "line-strong", brug: "Feltkanter (3:1)" },
  { token: "accent", brug: "Handlinger, links, dobbeltstreg" },
  { token: "accent-soft", brug: "Valgt tilstand" },
  { token: "good", brug: "Positivt resultat" },
  { token: "warn", brug: "Advarsel" },
  { token: "bad", brug: "Fejl" },
];

const typer: Array<[string, string, string]> = [
  ["Sidetitel (H1)", "text-[1.75rem] sm:text-4xl font-bold", "28 / 36 px"],
  ["Sektion (H2)", "text-lg sm:text-xl font-semibold", "19 / 21 px"],
  ["Brødtekst", "text-base", "17 px"],
  ["Label", "text-[0.9375rem] font-medium", "16 px"],
  ["Hjælpetekst", "text-sm", "15 px"],
];

export default function DesignSystemPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-[1.75rem] font-bold tracking-tight text-ink sm:text-4xl">Designsystem</h1>
      <p className="mt-2 max-w-2xl text-ink-2">
        Tokens og komponenter for MinBeregner. Beslutningerne og begrundelserne står i{" "}
        <code>docs/design-system.md</code>. Skift tema i headeren for at se mørk tilstand.
      </p>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold text-ink">Farver</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {farver.map((f) => (
            <li key={f.token} className="flex items-center gap-3">
              <span
                className={`h-12 w-12 shrink-0 rounded-md ${f.border ? "border border-line" : ""}`}
                style={{ background: `var(--color-${f.token})` }}
              />
              <span>
                <code className="text-sm text-ink">{f.token}</code>
                <span className="block text-sm text-ink-3">{f.brug}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold text-ink">Typografi</h2>
        <p className="mb-4 text-ink-2">Platformens egen systemfont. Ingen webfont, ingen ekstra request.</p>
        <dl className="divide-y divide-line border-y border-line">
          {typer.map(([navn, klasse, str]) => (
            <div key={navn} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
              <dt className={`${klasse} text-ink`}>{navn}</dt>
              <dd className="text-sm text-ink-3">{str}</dd>
            </div>
          ))}
        </dl>
      </section>

      <DesignSystemShowcase />

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold text-ink">Tabel</h2>
        <ResponsiveTable
          caption="Eksempel: WHO's BMI-kategorier for voksne"
          columns={[
            { key: "bmi", header: "BMI" },
            { key: "kategori", header: "Kategori" },
          ]}
          rows={[
            { bmi: "Under 18,5", kategori: "Undervægt" },
            { bmi: "18,5 - 24,9", kategori: "Normalvægt" },
            { bmi: "25,0 - 29,9", kategori: "Overvægt" },
          ]}
        />
        <p className="mt-2 text-sm text-ink-3">Under 480 px bliver hver række til et lille kort. Brede taltabeller bruger mode=&quot;scroll&quot;.</p>
      </section>

      <NextCalculations
        items={[
          { href: "/barselsplanlaegger", title: "Barselsplanlægger", description: "Fordel ugerne mellem jer" },
          { href: "/boernepenge", title: "Børnepenge", description: "Se børne- og ungeydelsen" },
          { href: "/loen-efter-skat", title: "Løn efter skat", description: "Sammenlign med din normale løn" },
        ]}
      />

      <div className="mt-10 border-t border-line">
        <ContentSection title="Sammenklappet fagindhold">
          <p>Lang tekst, tabeller og FAQ ligger i &lt;details&gt;. Indholdet står stadig i HTML&apos;en.</p>
        </ContentSection>
      </div>

      <SourcesNote verifiedAt="2026-09-26" items={[{ label: "Borger.dk: lønmodtager på barsel", url: "https://www.borger.dk" }]} />
    </div>
  );
}
