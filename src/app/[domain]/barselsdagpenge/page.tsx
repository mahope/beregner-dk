import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { AARSTAL_OVERGANG } from "@/lib/aarstal-overgang";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { foreloebigMarkering, satserFor, valgbareAar } from "@/lib/satser";
import { ForeloebigSats } from "@/components/ui";
import { beregnBarselsdagpenge } from "@/lib/barselsdagpenge";
import { estimerNettoMaaned } from "@/lib/barsel/netto";
import Link from "next/link";
import BarselBeregner, { BarselPartnere } from "@/components/BarselBeregner";
import FAQ from "@/components/FAQ";
import { CalculatorShell, ContentSection, FaqSection, SourcesNote } from "@/components/shell/CalculatorShell";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import { AarIndhold } from "@/components/AarIndhold";
import { AarTitel } from "@/components/AarSide";

/** The non-Danish branch is frozen on master's 2026 rendering. */
const BARSEL_FROSSEN = satserFor(2026).barsel;

/** Copy for one rate year. */
function Indhold({ aar }: { aar: number }) {
  const BARSEL_VIST = satserFor(aar).barsel;
  const AM_BIDRAG = satserFor(aar).skat.amBidrag;
  const maksPerMaaned = (BARSEL_VIST.maxWeeklyRate * 52) / 12;
  const timebaseretPerMaaned = (BARSEL_VIST.maxHourlyRate * BARSEL_VIST.fullTimeHours * 52) / 12;
  const maksNetto = estimerNettoMaaned({ loen: 0, ydelse: maksPerMaaned, aar });
  const maksNettoKirke = estimerNettoMaaned({ loen: 0, ydelse: maksPerMaaned, kirkeskat: true, aar });
  // Lowest gross monthly pay (full time) where the after-AM hourly pay reaches the cap, rounded to 50 kr.
  const loenForMaksSats =
    Math.ceil(
      (BARSEL_VIST.maxHourlyRate / (1 - AM_BIDRAG)) * BARSEL_VIST.fullTimeHours * 52 / 12 / 50,
    ) * 50;
  const loenRaekker = [20000, 25000, 30000, 40000].map((loen) => {
    const r = beregnBarselsdagpenge({ monthlyIncome: loen, weeklyHours: BARSEL_VIST.fullTimeHours, weeks: BARSEL_VIST.defaultWeeks, aar })!;
    return { loen, ugesats: r.weeklyRate, nettoMaaned: r.monthlyAfterTax, erMaks: r.weeklyRate >= BARSEL_VIST.maxWeeklyRate };
  });
  const satsRækker = [4000, 4500, BARSEL_VIST.maxWeeklyRate].map((uge) => {
    const prMaaned = (uge * 52) / 12;
    const n = estimerNettoMaaned({ loen: 0, ydelse: prMaaned, aar });
    return {
      uge,
      prMaaned,
      netto: n.netto,
      skat: n.skat,
      skattepct: prMaaned > 0 ? (n.skat / prMaaned) * 100 : 0,
      erMaks: uge === BARSEL_VIST.maxWeeklyRate,
    };
  });

  return (
    <>
                    <ContentSection title={`Barselsdagpenge sats ${aar}`}>
                    <ForeloebigSats aar={aar} felter={["barsel.maxWeeklyRate", "barsel.maxHourlyRate", "barsel.selfEmployedProfitForMaxRate"]} />
                    <p>
                      Den højeste sats for barselsdagpenge i {aar} er <strong>{kr(BARSEL_VIST.maxWeeklyRate)} om ugen før skat</strong> ved {BARSEL_VIST.fullTimeHours} timer, svarende til {BARSEL_VIST.maxHourlyRate.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr. i timen. Satsen er den samme for mor, far og medmor. Din egen sats er din timeløn efter AM-bidrag gange din ugentlige arbejdstid, men aldrig mere end maksimum.
                    </p>
                    <p>
                      Som lønmodtager på fuld tid rammer du maksimum ved en bruttoløn på ca. {kr(loenForMaksSats)} om måneden. Tjener du mindre, får du din egen løn efter AM-bidrag, og tjener du mere, får du stadig kun maksimum.
                    </p>
                    {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
                    <div className="mb-scroll-x not-prose mt-4" role="region" aria-label="Tabel" tabIndex={0}><table className="w-full min-w-[30rem] border-collapse text-[0.9375rem]">
                      <caption className="sr-only">Barselsdagpenge pr. uge og måned ved forskellig løn</caption>
                      <thead>
                        <tr className="bg-surface-2">
                          <th className="border border-line p-3 text-left">Løn pr. måned (fuldtid)</th>
                          <th className="border border-line p-3 text-left">Barselsdagpenge pr. uge</th>
                          <th className="border border-line p-3 text-left">Pr. måned efter skat (skøn)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {loenRaekker.map((r) => (
                          <tr key={r.loen} className={r.erMaks ? "font-semibold" : undefined}>
                            <td className="border border-line p-3">{kr(r.loen)}</td>
                            <td className="border border-line p-3">{kr(r.ugesats)}{r.erMaks ? " (maks)" : ""}</td>
                            <td className="border border-line p-3">{kr(r.nettoMaaned)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>
                    <p className="mt-4 text-sm">
                      Kilde: <a href={BARSEL_VIST.source} className="underline">Borger.dk, lønmodtager på barsel</a>, verificeret {BARSEL_VIST.verifiedAt}. Beløbene efter skat er et skøn.
                    </p>
      </ContentSection>
                    <ContentSection title="Barselsdagpenge efter skat: hvad får du på konto?">
                    <p>
                      Får du fuld løn under barslen, får du ikke samtidig barselsdagpenge på din konto.
                      Når lønnen stopper, kan du søge hos Udbetaling Danmark. Ugesatsen er <strong>før skat</strong> og kan beregnes sådan ved fuld orlov på fuld tid:
                    </p>
                    <p className="font-semibold text-ink">
                      {BARSEL_VIST.maxHourlyRate.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr. × {BARSEL_VIST.fullTimeHours} timer = {Math.round(BARSEL_VIST.maxHourlyRate * BARSEL_VIST.fullTimeHours).toLocaleString("da-DK")} kr. om ugen
                    </p>
                    <p className="font-semibold text-ink">
                      {Math.round(BARSEL_VIST.maxWeeklyRate).toLocaleString("da-DK")} kr. × 52 uger ÷ 12 måneder = {Math.round(maksPerMaaned).toLocaleString("da-DK")} kr. om måneden før skat
                    </p>
                    <p>
                      Timesatsen er afrundet til øre. Derfor giver {BARSEL_VIST.maxHourlyRate.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kr. × {BARSEL_VIST.fullTimeHours} timer × 52 ÷ 12 et gennemsnit på {Math.round(timebaseretPerMaaned).toLocaleString("da-DK")} kr., en forskel på under én krone.
                    </p>
                    <h3>Hvorfor varierer beløbet fra måned til måned?</h3>
                    <p>
                      Månedstallet er et gennemsnit. Ved fuld orlov på højeste sats giver fire hele uger{" "}
                      <strong>{kr(4 * BARSEL_VIST.maxWeeklyRate)}</strong> før skat og fem hele uger{" "}
                      <strong>{kr(5 * BARSEL_VIST.maxWeeklyRate)}</strong> Tjek perioden i dit udbetalingsbrev,
                      før du sammenligner beløbet med dit budget.
                    </p>
                    <p className="text-sm">
                      Se <a href={BARSEL_VIST.source} className="underline">udbetalingsperioderne på borger.dk</a>
                      {aar === 2027 && <> og <a href="https://www.bm.dk/satser/satser-for-2027/barselsdagpenge" className="underline">satsen fra 4. januar 2027 hos Beskæftigelsesministeriet</a></>}
                      {" "}(hentet 20. december 2026).
                    </p>
                    <h3>Så meget er der tilbage efter skat</h3>
                    {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
                    <div className="mb-scroll-x not-prose mt-4" role="region" aria-label="Tabel" tabIndex={0}><table className="w-full min-w-[30rem] border-collapse text-[0.9375rem]">
                      <thead>
                        <tr className="bg-surface-2">
                          <th className="border border-line p-3 text-left">Sats pr. uge</th>
                          <th className="border border-line p-3 text-left">Før skat pr. måned</th>
                          <th className="border border-line p-3 text-left">Skat pr. måned</th>
                          <th className="border border-line p-3 text-left">Efter skat pr. måned</th>
                        </tr>
                      </thead>
                      <tbody>
                        {satsRækker.map((r) => (
                          <tr key={r.uge} className={r.erMaks ? "font-semibold" : undefined}>
                            <td className="border border-line p-3">
                              {r.uge.toLocaleString("da-DK")} kr.{r.erMaks ? " (maks)" : ""}
                            </td>
                            <td className="border border-line p-3">{Math.round(r.prMaaned).toLocaleString("da-DK")} kr.</td>
                            <td className="border border-line p-3">
                              {Math.round(r.skat).toLocaleString("da-DK")} kr. ({r.skattepct.toLocaleString("da-DK", { maximumFractionDigits: 1 })} %)
                            </td>
                            <td className="border border-line p-3">{Math.round(r.netto).toLocaleString("da-DK")} kr.</td>
                          </tr>
                        ))}
                      </tbody>
                    </table></div>
                    <p className="mt-4">
                      Ved makssatsen er det altså ca. {Math.round(maksNetto.netto).toLocaleString("da-DK")} kr. om måneden, du har tilbage — <strong>{Math.round(maksNetto.skat).toLocaleString("da-DK")} kr.</strong> går til skat. Er du også kirkemedlem, bliver det ca. {Math.round(maksNettoKirke.netto).toLocaleString("da-DK")} kr.
                    </p>
                    <p>
                      <strong>Barselsdagpenge er ikke AM-bidragspligtig.</strong> Du skal derfor ikke trække 8 % fra af ydelsen, sådan som du gør ved løn — kun af løn. Ydelsen er skattepligtig personlig indkomst, og beskæftigelsesfradraget gælder din løn, ikke dagpengen.
                    </p>
                    <p>
                      Tallene er <strong>vejledende</strong>: de regner på den gennemsnitlige kommuneskat for {aar}, uden kirkeskat, og de forudsætter at dagpengen er din eneste indkomst hele året. Er du under 58 år, har en højere løn ved siden af, eller bor i en kommune med højere eller lavere skat, ændrer det beløbet. Vil du se dit eget tal, kan du regne det videre på <Link href="/loen-efter-skat" className="font-medium underline">løn efter skat</Link>.
                    </p>
                    <p className="text-sm">
                      Satser: <a href={BARSEL_VIST.source} className="underline">Borger.dk, lønmodtager på barsel</a>, verificeret {BARSEL_VIST.verifiedAt}. Skatteberegningen er den samme model som <Link href="/barselsplanlaegger" className="font-medium underline">barselsplanlæggeren</Link> bruger.
                    </p>
      </ContentSection>
                    <ContentSection title="Om barselsdagpenge: regler, perioder og frister">
                    <p>
                      <strong>Barselsdagpenge</strong> er en offentlig ydelse fra Udbetaling Danmark. Den kan erstatte løn, når du holder pause fra arbejdet for at være sammen med dit barn.
                    </p>
                    <h3>Hvem har ret til barselsdagpenge?</h3>
                    <p>Som lønmodtager skal du opfylde disse krav:</p>
                    <ul className="list-disc pl-6 space-y-2">
                      <li>Være ansat på den første dag i orloven eller dagen før</li>
                      <li>Have arbejdet mindst {BARSEL_VIST.employmentHours} timer inden for de seneste {BARSEL_VIST.employmentMonths} hele måneder</li>
                      <li>Have arbejdet mindst {BARSEL_VIST.monthlyHoursThreshold} timer om måneden i mindst {BARSEL_VIST.monthsWithMonthlyHours} af de {BARSEL_VIST.employmentMonths} måneder</li>
                      <li>Være sammen med dit barn dagligt</li>
                    </ul>
                    <h3>Selvstændige og ledige</h3>
                    <ul className="list-disc pl-6 space-y-2">
                      <li>
                        <strong>Selvstændig:</strong> Satsen bygger på virksomhedens overskud, og du skal have drevet virksomhed i mindst halvdelen af en normal arbejdsuge i mindst 6 af de seneste 12 måneder. Fuld sats kræver et årligt overskud på ca. {kr(BARSEL_VIST.selfEmployedProfitForMaxRate)} Øremærkningen af uger gælder ikke selvstændige. Kilde: <a href={BARSEL_VIST.sourceSelfEmployed} className="underline">Borger.dk, selvstændig på barsel</a>.
                      </li>
                      <li>
                        <strong>Ledig:</strong> Er du medlem af en a-kasse og ville have været berettiget til dagpenge, får du barselsdagpenge med samme sats som dine <Link href="/dagpenge" className="font-medium underline">dagpenge</Link>, dog højst {kr(BARSEL_VIST.maxWeeklyRate)} om ugen. Meld fraværet til din a-kasse. Er du i tvivl om beløbet, så læs <Link href="/blog/dagpenge-saadan-finder-du-din-sats" className="underline">sådan finder du din dagpengesats</Link>. Kilde: <a href={BARSEL_VIST.sourceUnemployed} className="underline">Borger.dk, ledig på barsel</a>.
                      </li>
                      <li>
                        <strong>Studerende:</strong> SU alene giver ikke ret til barselsdagpenge. Du kan i stedet få SU-fødselsstøtte. Se <Link href="/su" className="font-medium underline">SU-beregneren</Link>.
                      </li>
                    </ul>
                    <p className="mt-2 text-sm">Reglerne for selvstændige og ledige er gennemgået {BARSEL_VIST.sourcesVerifiedAt}. Beregneren ovenfor regner for dem med overskuddet eller dagpengene som grundlag, og tallet er et skøn.</p>
                    <h3>Løn under barsel</h3>
                    <p>
                      Om du får løn under barsel, afgøres af din overenskomst eller kontrakt, ikke af barselsloven. Betaler arbejdsgiveren løn, får arbejdsgiveren barselsdagpengene som refusion, og du får lønnen i stedet. I beregneren kan du sætte, hvor mange uger arbejdsgiveren betaler, og få et gennemsnit for hele barslen. Tjek din overenskomst for antallet af uger.
                    </p>
                    <h3>Barselsoversigt {aar}</h3>
                    <p>Når forældrene bor sammen ved fødslen, har hver som udgangspunkt {BARSEL_VIST.afterBirthWeeks} uger med barselsdagpenge efter fødslen:</p>
                    {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
                    <div className="mb-scroll-x not-prose mt-4" role="region" aria-label="Tabel" tabIndex={0}><table className="w-full min-w-[30rem] border-collapse text-[0.9375rem]">
                      <thead>
                        <tr className="bg-surface-2">
                          <th className="border border-line p-3 text-left">Periode</th>
                          <th className="border border-line p-3 text-left">Mor</th>
                          <th className="border border-line p-3 text-left">Far/medmor</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="border border-line p-3">Før fødsel</td>
                          <td className="border border-line p-3">{BARSEL_VIST.motherBeforeBirthWeeks} uger</td>
                          <td className="border border-line p-3">-</td>
                        </tr>
                        <tr>
                          <td className="border border-line p-3">Ved fødsel</td>
                          <td className="border border-line p-3">{BARSEL_VIST.motherAtBirthWeeks} uger (kan ikke overdrages)</td>
                          <td className="border border-line p-3">{BARSEL_VIST.fatherAtBirthWeeks} uger i de første {BARSEL_VIST.firstTenWeeksAfterBirth} uger (kan fordeles fleksibelt efter aftale med arbejdsgiveren)</td>
                        </tr>
                        <tr>
                          <td className="border border-line p-3">Første {BARSEL_VIST.firstTenWeeksAfterBirth} uger efter fødsel</td>
                          <td className="border border-line p-3">{BARSEL_VIST.motherEarlyAfterBirthWeeks} uger</td>
                          <td className="border border-line p-3">-</td>
                        </tr>
                        <tr>
                          <td className="border border-line p-3">Øremærket til hver forælder</td>
                          <td className="border border-line p-3">{BARSEL_VIST.earmarkedWeeks} uger</td>
                          <td className="border border-line p-3">{BARSEL_VIST.earmarkedWeeks} uger</td>
                        </tr>
                        <tr>
                          <td className="border border-line p-3">Efter de første {BARSEL_VIST.firstTenWeeksAfterBirth} uger</td>
                          <td className="border border-line p-3">{BARSEL_VIST.motherLateTransferableWeeks} uger</td>
                          <td className="border border-line p-3">-</td>
                        </tr>
                        <tr>
                          <td className="border border-line p-3">Kan overdrages</td>
                          <td className="border border-line p-3">{BARSEL_VIST.motherEarlyAfterBirthWeeks} + {BARSEL_VIST.motherLateTransferableWeeks} uger under særlige betingelser</td>
                          <td className="border border-line p-3">{BARSEL_VIST.maxTransferableWeeks} uger</td>
                        </tr>
                      </tbody>
                    </table></div>
                    <p className="mt-4">Far/medmor kan fordele de {BARSEL_VIST.fatherAtBirthWeeks} uger fleksibelt inden for de første {BARSEL_VIST.firstTenWeeksAfterBirth} uger efter aftale med arbejdsgiveren. Overdragelse af de {BARSEL_VIST.motherEarlyAfterBirthWeeks} + {BARSEL_VIST.motherLateTransferableWeeks} uger for mor og de {BARSEL_VIST.maxTransferableWeeks} uger for far/medmor sker under nærmere betingelser og som udgangspunkt inden for barnets første år.</p>
                    <h3>Ansøgningsfrist</h3>
                    <ul className="list-disc pl-6 space-y-2">
                      <li>Får du løn under barsel, skal du som udgangspunkt søge senest {BARSEL_VIST.applicationDeadlineWeeks} uger efter, at lønnen stopper.</li>
                      <li>Hvis mor ikke får løn og holder mindst {BARSEL_VIST.motherBeforeBirthWeeks} uger før fødslen, er fristen {BARSEL_VIST.applicationDeadlineWeeks} uger efter fødslen.</li>
                      <li>Far/medmor skal søge senest {BARSEL_VIST.applicationDeadlineWeeks} uger efter første orlovsdag.</li>
                      <li>En for sen ansøgning giver som udgangspunkt først ydelse fra den dag, Udbetaling Danmark modtager ansøgningen.</li>
                    </ul>
                    <h3>Sådan søger du barselsdagpenge</h3>
                    <ol className="list-decimal pl-6 space-y-2">
                      <li>Giv din arbejdsgiver besked om orloven inden for fristerne i barselsloven. Mor varsler senest 3 måneder før forventet fødsel. <Link href="/barselsplanlaegger" className="font-medium underline">Barselsplanlæggeren</Link> regner datoerne ud for jer.</li>
                      <li>Søg Udbetaling Danmark via Borger.dk, så snart orloven er aftalt, og inden fristerne ovenfor (som udgangspunkt {BARSEL_VIST.applicationDeadlineWeeks} uger efter fødslen eller første orlovsdag).</li>
                      <li>Er du ledig, skal du også melde fraværet til din a-kasse. Er du selvstændig, skal du dokumentere dit overskud.</li>
                      <li>Udbetaling Danmark oplyser normalt, at du får svar inden for {BARSEL_VIST.applicationProcessingDays} hverdage. Pengene udbetales sidste torsdag i måneden.</li>
                    </ol>
                    <p className="mt-4">
                      Skal du bruge tal fra andre ydelser, kan du også prøve <Link href="/dagpenge" className="font-medium underline">dagpengeberegneren</Link> (a-dagpenge som ledig) og <Link href="/sygedagpenge" className="font-medium underline">sygedagpengeberegneren</Link>.
                    </p>
                    <p className="mt-4 text-sm">Kilde: <a href={BARSEL_VIST.source} className="underline">Borger.dk, lønmodtager på barsel</a>. Verificeret {BARSEL_VIST.verifiedAt}. Frister og varsler: <a href={BARSEL_VIST.sourceLaw} className="underline">barselsloven (Retsinformation)</a>.</p>
      </ContentSection>
                    <FaqSection items={getPageData("barselsdagpenge", "da", aar)!.faqItems} />
                    <div className="mt-8">
                      <BarselPartnere />
                    </div>
    </>
  );
}

/** Sources and check date for one rate year. */
function kilder(aar: number) {
  const BARSEL_VIST = satserFor(aar).barsel;
  return {
    verifiedAt: BARSEL_VIST.verifiedAt,
    items: [
      { label: "Borger.dk: lønmodtager på barsel (satser)", url: BARSEL_VIST.source },
      { label: "Borger.dk: selvstændig på barsel", url: BARSEL_VIST.sourceSelfEmployed },
      { label: "Borger.dk: ledig på barsel", url: BARSEL_VIST.sourceUnemployed },
      { label: "Barselsloven (Retsinformation)", url: BARSEL_VIST.sourceLaw },
    ],
  };
}

const kr = (value: number) => `${Math.round(value).toLocaleString("da-DK")} kr.`;

function Intro({ aar }: { aar: number }) {
  const maks = satserFor(aar).barsel.maxWeeklyRate;
  const aarstal = aar === AKTIVT_AAR ? AARSTAL_OVERGANG : String(aar);
  return (
    <>Skriv din løn, så får du din ugesats i {aarstal}. Højeste sats i {aar} er {kr(maks)}{foreloebigMarkering(aar, "barsel.maxWeeklyRate")} om ugen før skat.</>
  );
}

export async function generateMetadata() {
  return generatePageMetadata("barselsdagpenge");
}

export default async function BarselPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("barselsdagpenge", locale) || getPageData("barselsdagpenge", "da")!;

  if (locale === "da") {
    return (
      <>
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/barselsdagpenge`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <CalculatorShell
          breadcrumbs={<Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, label: <AarTitel slug="barselsdagpenge" locale={locale} />, href: "/barselsdagpenge" }]} />}
          title={<AarTitel slug="barselsdagpenge" locale={locale} />}
          intro={<AarIndhold>{(aar) => <Intro aar={aar} />}</AarIndhold>}
          next={[
            { href: "/barselsplanlaegger", title: "Barselsplanlægger", description: "Fordel ugerne mellem jer og se økonomien uge for uge" },
            { href: "/boernepenge", title: "Børnepenge", description: "Se børne- og ungeydelsen for jeres barn" },
            { href: "/loen-efter-skat", title: "Løn efter skat", description: "Sammenlign med din normale udbetaling" },
          ]}
          content={
            <>
              <p className="py-5 text-ink-2">
                Vil du have den korte version af reglerne, så læs{" "}
                <Link href="/blog/barsel-2026-regler-og-satser" className="font-medium text-accent underline underline-offset-2">guiden til barsel</Link>{" "}
                med sats, perioder, overdragelse og ansøgningsfrister.
              </p>
              <AarIndhold>{(aar) => <Indhold aar={aar} />}</AarIndhold>
              <RelatedCalculators current="/barselsdagpenge" />
            </>
          }
          sourcesNote={<AarIndhold>{(aar) => <SourcesNote {...kilder(aar)} />}</AarIndhold>}
        >
          <BarselBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
        </CalculatorShell>
      </>
    );
  }

  return (
    <div>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/barselsdagpenge`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, label: <AarTitel slug="barselsdagpenge" locale={locale} />, href: "/barselsdagpenge" }]} />

      <main className="container mx-auto px-4 py-8 max-w-4xl">

        <article>
          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {pageData.title}
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed">
              {pageData.description}
            </p>
          </header>

          <section className="mb-12">
            <BarselBeregner />
            <div className="mt-6">
              <BarselPartnere />
            </div>
          </section>

          <div className="mb-12 rounded-xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-800 dark:bg-blue-900/20">
            <p className="font-semibold text-blue-900 dark:text-blue-200">Vil du se den korte version af reglerne?</p>
            <p className="mt-2 text-blue-800 dark:text-blue-300">
              Læs <Link href="/blog/barsel-2026-regler-og-satser" className="font-medium underline">guiden til barsel</Link> med sats, perioder, overdragelse og ansøgningsfrister.
            </p>
            <p className="mt-2 text-blue-800 dark:text-blue-300">
              Skal I fordele ugerne? Brug <Link href="/barselsplanlaegger" className="font-medium underline">barselsplanlæggeren</Link> med kalender, økonomi og besked til arbejdsgiveren.
            </p>
            <p className="mt-3 text-xs text-blue-700 dark:text-blue-400">
              Kilde: <a href={BARSEL_FROSSEN.source} className="underline">Borger.dk</a>, verificeret {BARSEL_FROSSEN.verifiedAt}.
            </p>
          </div>




          <section className="mb-12">
            <FAQ items={pageData.faqItems} />
          </section>

          <section>
            <RelatedCalculators current="/barselsdagpenge" />
          </section>
        </article>
      </main>
    </div>
  );
}
