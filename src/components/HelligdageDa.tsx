import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import {
  HELLIGDAG_PATH,
  IKKE_OFFICIEL_KILDE,
  helligdagAntal,
  helligdagRaekker,
  naesteHelligdage,
  type HelligdagRad,
} from "@/lib/helligdage";
import {
  erKalenderAar,
  formatKalenderDato,
  helligdagePrimaertAar,
  kalenderStandardAar,
  ugedagNavn,
} from "@/lib/kalender";
import { DAGE_I_AARET_PATH } from "@/lib/dage-i-aaret";
import { getDomainConfigByLocale } from "@/lib/domain-config";
import { iDagISidensTidszone, parseIsoDato } from "@/lib/lokal-dato";

/*
 * The Danish `/helligdage` in the calculator shell. The year at the top is
 * `helligdagePrimaertAar` (next year from 1 October), and the other year
 * follows as its own section, so "helligdage 2027" and "helligdage 2026" both
 * have a table in the HTML. Every number comes from `helligdage.ts`.
 * The Swedish `/helgdagar` keeps the old layout in `Helligdag.tsx`.
 */


/** The two years the page shows: the primary one first. */
export function helligdageAar(nu: Date): { primaer: number; sekundaer: number } {
  const primaer = helligdagePrimaertAar(nu);
  const iAar = Number(iDagISidensTidszone(nu, "da").slice(0, 4));
  return { primaer, sekundaer: primaer === iAar ? iAar + 1 : iAar };
}

export function helligdageDaMetaTekst(nu: Date): { title: string; description: string } {
  const { primaer, sekundaer } = helligdageAar(nu);
  const { total } = helligdagAntal(primaer, "da");
  return {
    title: `Helligdage ${primaer}: alle ${total} med dato og ugedag`,
    description: `Helligdage ${primaer} og ${sekundaer} i Danmark med dato og ugedag. Se hvilke der giver en ekstra fridag, og hvornår påsken falder.`,
  };
}

function frirTekst(r: HelligdagRad): string {
  if (!r.officiel) return "Nej, ikke officiel helligdag";
  return r.paaHverdag ? "Ja" : "Nej, i weekenden";
}

function HelligdagTabel({ aar }: { aar: number }) {
  const raekker = helligdagRaekker(aar, "da");
  return (
    <ResponsiveTable
      caption={`Helligdage ${aar}`}
      hideCaption
      columns={[
        { key: "navn", header: "Helligdag" },
        { key: "dato", header: "Dato" },
        { key: "type", header: "Slags dato" },
        { key: "fri", header: "Ekstra fridag?" },
      ]}
      rows={raekker.map((r) => ({
        navn: r.dageTilSlug ? <Link href={`/dage-til/${r.dageTilSlug}`}>{r.navn}</Link> : r.navn,
        dato: `${r.ugedag} ${r.datoTekst}`,
        type: r.fast ? "Fast dato" : "Følger påsken",
        fri: frirTekst(r),
      }))}
    />
  );
}

export function helligdageDaFaq(primaer: number, sekundaer: number): Array<{ question: string; answer: string }> {
  const a = helligdagAntal(primaer, "da");
  const b = helligdagAntal(sekundaer, "da");
  const r = helligdagRaekker(primaer, "da");
  const dato = (navn: string) => {
    const x = r.find((y) => y.navn === navn);
    return x ? `${ugedagNavn(x.iso)} ${formatKalenderDato(x.iso)}` : "";
  };
  // Days after Easter Sunday, read from the computed dates.
  const paaskeIso = r.find((y) => y.navn === "Påskedag")?.iso;
  const efterPaaske = (navn: string) => {
    const x = r.find((y) => y.navn === navn);
    return x && paaskeIso ? Math.round((Date.parse(x.iso) - Date.parse(paaskeIso)) / 86_400_000) : 0;
  };
  return [
    {
      question: `Hvor mange helligdage er der i ${primaer}?`,
      answer: `${primaer} har ${a.total} officielle helligdage, og ${a.paaHverdag} af dem falder på en hverdag. I ${sekundaer} falder ${b.paaHverdag} af ${b.total} på en hverdag. Palmesøndag, påskedag og pinsedag er altid søndage.`,
    },
    {
      question: `Hvornår er påske ${primaer}?`,
      answer: `Påskedag ${primaer} er ${dato("Påskedag")}. Skærtorsdag er ${dato("Skærtorsdag")}, langfredag ${dato("Langfredag")} og 2. påskedag ${dato("2. påskedag")}. Påsken er den første søndag efter første fuldmåne efter forårsjævndøgn, så den falder mellem 22. marts og 25. april.`,
    },
    {
      question: `Hvornår er Kristi himmelfartsdag og pinse ${primaer}?`,
      answer: `Kristi himmelfartsdag er ${dato("Kristi himmelfartsdag")}, pinsedag ${dato("Pinsedag")} og 2. pinsedag ${dato("2. pinsedag")}. De ligger altid ${efterPaaske("Kristi himmelfartsdag")}, ${efterPaaske("Pinsedag")} og ${efterPaaske("2. pinsedag")} dage efter påskedag.`,
    },
    {
      question: "Er der fri for en helligdag, der falder i weekenden?",
      answer: "Nej. Falder en helligdag på en lørdag eller søndag, får du ikke en ekstra fridag i stedet. Året får til gengæld flere arbejdsdage.",
    },
    {
      question: "Er grundlovsdag og juleaftensdag helligdage?",
      answer: "Nej, ingen af dem er officielle helligdage. Mange har fri eller fri fra middag efter deres overenskomst eller kontrakt, men der er ingen lovfæstet ret til fri. Store bededag blev afskaffet som helligdag fra 2024.",
    },
  ];
}

