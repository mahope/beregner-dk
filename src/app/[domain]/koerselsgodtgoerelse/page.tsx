import Link from "next/link";
import KoerselsgodtgoerelseBeregner from "@/components/KoerselsgodtgoerelseBeregner";
import TimeTrackTipBox from "@/components/TimeTrackTipBox";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection, formatVerifiedAt } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { eksempelTabel, standardAar } from "@/lib/koerselsgodtgoerelse";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getPageData } from "@/lib/page-data";
import { AKTIVE_SATSER, AKTIVT_SATS_AAR } from "@/lib/satser";
import { KOERSEL_AAR, KOERSELSGODTGOERELSE, koerselSats } from "@/lib/satser-koerselsgodtgoerelse";

export async function generateMetadata() {
  return generatePageMetadata("koerselsgodtgoerelse");
}

/** Kørselsfradrag rates in force today, quoted below. */
const FRADRAG = AKTIVE_SATSER.skat;

const kr2 = (v: number) => v.toLocaleString("da-DK", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const kr = (v: number) => Math.round(v).toLocaleString("da-DK");
const th = "border border-line p-3 text-left font-semibold";
const td = "border border-line p-3 tabular-nums";

function ScrollTabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1)
    <div className="mb-scroll-x not-prose mt-4" role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}

