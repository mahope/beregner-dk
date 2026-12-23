import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { helligdagRaekker } from "@/lib/helligdage";
import {
  FLAGDAGE_SATS,
  KALENDER_AAR,
  MAANEDSNAVNE,
  SKOLEFERIE_SATS,
  flagdage,
  formatKalenderDato,
  formatPeriode,
  kalenderAar,
  kalenderFakta,
  skoleferier,
  ugedagNavn,
} from "@/lib/kalender";
import { iDagISidensTidszone } from "@/lib/lokal-dato";
import { shareImage } from "@/lib/share-image/url";
import { AarsOversigt, KalenderForklaring, MaanedTabel } from "./KalenderGitter";
import { KalenderVisning } from "./KalenderVisning";
import "./kalender-print.css";

export const KALENDER_STI = "/kalender";

export function kalenderAarSti(aar: number): string {
  return `${KALENDER_STI}/${aar}`;
}

/** Title and description per year. Both are checked for length in the tests. */
export function kalenderMetaTekst(aar: number): { title: string; description: string } {
  return {
    title: `Kalender ${aar} med ugenumre, helligdage og print`,
    description: `Kalender ${aar} med ugenumre, danske helligdage, flagdage og skoleferier. Se måned for måned, og print året eller en måned som PDF på A4.`,
  };
}

/**
 * Metadata for `/kalender/[aar]` and for `/kalender`. `/kalender` shows the
 * same calendar as a year page, so its canonical is that year page: one URL
 * per year collects the links, and `/kalender` never competes with it.
 */
export async function buildKalenderMetadata(aar: number): Promise<Metadata> {
  const { baseUrl, siteName, ogLocale, locale } = await getCurrentDomainConfig();
  if (locale !== "da") return { robots: { index: false, follow: false } };
  const { title, description } = kalenderMetaTekst(aar);
  const canonical = `${baseUrl}${kalenderAarSti(aar)}`;
  return {
    title: { absolute: title },
    description,
    keywords: [`kalender ${aar}`, `kalender ${aar} med ugenumre`, `ugenumre ${aar}`, `helligdage ${aar}`, `flagdage ${aar}`, `print kalender ${aar}`],
    openGraph: { title, description, url: canonical, type: "website", siteName, locale: ogLocale, images: shareImage(title, "/kalender") },
    twitter: { card: "summary_large_image", title, description, images: shareImage(title, "/kalender") },
    alternates: { canonical, languages: { "da-DK": canonical, "x-default": canonical } },
  };
}

const stort = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** FAQ for one year; every number is read from `kalenderFakta`, `flagdage` or `skoleferier`. */
export function kalenderFaq(aar: number): Array<{ question: string; answer: string }> {
  const f = kalenderFakta(aar);
  const paaske = f.paaskedag;
  const raekker = helligdagRaekker(aar, "da");
  const dato = (navn: string) => {
    const r = raekker.find((x) => x.navn === navn);
    return r ? `${ugedagNavn(r.iso)} ${formatKalenderDato(r.iso)}` : "";
  };
  const vinter = skoleferier(aar).find((s) => s.id === "vinterferie");
  return [
    {
      question: `Hvor mange uger er der i ${aar}?`,
      answer: `${aar} har ${f.isoUger} uger efter ISO 8601, som Danmark bruger. Uge 1 begynder mandag ${formatKalenderDato(f.uge1Mandag)}. 1. januar ${aar} er en ${f.foersteJanuarUgedag} og ligger i uge ${f.foersteJanuarUge.uge}${f.foersteJanuarUge.isoAar !== aar ? ` i ${f.foersteJanuarUge.isoAar}` : ""}.`,
    },
    {
      question: `Hvornår er påske ${aar}?`,
      answer: `Påskedag ${aar} er ${ugedagNavn(paaske)} ${formatKalenderDato(paaske)}. Skærtorsdag er ${dato("Skærtorsdag")}, langfredag ${dato("Langfredag")} og 2. påskedag ${dato("2. påskedag")}.`,
    },
    {
      question: `Hvor mange helligdage er der i ${aar}?`,
      answer: `${aar} har ${f.officielleHelligdage} officielle helligdage, og ${f.helligdagePaaHverdag} af dem falder på en hverdag. Grundlovsdag og juleaftensdag er ikke officielle helligdage, men mange har fri. Store bededag er afskaffet som helligdag.`,
    },
    {
      question: `Hvor mange arbejdsdage er der i ${aar}?`,
      answer: `${aar} har ${f.arbejdsdage} arbejdsdage, når weekender, helligdage, grundlovsdag, juleaftensdag og nytårsaften regnes som fridage.`,
    },
    ...(vinter
      ? [
          {
            question: `Hvornår er vinterferie ${aar}?`,
            answer: `I de fleste kommuner er vinterferien i uge ${vinter.uge}: ${formatPeriode(vinter.fra, vinter.til)}. Nogle kommuner holder den i uge ${SKOLEFERIE_SATS.vinterferieAlternativUge}, så tjek din kommunes ferieplan.`,
          },
        ]
      : []),
    {
      question: "Hvad er forskellen på en helligdag og en flagdag?",
      answer: `En helligdag er en kirkelig fridag. En flagdag er en dag, hvor staten flager, fx kongelige fødselsdage og befrielsesdagen. ${aar} har ${f.flagdage} officielle flagdage, og nogle af dem er også helligdage, fx påskedag og juledag.`,
    },
    {
      question: `Kan jeg printe kalenderen for ${aar}?`,
      answer: "Ja. Vælg «Print året» for hele året på én A4-side i liggende format, eller «Print måned» for den valgte måned på én side. Vælg «Gem som PDF» i printvinduet, hvis du vil have en PDF.",
    },
  ];
}