export function HelligdageDa({ nu }: { nu: Date }) {
  const { primaer, sekundaer } = helligdageAar(nu);
  const antal = helligdagAntal(primaer, "da");
  // The next holidays count from today in Danish time, not the server clock.
  const iDag = parseIsoDato(iDagISidensTidszone(nu, "da")) ?? nu;
  const naeste = naesteHelligdage(iDag, "da", 3);
  const faq = helligdageDaFaq(primaer, sekundaer);
  const kalenderAar = erKalenderAar(primaer) ? primaer : kalenderStandardAar(nu);
  const foerste = naeste[0];

  return (
    <>
      <CalculatorSchema
        name={`Helligdage ${primaer} i Danmark`}
        description={`Helligdage ${primaer} og ${sekundaer} i Danmark med dato, ugedag og ekstra fridage.`}
        url={`${getDomainConfigByLocale("da").baseUrl}${HELLIGDAG_PATH.da}`}
        category="UtilitiesApplication"
      />
      <FAQSchema items={faq} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Hverdag", href: "/kategori/hverdag" },
              { name: "Helligdage i Danmark", href: "/helligdage" },
            ]}
          />
        }
        title={`Helligdage ${primaer} i Danmark`}
        intro={`${primaer} har ${antal.total} officielle helligdage, og ${antal.paaHverdag} af dem falder på en hverdag. Nederst står ${sekundaer}.`}
        next={[
          { href: `/kalender/${kalenderAar}`, title: `Kalender ${kalenderAar} med ugenumre`, description: "Hele året med helligdage og flagdage, klar til print" },
          { href: "/arbejdsdage", title: "Arbejdsdage på et år", description: "Hvor mange arbejdsdage hver måned har" },
          { href: "/dage-til", title: "Hvor mange dage er der til …?", description: "Nedtælling til påske, pinse, jul og ferier" },
        ]}
        content={
          <>
            <ContentSection title={`Helligdage ${sekundaer}`} defaultOpen>
              <p>
                {sekundaer} har {helligdagAntal(sekundaer, "da").total} officielle helligdage, og {helligdagAntal(sekundaer, "da").paaHverdag} af dem falder på en hverdag.
              </p>
              <HelligdagTabel aar={sekundaer} />
            </ContentSection>
            <ContentSection title="Faste og påskeafhængige helligdage">
              <p>
                De faste helligdage falder på samme dato hvert år: nytårsdag, juledag og 2. juledag. Grundlovsdag og juleaftensdag står med, fordi de fleste har fri, men de er ikke officielle helligdage.
              </p>
              <p>
                De øvrige følger påsken, som falder mellem 22. marts og 25. april. Palmesøndag, skærtorsdag, langfredag, påskedag, 2. påskedag, Kristi himmelfartsdag, pinsedag og 2. pinsedag ligger derfor på forskellige datoer fra år til år, men altid på den samme ugedag.
              </p>
            </ContentSection>
            <FaqSection items={faq} />
          </>
        }
        sources={{
          verifiedAt: IKKE_OFFICIEL_KILDE.verifiedAt,
          items: [{ label: "borger.dk: Lønmodtager og ferie (grundlovsdag og juleaftensdag)", url: IKKE_OFFICIEL_KILDE.source }],
          note: "Datoerne regnes af den gregorianske påskeregel og de faste datoer, så de dækker alle år.",
        }}
      >
        <div className="rounded-lg border border-line bg-surface p-4 sm:p-5">
          {foerste && (
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-ink">Næste helligdage</h2>
              <ul className="mt-2 divide-y divide-line">
                {naeste.map((r) => (
                  <li key={r.iso} className="flex items-baseline justify-between gap-3 py-2">
                    <span className="min-w-0">
                      <span className="font-medium text-ink">{r.navn}</span>{" "}
                      <span className="text-ink-3">
                        {r.ugedag.toLowerCase()} {r.datoTekst}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-ink-2">
                      {r.dageTil === 0 ? "i dag" : r.dageTil === 1 ? "om 1 dag" : `om ${r.dageTil} dage`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <h2 className="mb-2 text-lg font-semibold text-ink">Alle helligdage {primaer}</h2>
          <HelligdagTabel aar={primaer} />
          <p className="mt-3 text-[0.9375rem] text-ink-2">
            Se dem i en <Link href={`/kalender/${kalenderAar}`} className="text-accent underline underline-offset-2">kalender med ugenumre</Link>, find <Link href="/arbejdsdage" className="text-accent underline underline-offset-2">antal arbejdsdage</Link>, eller se <Link href={DAGE_I_AARET_PATH.da} className="text-accent underline underline-offset-2">hvor mange dage der er tilbage af året</Link>.
          </p>
        </div>
      </CalculatorShell>
    </>
  );
}