export default async function KoerselsgodtgoerelsePage() {
  const domainConfig = await getCurrentDomainConfig();
  // Danish only (daOnly in calculator-list); other domains 404 in the proxy.
  const pageData = getPageData("koerselsgodtgoerelse", "da")!;
  const [aar1, aar2] = KOERSEL_AAR;
  const s1 = koerselSats(aar1);
  const s2 = koerselSats(aar2);
  const nu = standardAar();
  const sNu = koerselSats(nu);
  const graense = KOERSELSGODTGOERELSE.kmGraense.toLocaleString("da-DK");
  const eks1 = eksempelTabel(aar1);
  const eks2 = eksempelTabel(aar2);
  const dage = KOERSELSGODTGOERELSE.hjemArbejdeDage;
  const fradragFra = FRADRAG.koerselBundgraense + 1;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/koerselsgodtgoerelse`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: pageData.title, href: "/koerselsgodtgoerelse" },
            ]}
          />
        }
        title={pageData.title}
        intro={
          <>
            Statens takst i {nu}: {kr2(sNu.bilHoej)} kr. pr. km op til {graense} km og {kr2(sNu.bilLav)} kr. derover. Se beløbet pr. tur, måned og år.
          </>
        }
        next={[
          { href: "/befordringsfradrag", title: "Kørselsfradrag", description: "Fradrag for turen mellem hjem og arbejde, når du ikke får godtgørelse" },
          { href: "/afstand-mellem-adresser", title: "Afstand mellem adresser", description: "Find antal km for turen, før du skriver kørselsregnskab" },
          { href: "/braendstof", title: "Brændstofberegner", description: "Se hvad turen reelt koster i benzin, diesel eller strøm" },
        ]}
        content={
          <>
            <ContentSection title={`Statens takster for kørsel ${aar1} og ${aar2}`} defaultOpen>
              <p>
                Skatterådet fastsætter hvert år de satser, din arbejdsgiver højst må betale skattefrit pr. km. Satserne for {aar2} blev offentliggjort {formatVerifiedAt(KOERSELSGODTGOERELSE.pressDate)}.
              </p>
              <ScrollTabel label="Satser for skattefri kørselsgodtgørelse">
                <table className="w-full min-w-[28rem] border-collapse text-[0.9375rem]">
                  <caption className="sr-only">Satser for skattefri kørselsgodtgørelse, kr. pr. km</caption>
                  <thead>
                    <tr className="bg-surface-2">
                      <th className={th}>Kørsel</th>
                      <th className={th}>{aar1}</th>
                      <th className={th}>{aar2}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-line p-3">Egen bil eller motorcykel, de første {graense} km om året</td>
                      <td className={td}>{kr2(s1.bilHoej)} kr.</td>
                      <td className={td}>{kr2(s2.bilHoej)} kr.</td>
                    </tr>
                    <tr>
                      <td className="border border-line p-3">Egen bil eller motorcykel, over {graense} km om året</td>
                      <td className={td}>{kr2(s1.bilLav)} kr.</td>
                      <td className={td}>{kr2(s2.bilLav)} kr.</td>
                    </tr>
                    <tr>
                      <td className="border border-line p-3">Egen cykel, knallert eller EU-knallert</td>
                      <td className={td}>{kr2(s1.cykel)} kr.</td>
                      <td className={td}>{kr2(s2.cykel)} kr.</td>
                    </tr>
                  </tbody>
                </table>
              </ScrollTabel>
              <p className="mt-4">
                Grænsen på {graense} km gælder <strong>pr. arbejdsgiver pr. kalenderår</strong>. Har du to arbejdsgivere, har hver sin grænse. Den høje sats dækker bilens faste og variable udgifter og værditab, og den lave sats svarer til kørselsfradragets sats for {fradragFra}-{FRADRAG.koerselHoejGraense} km om dagen.
              </p>
            </ContentSection>

            <ContentSection title="Kørselsgodtgørelse eller kørselsfradrag?" defaultOpen>
              <p>
                <strong>Kort svar:</strong> Godtgørelse er skattefri penge fra arbejdsgiveren for kørsel <em>i arbejdet</em>. Fradrag er et fradrag i din skat for turen <em>til og fra arbejde</em>. Du får aldrig begge dele for den samme kørsel.
              </p>
              <ScrollTabel label="Forskellen på kørselsgodtgørelse og kørselsfradrag">
                <table className="w-full min-w-[30rem] border-collapse text-[0.9375rem]">
                  <thead>
                    <tr className="bg-surface-2">
                      <th className={th}> </th>
                      <th className={th}>Kørselsgodtgørelse</th>
                      <th className={th}>Kørselsfradrag</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-line p-3 font-medium">Hvem betaler</td>
                      <td className="border border-line p-3">Arbejdsgiveren udbetaler pengene</td>
                      <td className="border border-line p-3">Du betaler mindre i skat</td>
                    </tr>
                    <tr>
                      <td className="border border-line p-3 font-medium">Hvilken kørsel</td>
                      <td className="border border-line p-3">Erhvervsmæssig kørsel i egen bil, på MC eller cykel</td>
                      <td className="border border-line p-3">Hjem og fast arbejdsplads, over {FRADRAG.koerselBundgraense} km om dagen, uanset transportmiddel</td>
                    </tr>
                    <tr>
                      <td className="border border-line p-3 font-medium">Værdi pr. km</td>
                      <td className="border border-line p-3">Hele satsen, {kr2(sNu.bilHoej)} kr. i {nu}, skattefrit</td>
                      <td className="border border-line p-3">Kun fradragsværdien: en del af satsen kommer tilbage som lavere skat</td>
                    </tr>
                    <tr>
                      <td className="border border-line p-3 font-medium">Sådan får du det</td>
                      <td className="border border-line p-3">Kørselsregnskab til arbejdsgiveren</td>
                      <td className="border border-line p-3">Forskudsopgørelsen hos Skattestyrelsen</td>
                    </tr>
                  </tbody>
                </table>
              </ScrollTabel>
              <p className="mt-4">
                I {AKTIVT_SATS_AAR} er kørselsfradraget{AKTIVT_SATS_AAR === 2026 && " midlertidigt forhøjet til"} {kr2(FRADRAG.koerselSatsLav)} kr. pr. km for {fradragFra}-{FRADRAG.koerselHoejGraense} km{AKTIVT_SATS_AAR === 2026 && ", men forhøjelsen gælder ikke godtgørelsen"}. Regn dit fradrag ud på{" "}
                <Link href="/befordringsfradrag" className="font-medium text-accent underline underline-offset-2">
                  befordringsfradrag
                </Link>
                .
              </p>
            </ContentSection>

            <ContentSection title={`Eksempler: godtgørelse ved ${kr(eks1[0].km)} til ${kr(eks1[eks1.length - 1].km)} km om året`}>
              <p>Sådan bliver den skattefri godtgørelse for bil og motorcykel, hvis du starter fra januar hos samme arbejdsgiver.</p>
              <ScrollTabel label="Kørselsgodtgørelse pr. år ved forskellige km">
                <table className="w-full min-w-[22rem] border-collapse text-[0.9375rem]">
                  <thead>
                    <tr className="bg-surface-2">
                      <th className={th}>Km om året</th>
                      <th className={th}>{aar1}</th>
                      <th className={th}>{aar2}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eks1.map((r, i) => (
                      <tr key={r.km}>
                        <td className={td}>{kr(r.km)} km</td>
                        <td className={td}>{kr(r.iAlt)} kr.</td>
                        <td className={td}>{kr(eks2[i].iAlt)} kr.</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollTabel>
            </ContentSection>

            <ContentSection title="Hvad er erhvervsmæssig kørsel?">
              <p>Du kan kun få skattefri godtgørelse for kørsel, der er en del af arbejdet:</p>
              <ul>
                <li>kørsel mellem to arbejdspladser for den samme arbejdsgiver, fx ud til kunder,</li>
                <li>kørsel inden for den samme arbejdsplads, fx på et stort område,</li>
                <li>kørsel mellem hjem og en midlertidig arbejdsplads i højst {dage} dage inden for {KOERSELSGODTGOERELSE.hjemArbejdeMaaneder} måneder ({dage}-dages-reglen).</li>
              </ul>
              <p>Den daglige tur mellem hjem og din faste arbejdsplads er ikke erhvervsmæssig. Den giver i stedet kørselsfradrag.</p>
            </ContentSection>

            <ContentSection title="Krav til kørselsregnskabet">
              <p>Godtgørelsen skal regnes ud fra de kilometer, du faktisk har kørt. Arbejdsgiveren skal kontrollere et kørselsregnskab med:</p>
              <ul>
                <li>dato for kørslen og formålet med turen,</li>
                <li>start og slut på turen og eventuelle mellemstop,</li>
                <li>antal kørte km og den sats, der er brugt,</li>
                <li>beregningen af beløbet.</li>
              </ul>
              <p>Får du et fast beløb hver måned uanset kørsel, er det almindelig skattepligtig løn. Det samme gælder, hvis lønnen sættes ned mod at du får godtgørelse.</p>
            </ContentSection>

            <ContentSection title="Når arbejdsgiveren betaler mere eller mindre end taksten">
              <p>
                Betaler arbejdsgiveren <strong>mere</strong> end statens takst, bliver hele godtgørelsen skattepligtig, medmindre den del, der ligger over taksten, beskattes som løn. Betaler arbejdsgiveren <strong>mindre</strong>, er godtgørelsen stadig skattefri.
              </p>
              <p>
                Bro, færge, motorvejsafgift og parkering er ikke dækket af kilometertaksten. Dem kan arbejdsgiveren betale som udlæg efter regning.
              </p>
            </ContentSection>

            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/koerselsgodtgoerelse" />
          </>
        }
        sources={{
          verifiedAt: KOERSELSGODTGOERELSE.verifiedAt,
          items: [
            { label: "Skattestyrelsen (skat.dk): kørselsgodtgørelse, skattepligtig og skattefri", url: KOERSELSGODTGOERELSE.source },
            { label: `Skattestyrelsen: Skatterådet fastsætter satser for kørsel i ${aar2}`, url: KOERSELSGODTGOERELSE.sourcePress },
            { label: "Skatteministeriet: satser og beløbsgrænser i ligningsloven", url: KOERSELSGODTGOERELSE.sourceLaw },
          ],
        }}
      >
        <KoerselsgodtgoerelseBeregner />
        <div className="mt-8">
          <TimeTrackTipBox tip="koerselsgodtgoerelse" locale={domainConfig.locale} />
        </div>
      </CalculatorShell>
    </>
  );
}