export async function KalenderSide({ aar }: { aar: number }) {
  const domainConfig = await getCurrentDomainConfig();
  if (domainConfig.locale !== "da") notFound();

  const maaneder = kalenderAar(aar);
  const f = kalenderFakta(aar);
  const faq = kalenderFaq(aar);
  const helligdage = helligdagRaekker(aar, "da");
  const flag = flagdage(aar);
  const ferier = skoleferier(aar);
  const sti = kalenderAarSti(aar);
  // The month view opens on the current month in the current year, and on
  // January in any other year. Read in Danish time on the server and passed
  // down, so the client's first render is the same as the HTML.
  const [iDagAar, iDagMaaned] = iDagISidensTidszone(new Date(), "da").split("-").map(Number);
  const startMaaned = iDagAar === aar ? iDagMaaned - 1 : 0;

  return (
    <div data-kalender-side="">
      <CalculatorSchema
        name={`Kalender ${aar}`}
        description={`Kalender ${aar} med ugenumre, danske helligdage, flagdage og skoleferier.`}
        url={`${domainConfig.baseUrl}${sti}`}
        category="UtilitiesApplication"
      />
      <FAQSchema items={faq} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: "Praktisk", href: "/kategori/praktisk" },
              { name: `Kalender ${aar}`, href: sti },
            ]}
          />
        }
        title={`Kalender ${aar} med ugenumre`}
        intro={`${aar} har ${f.isoUger} uger og ${f.officielleHelligdage} helligdage. Helligdage er røde, flagdage har en prik, og du kan printe året eller en måned.`}
        next={[
          { href: "/helligdage", title: "Helligdage i Danmark", description: "Alle helligdage med dato, ugedag og om du får fri" },
          { href: "/ugenummer", title: "Ugenummer", description: "Se hvilken uge en bestemt dato ligger i" },
          { href: "/dage-til", title: "Hvor mange dage er der til …?", description: "Nedtælling til jul, påske, ferier og helligdage" },
        ]}
        content={
          <>
            <ContentSection title={`Helligdage ${aar}`} defaultOpen>
              <ResponsiveTable
                caption={`Helligdage i ${aar}`}
                hideCaption
                columns={[
                  { key: "navn", header: "Helligdag" },
                  { key: "dato", header: "Dato" },
                  { key: "fri", header: "Fri på en hverdag?" },
                ]}
                rows={helligdage.map((r) => ({
                  navn: r.navn,
                  dato: `${stort(r.ugedag)} ${r.datoTekst}`,
                  fri: !r.officiel ? "Ikke officiel helligdag" : r.paaHverdag ? "Ja" : "Nej, weekend",
                }))}
              />
              <p>
                {f.helligdagePaaHverdag} af årets {f.officielleHelligdage} officielle helligdage falder på en hverdag, og året har {f.arbejdsdage} arbejdsdage. Se også <Link href="/helligdage">alle helligdage med nedtælling</Link> og <Link href="/arbejdsdage">arbejdsdage måned for måned</Link>.
              </p>
            </ContentSection>

            <ContentSection title={`Ugenumre ${aar}`}>
              <p>
                {aar} har {f.isoUger} uger. Uge 1 begynder mandag {formatKalenderDato(f.uge1Mandag)}, fordi uge 1 efter ISO 8601 er den uge, der har årets første torsdag. 1. januar {aar} er en {f.foersteJanuarUgedag} og hører til uge {f.foersteJanuarUge.uge}
                {f.foersteJanuarUge.isoAar !== aar ? ` i ${f.foersteJanuarUge.isoAar}` : ""}.
              </p>
              <p>
                Ugenummeret står til venstre i hver måned. Vil du slå en enkelt dato op, så brug <Link href="/ugenummer">ugenummer-beregneren</Link>.
              </p>
            </ContentSection>

            <ContentSection title={`Flagdage ${aar}`}>
              <p>Officielle flagdage, hvor statens bygninger flager med splitflag. Private må flage, men har ikke pligt til det.</p>
              <ResponsiveTable
                caption={`Officielle flagdage i ${aar}`}
                hideCaption
                columns={[
                  { key: "dato", header: "Dato" },
                  { key: "navn", header: "Flagdag" },
                ]}
                rowHeader={false}
                rows={flag.map((d) => ({
                  dato: `${stort(ugedagNavn(d.iso))} ${formatKalenderDato(d.iso, false)}`,
                  navn: d.note ? `${d.navn} (${d.note})` : d.navn,
                }))}
              />
            </ContentSection>

            <ContentSection title={`Skoleferier ${aar}`}>
              <p>
                <strong>Skoleferierne varierer fra kommune til kommune.</strong> Kun sommerferiens start står i folkeskoleloven. De andre datoer er den typiske uge, så tjek altid din egen kommunes ferieplan.
              </p>
              <ResponsiveTable
                caption={`Typiske skoleferier i ${aar}`}
                hideCaption
                columns={[
                  { key: "navn", header: "Ferie" },
                  { key: "periode", header: "Typisk periode" },
                  { key: "note", header: "Bemærk" },
                ]}
                rows={ferier.map((s) => ({
                  navn: s.uge ? `${s.navn} (uge ${s.uge})` : s.navn,
                  periode: stort(formatPeriode(s.fra, s.til)),
                  note: s.note,
                }))}
              />
              <p>
                Se nedtællingen til <Link href="/dage-til/vinterferien">vinterferien</Link>, <Link href="/dage-til/paaskeferien">påskeferien</Link>, <Link href="/dage-til/sommerferien">sommerferien</Link> og <Link href="/dage-til/efteraarsferien">efterårsferien</Link>.
              </p>
            </ContentSection>

            <ContentSection title="Sådan printer du kalenderen">
              <p>
                Tryk på «Print året» for hele {aar} på én A4-side i liggende format, eller vælg en måned og tryk «Print måned». I printvinduet kan du vælge «Gem som PDF». Hjemmesidens menu, knapper og tekst kommer ikke med på udskriften, kun kalenderen med ugenumre, helligdage og flagdage.
              </p>
            </ContentSection>

            <FaqSection items={faq} />
            <RelatedCalculators current="/kalender" />

            <nav aria-label="Andre år" className="mt-8 print:hidden">
              <h2 className="mb-3 text-lg font-semibold text-ink">Kalender for andre år</h2>
              <ul className="flex flex-wrap gap-2">
                {KALENDER_AAR.map((a) => (
                  <li key={a}>
                    <Link
                      href={kalenderAarSti(a)}
                      aria-current={a === aar ? "page" : undefined}
                      className={`inline-flex min-h-11 items-center rounded-md border px-4 font-medium ${a === aar ? "border-accent bg-accent-soft text-accent-ink" : "border-line-strong bg-surface text-ink hover:bg-surface-2"}`}
                    >
                      Kalender {a}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        }
        sources={{
          verifiedAt: FLAGDAGE_SATS.verifiedAt,
          items: [
            { label: "Justitsministeriet: Officielle flagdage", url: FLAGDAGE_SATS.source },
            { label: SKOLEFERIE_SATS.sourceLabel, url: SKOLEFERIE_SATS.source },
          ],
          note: "Helligdage, påske og ugenumre regnes efter faste regler: påsken efter den gregorianske påskeregel og ugerne efter ISO 8601.",
        }}
      >
        <KalenderVisning
          aar={aar}
          aarsOversigt={<AarsOversigt maaneder={maaneder} aar={aar} />}
          maaneder={maaneder.map((m) => (
            <MaanedTabel key={m.maaned} maaned={m} aar={aar} />
          ))}
          maanedsnavne={MAANEDSNAVNE}
          startMaaned={startMaaned}
          forklaring={<KalenderForklaring />}
        />
      </CalculatorShell>
    </div>
  );
}
