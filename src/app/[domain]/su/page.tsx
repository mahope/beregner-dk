import Link from "next/link";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { AARSTAL_OVERGANG } from "@/lib/aarstal-overgang";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { satserFor, valgbareAar } from "@/lib/satser";
import { ForeloebigSats } from "@/components/ui";
import SUBeregner, { SuSatser } from "@/components/SUBeregner";
import SuIndtaegtsgraense from "@/components/SuIndtaegtsgraense";
import FAQ from "@/components/FAQ";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";

/** SU-satserne for det viste år. */
const SU_VIST = satserFor(AKTIVT_AAR).su;

export async function generateMetadata() {
  return generatePageMetadata("su");
}

const kr = (value: number) => value.toLocaleString("da-DK");

export default async function SUPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("su", locale) || getPageData("su", "da")!;

  if (locale === "da") {
    return (
      <>
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/su`}
          category={pageData.schemaCategory}
          siteName={domainConfig.siteName}
          currency={domainConfig.currency}
        />
        <FAQSchema items={pageData.faqItems} />
        <CalculatorShell
          breadcrumbs={<Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/su" }]} />}
          title={pageData.title}
          intro={`Vælg uddannelse og boform, så får du din SU i ${AARSTAL_OVERGANG} før skat.`}
          next={[
            { href: "/studielaan", title: "SU-lån", description: "Se hvad et SU-lån koster, når det skal betales tilbage" },
            { href: "/loen-efter-skat", title: "Løn efter skat", description: "Hvad giver dit studiejob efter skat?" },
            { href: "/boligstoette", title: "Boligstøtte", description: "Tjek om du kan få hjælp til huslejen" },
          ]}
          content={
            <>
            <p className="py-5 text-ink-2">
              <Link href="/blog/su-2026-satser-og-regler" className="font-medium text-accent underline underline-offset-2">
                Læs guiden til SU 2026
              </Link>{" "}
              med aldersgrænser, forældreindkomst, fribeløb og officielle kilder.
            </p>
            <SuIndtaegtsgraense aar={AKTIVT_AAR} />
            <ContentSection title={<>Om SU (Statens Uddannelsesstøtte)</>}>
          <p>
            <strong>SU</strong> er statens månedlige støtte til godkendte videregående uddannelser,
            ungdomsuddannelser og visse andre uddannelser. På ungdomsuddannelse starter SU i
            kvartallet efter det 18. år. Der er ingen nedre aldersgrænse for SU på videregående
            uddannelse, men SU-lån kan først optages, når du er fyldt 18 år.
          </p>

          <h3>SU-satser {AKTIVT_AAR}</h3>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
          <div className="mb-scroll-x" role="region" aria-label="Tabel" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Månedlig SU før skat</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Udeboende på videregående uddannelse</td>
                  <td>{kr(SU_VIST.udeboende)} kr.</td>
                </tr>
                <tr>
                  <td>Hjemmeboende, ordning fra {SU_VIST.currentHomewardSchemeStart}</td>
                  <td>Samlet sats {kr(SU_VIST.homewardBase)}-{kr(SU_VIST.homewardMaximum)} kr. i ordningen fra {SU_VIST.currentHomewardSchemeStart}</td>
                </tr>
                <tr>
                  <td>Videregående uddannelse, i særlige tilfælde omfattet af ordningen fra før {SU_VIST.currentHomewardSchemeStart}</td>
                  <td>{kr(SU_VIST.homewardLegacy)} kr.</td>
                </tr>
                <tr>
                  <td>Ungdomsuddannelse, udeboende fra 20 år</td>
                  <td>{kr(SU_VIST.udeboende)} kr.</td>
                </tr>
                <tr>
                  <td>Ungdomsuddannelse, godkendt udeboende 18-19 år</td>
                  <td>{kr(SU_VIST.youthAway18To19Base)} kr. + tillæg; samlet sats højst {kr(SU_VIST.udeboende)} kr.</td>
                </tr>
                <tr>
                  <td>Ungdomsuddannelse startet før {SU_VIST.currentHomewardSchemeStart}, 18-19 år</td>
                  <td>Grundsats {kr(SU_VIST.youthLegacy18To19Base)} kr. + tillæg; samlet sats højst {kr(SU_VIST.homewardLegacy)} kr.</td>
                </tr>
                <tr>
                  <td>Ungdomsuddannelse startet før {SU_VIST.currentHomewardSchemeStart}, fra 20 år</td>
                  <td>{kr(SU_VIST.homewardLegacy)} kr.</td>
                </tr>
                <tr>
                  <td>Forsørgertillæg til berettiget enlig forsørger</td>
                  <td>{kr(SU_VIST.singleParentSupplement)} kr.</td>
                </tr>
                <tr>
                  <td>Forsørgertillæg til enlig forsørger, der bor sammen med en på SU eller kontanthjælp</td>
                  <td>{kr(SU_VIST.singleParentSupplementSharedHome)} kr.</td>
                </tr>
                <tr>
                  <td>Handicaptillæg på videregående uddannelse</td>
                  <td>{kr(SU_VIST.disabilitySupplement.videregaaende)} kr.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Hjemmeboende består af {kr(SU_VIST.homewardBase)} kr. i grundsats og et
            indkomstafhængigt tillæg på højst {kr(SU_VIST.homewardMaximumSupplement)} kr.;
            den samlede sats er dermed højst {kr(SU_VIST.homewardMaximum)} kr.
          </p>
          <p>
            Et barn under 18 år giver i den aktuelle ordning automatisk det maksimale
            indkomstafhængige tillæg, så den samlede hjemmeboende SU er{" "}
            {kr(SU_VIST.homewardMaximum)} kr. før skat, og en godkendt 18-19-årig udeboende får
            den fulde sats på {kr(SU_VIST.udeboende)} kr. I en særlig ordning fra før{" "}
            {SU_VIST.currentHomewardSchemeStart} kan den ældre faste sats på{" "}
            {kr(SU_VIST.homewardLegacy)} kr. fortsat gælde. En berettiget enlig forsørger kan
            herudover få forsørgertillæg på {kr(SU_VIST.singleParentSupplement)} kr. pr. måned,
            eller {kr(SU_VIST.singleParentSupplementSharedHome)} kr. hvis forsørgeren bor sammen
            med en person på SU eller kontanthjælp efter sociallovens § 16, st. 1. Får du barn
            under uddannelsen, kan du desuden få fødselsstøtte i op til{" "}
            {SU_VIST.rules.birthGrantStandardMonths} måneder — op til{" "}
            {SU_VIST.rules.birthGrantSingleParentMonths} måneder, hvis du er enlig forsørger.
            Forsørgertillæg og forældrelån er separate ydelser; se vilkårene hos{" "}
            <a href={SU_VIST.sources.singleParentEligibility} target="_blank" rel="noopener noreferrer">su.dk</a>.
          </p>
          <p>
            En 18- eller 19-årig på ungdomsuddannelse får normalt hjemmeboende SU, medmindre
            udeboendesats er godkendt. Har den unge sit eget barn under 18 år, gælder den fulde
            udeboendesats på {kr(SU_VIST.udeboende)} kr. uden særlig godkendelse. På den gamle
            ungdomsordning er 18-19-åriges hjemmeboende sats en grundsats på{" "}
            {kr(SU_VIST.youthLegacy18To19Base)} kr. med et indkomstafhængigt tillæg op til{" "}
            {kr(SU_VIST.homewardLegacy)} kr.; fra 20 år er den faste sats{" "}
            {kr(SU_VIST.homewardLegacy)} kr. Se{" "}
            <a href={SU_VIST.sources.youthHousing} target="_blank" rel="noopener noreferrer">reglerne for bopæl og SU-satser</a>.
          </p>
          <p>
            Kilder:{" "}
            <a href={SU_VIST.sources.homewardVideregaaende} target="_blank" rel="noopener noreferrer">hjemmeboende VU</a>,{" "}
            <a href={SU_VIST.sources.udeboendeVideregaaende} target="_blank" rel="noopener noreferrer">udeboende VU</a>,{" "}
            <a href={SU_VIST.sources.udeboendeUngdomsuddannelse} target="_blank" rel="noopener noreferrer">ungdomsuddannelse</a>,{" "}
            <a href={SU_VIST.sources.homewardUngdomsuddannelse} target="_blank" rel="noopener noreferrer">hjemmeboende ungdom</a>,{" "}
            <a href={SU_VIST.sources.youthHousing} target="_blank" rel="noopener noreferrer">ungdomsregler</a>,{" "}
            <a href={SU_VIST.sources.parents} target="_blank" rel="noopener noreferrer">forældre</a>,{" "}
            <a href={SU_VIST.sources.parentalIncome} target="_blank" rel="noopener noreferrer">forældreindkomst</a> og{" "}
            <a href={SU_VIST.sources.disability} target="_blank" rel="noopener noreferrer">handicaptillæg</a>.
          </p>
            </ContentSection>
            <ContentSection title={<>Hjemmeboende SU: forældrenes indkomst i {SU_VIST.parentalIncomeYear}</>}>
          <p>
            I den aktuelle ordning er hjemmeboende SU ikke én fast sats. Den består af{" "}
            {kr(SU_VIST.homewardBase)} kr. i grundsats og et indkomstafhængigt tillæg på højst{" "}
            {kr(SU_VIST.homewardMaximumSupplement)} kr. Hvor i skalaen du lander, afhænger af
            forældrenes indkomstgrundlag to år tidligere, så SU for {AKTIVT_AAR} bruger normalt
            forældreindkomsten fra {SU_VIST.parentalIncomeYear}.
          </p>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
          <div className="mb-scroll-x" role="region" aria-label="Tabel" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Forældrenes indkomstgrundlag i {SU_VIST.parentalIncomeYear}</th>
                  <th>Din hjemmeboende SU pr. måned</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{kr(SU_VIST.parentalIncome.noSupplementAtOrAbove)} kr. eller mere</td>
                  <td>{kr(SU_VIST.homewardBase)} kr. (kun grundsats)</td>
                </tr>
                <tr>
                  <td>Mellem de to grænser</td>
                  <td>Tillægget falder trinvis ned fra {kr(SU_VIST.homewardMaximumSupplement)} kr. til 0 kr.</td>
                </tr>
                <tr>
                  <td>{kr(SU_VIST.parentalIncome.maxSupplementAtOrBelow)} kr. eller mindre</td>
                  <td>{kr(SU_VIST.homewardMaximum)} kr. (fuldt tillæg)</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            For hver søskende under 18 år trækker Udbetaling Danmark{" "}
            {kr(SU_VIST.parentalIncome.siblingUnder18Deduction)} kr. fra forældrenes indkomst, når
            den beregnes. Det er et andet tal end årsfribeløbets forhøjelse på{" "}
            {kr(SU_VIST.freeAllowance.childUnder18Annual)} kr. pr. barn pr. år, fordi det ene
            beregnes på forældrenes indkomst og det andet på dit eget. Har forældrene hver
            adresse, vurderes normalt den forælder, hvis adresse du havde den første i den
            pågældende måned. Se su.dk's{" "}
            <a href={SU_VIST.sources.parentalIncome} target="_blank" rel="noopener noreferrer">regler for tilfælde med kun én forælder</a>.
          </p>
            </ContentSection>
            <ContentSection title={<>Fribeløb {AKTIVT_AAR}</>}>
          <p>
            Fribeløbet er din egen indkomstgrænse og beregnes måned for måned. I {AKTIVT_AAR} gælder
            disse beløb for indkomst efter AM-bidrag:
          </p>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
          <div className="mb-scroll-x" role="region" aria-label="Tabel" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Situation</th>
                  <th>Månedligt fribeløb</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>SU på ungdomsuddannelse</td>
                  <td>{kr(SU_VIST.freeAllowance.youthWithSu)} kr.</td>
                </tr>
                <tr>
                  <td>SU, dobbelt SU eller slutlån på videregående uddannelse</td>
                  <td>{kr(SU_VIST.freeAllowance.videregaaendeWithSu)} kr.</td>
                </tr>
                <tr>
                  <td>Indskrevet studerende uden SU i måneden</td>
                  <td>{kr(SU_VIST.freeAllowance.enrolledWithoutSu)} kr.</td>
                </tr>
                <tr>
                  <td>Højeste sats, når du ikke er studerende</td>
                  <td>{kr(SU_VIST.freeAllowance.notStudying)} kr.</td>
                </tr>
                <tr>
                  <td>Måned med handicaptillæg</td>
                  <td>{kr(SU_VIST.freeAllowance.disabilityMonth)} kr.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            Hvert barn
            under 18 år hæver årsfribeløbet med {kr(SU_VIST.freeAllowance.childUnder18Annual)} kr.
            En måned med handicaptillæg bruger det nedsatte månedsfribeløb på{" "}
            {kr(SU_VIST.freeAllowance.disabilityMonth)} kr.; måneder uden SU følger ellers den valgte
            studiestatus. Beregneren bruger de valgte SU-måneder. Er din aktuelle hjemmeboende SU
            lavere end den samlede maksimumsats, hæves fribeløbet som udgangspunkt med forskellen
            mellem din sats og {kr(SU_VIST.homewardMaximum)} kr. For en godkendt 18-19-årig er
            sammenligningen med den fulde udeboendesats {kr(SU_VIST.udeboende)} kr. Hvis forskellen
            anvendes til forhøjet SU-lån, indgår kun den resterende forskel i fribeløbet.
          </p>
          <p>
            Overstiger årsindkomsten fribeløbet, kan SU og slutlån blive nedsat eller tilbagebetalt.
            Det endelige beløb afhænger af den konkrete situation og beregnes af Udbetaling Danmark.
            Læs de officielle{" "}
            <a href={SU_VIST.sources.freeAllowance} target="_blank" rel="noopener noreferrer">månedsfribeløb</a>{" "}
            og{" "}
            <a href={SU_VIST.sources.enhancedFreeAllowance} target="_blank" rel="noopener noreferrer">regler for forhøjet årsfribeløb</a>.
          </p>
            </ContentSection>
            <ContentSection title={<>SU-klip</>}>
          <p>
            Videregående uddannelser har i {AKTIVT_AAR} normalt en samlet ramme på {SU_VIST.suKlip} SU-klip.
            {SU_VIST.suKlipExtraSupportMonths} ekstra klip kan gives som forlænget støttetid, men
            rammen på {SU_VIST.suKlip} klip gælder fortsat. På ungdomsuddannelser fastsættes
            antallet efter den enkelte uddannelses længde. Se{" "}
            <a href={SU_VIST.sources.suKlip} target="_blank" rel="noopener noreferrer">SU-klippekortet</a>.
          </p>
            </ContentSection>
            <ContentSection title={<>SU-lån</>}>
          <ul>
            <li>Almindeligt SU-lån: op til {kr(SU_VIST.loan.ordinaryMonthly)} kr. pr. måned.</li>
            <li>SU-lån til forældre: op til {kr(SU_VIST.loan.parentMonthly)} kr. pr. måned.</li>
            <li>Almindeligt SU-lån og forældrelån: i alt op til {kr(SU_VIST.loan.combinedMonthly)} kr. pr. måned.</li>
            <li>Slutlån: op til {kr(SU_VIST.loan.finalMonthly)} kr. pr. måned i de seneste {SU_VIST.rules.finalLoanStandardMonths} måneder, i nogle tilfælde {SU_VIST.rules.finalLoanExtendedMonths} måneder.</li>
            <li>Udlandsstudielån: op til {kr(SU_VIST.loan.abroadTotal)} kr. i alt til studieophold og/eller hel uddannelse i udlandet, forudsat at din egenbetaling overstiger det, udlandsstipendiet dækker.</li>
          </ul>
          <ForeloebigSats aar={AKTIVT_AAR} felter={["su.loan.afterGraduationRate"]} />
          <p>
            Renten er {kr(SU_VIST.loan.duringStudyRate * 100)} % under studiet og{" "}
            {kr(SU_VIST.loan.afterGraduationRate * 100)} % fra {SU_VIST.loan.afterGraduationRateFrom} efter uddannelsen.
            Tilbagebetalingen begynder 1. januar året efter det år, hvor uddannelsen afsluttes.
            Almindelig SU-gæld betales typisk hver {SU_VIST.loan.repaymentFrequencyMonths}. måned.
            Den officielle løbetid følger lånets størrelse: {SU_VIST.loan.repaymentMinYears} år
            op til {SU_VIST.loan.repaymentFirstBandMaxDebt.toLocaleString("da-DK")} kr. og op til{" "}
            {SU_VIST.loan.repaymentMaxYears} år fra{" "}
            {SU_VIST.loan.repaymentLastBandMinDebt.toLocaleString("da-DK")} kr. Se{" "}
            <a href={SU_VIST.sources.loanRepayment} target="_blank" rel="noopener noreferrer">betalingsreglerne</a>,{" "}
            <a href={SU_VIST.sources.loan} target="_blank" rel="noopener noreferrer">SU-lånssatserne</a>,{" "}
            <a href={SU_VIST.sources.finalLoan} target="_blank" rel="noopener noreferrer">slutlånsreglerne</a> og de aktuelle{" "}
            <a href={SU_VIST.sources.loanInterest} target="_blank" rel="noopener noreferrer">rentesatser</a>.
          </p>
            </ContentSection>
            <ContentSection title={<>SU og skat</>}>
          <p>
            SU og handicaptillæg er skattepligtige. Den konkrete skat afhænger af din samlede
            indkomst, fradrag, skattekort og kommune. Beregneren viser derfor kun beløb før skat.
            Se vores{" "}
            <Link href="/loen-efter-skat">løn efter skat-beregner</Link> for en mere detaljeret
            skatteberegning på arbejdsindkomst.
          </p>

          <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 dark:border-blue-500 p-4 my-6 not-prose">
            <p className="font-medium text-blue-800 dark:text-blue-300">Få din officielle SU-vurdering</p>
            <p className="text-blue-700 dark:text-blue-400">
              På <a href="https://www.su.dk" target="_blank" rel="noopener noreferrer" className="underline">su.dk</a> kan du søge SU, se din klipsaldo og få din konkrete fribeløbsberegning.
            </p>
          </div>

          <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-400 dark:border-green-500 p-4 my-6 not-prose">
            <p className="font-medium text-green-800 dark:text-green-300">Kilder verificeret {SU_VIST.verifiedAt}</p>
            <p className="text-green-700 dark:text-green-400">
              Alle viste {AKTIVT_AAR}-beløb er hentet fra de officielle su.dk-sider ovenfor. Læs også vores{" "}
              <Link href="/blog/su-2026-satser-og-regler" className="underline">komplette guide til SU 2026</Link>.
            </p>
          </div>
            </ContentSection>
            <FaqSection items={pageData.faqItems} />
            <div className="mt-8">
              <SuSatser aar={AKTIVT_AAR} />
            </div>
            <RelatedCalculators current="/su" />
            <RelateredeArtikler current="/su" locale={locale} />
            </>
          }
          sources={{
            verifiedAt: SU_VIST.verifiedAt,
            items: [
              { label: "SU.dk: satser for SU til udeboende, videregående uddannelser", url: SU_VIST.sources.udeboendeVideregaaende },
              { label: "SU.dk: satser for SU til hjemmeboende, videregående uddannelser", url: SU_VIST.sources.homewardVideregaaende },
              { label: "SU.dk: satser for månedsfribeløb", url: SU_VIST.sources.freeAllowance },
              { label: "SU.dk: forældrenes indkomst", url: SU_VIST.sources.parentalIncome },
              { label: "SU.dk: satser for SU-lån", url: SU_VIST.sources.loan },
            ],
          }}
        >
          <SUBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
        </CalculatorShell>
      </>
    );
  }

  return (
    <div>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/su`}
        category={pageData.schemaCategory}
        siteName={domainConfig.siteName}
        currency={domainConfig.currency}
      />
      <FAQSchema items={pageData.faqItems} />
      <Breadcrumbs items={[{ name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref }, { name: pageData.title, href: "/su" }]} />

      <h1 className="text-3xl font-bold mb-2">{pageData.title}</h1>
      <p className="text-gray-600 mb-8">
        {pageData.description}
      </p>

      <SUBeregner />
      <div className="mt-8">
        <SuSatser />
      </div>




      <FAQ items={pageData.faqItems} />

      <RelatedCalculators current="/su" />
    </div>
  );
}
