import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { HvemSpoerger } from "@/components/job/HvemSpoerger";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import TidligPensionBeregner from "@/components/TidligPensionBeregner";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { beregnPensionsalder, PENSIONSALDER_KILDE } from "@/lib/pensionsalder";
import { satserFor, valgbareAar } from "@/lib/satser";
import { anciennitetsKrav, TIDLIG_PENSION_AARGANGE } from "@/lib/tidlig-pension";

export async function generateMetadata() {
  return generatePageMetadata("tidlig-pension");
}

const TP = satserFor(AKTIVT_AAR).tidligPension;
const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;
const KRAV_FIRE_AAR = anciennitetsKrav("1964-06-15")!.krav;
const pct = (andel: number) => `${Math.round(andel * 100)} %`;

/** Skemaet: årgang, opgørelsesalder, folkepensionsalder og krav, alt fra lovens regler og pensionsalder.ts. */
const SKEMA = TIDLIG_PENSION_AARGANGE.map(({ foedt, eksempel }) => {
  const [y, m, d] = eksempel.split("-").map(Number);
  return {
    foedt,
    krav: anciennitetsKrav(eksempel)!,
    pensionsalder: beregnPensionsalder(new Date(y, m - 1, d)).alderTekst,
  };
});

export default async function TidligPensionPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("tidlig-pension", "da")!;
  const [foerste] = SKEMA;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/tidlig-pension`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: "Tidlig pension", href: "/tidlig-pension" },
            ]}
          />
        }
        title={`Tidlig pension (Arne-pension) ${AKTIVT_AAR}`}
        intro="Skriv din fødselsdato og dine år på arbejdsmarkedet, så ser du, hvor mange år før folkepensionsalderen du kan gå, og hvad du får."
        next={[
          { href: "/pensionsalder", title: "Folkepensionsalder", description: "Se præcis hvornår din folkepension begynder" },
          { href: "/pension", title: "Folkepension", description: "Se hvad du får, når du går på folkepension" },
          { href: "/loen-efter-skat", title: "Løn efter skat", description: "Sammenlign med din løn, hvis du bliver i jobbet" },
        ]}
        content={
          <>
            <ContentSection title="Kan jeg få tidlig pension?" defaultOpen>
              <p>
                <strong>Kort svar:</strong> Ja, hvis du har været længe nok på arbejdsmarkedet. Er du født fra 1. juli 1955 til 1962,
                giver {foerste.krav.krav[0]} år ret til 1 år før folkepensionsalderen, {foerste.krav.krav[1]} år til 2 år og{" "}
                {foerste.krav.krav[2]} år til 3 år. Er du født i 1963, 1964 eller 1965,
                kan du fra 2027 få op til 4 år: {KRAV_FIRE_AAR[0]} år på arbejdsmarkedet giver 1 år, og {KRAV_FIRE_AAR[3]} år giver 4 år.
                Du får op til {kr(TP.maanedsbeloeb)} om måneden før skat i {AKTIVT_AAR}.
              </p>
              {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
              <div className="mb-scroll-x not-prose mt-4" role="region" aria-label="Krav til tidlig pension efter årgang" tabIndex={0}>
                <table className="w-full min-w-[32rem] border-collapse text-[0.9375rem] tabular-nums">
                  <caption className="sr-only">Anciennitetskrav for tidlig pension efter fødselsår</caption>
                  <thead>
                    <tr className="bg-surface-2">
                      <th scope="col" className="border border-line p-3 text-left">Født</th>
                      <th scope="col" className="border border-line p-3 text-left">Folkepensionsalder</th>
                      <th scope="col" className="border border-line p-3 text-left">Anciennitet opgøres ved</th>
                      <th scope="col" className="border border-line p-3 text-left">Krav for 1 / 2 / 3 år (og 4 år)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SKEMA.map((r) => (
                      <tr key={r.foedt}>
                        <td className="border border-line p-3">{r.foedt}</td>
                        <td className="border border-line p-3">{r.pensionsalder}</td>
                        <td className="border border-line p-3">{r.krav.opgoerelsesalder} år</td>
                        <td className="border border-line p-3">{r.krav.krav.join(" / ")} år</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4">
                For årgange fra 1971 følger kravet folkepensionsalderen. Stiger den, stiger kravet også, så de tal er foreløbige.
              </p>
            </ContentSection>
            <ContentSection title="Hvad tæller som anciennitet?">
              <p>
                Ancienniteten tælles fra du fylder 16, til du er 6 år fra folkepensionsalderen. Er du født i 1963, 1964, 1965, 1967
                eller 1968, gøres den op 7 år før. Delår lægges sammen, og kun hele år tæller i opgørelsen.
              </p>
              <ul>
                <li>Arbejde som lønmodtager, opgjort ud fra dine ATP-indbetalinger eller dokumenterede timer.</li>
                <li>Arbejde som selvstændig, fuldt for de år, hvor overskuddet er over den højeste dagpengesats.</li>
                <li>Perioder med dagpenge, barsel, sygedagpenge og visse andre offentlige ydelser.</li>
              </ul>
              <p>
                Udbetaling Danmark gør ancienniteten op, når du søger. Du skal også være i arbejde eller medlem af en a-kasse i 9 måneder
                i træk frem til 3 måneder før, du går på tidlig pension. Kravet gælder ikke for årgang 1963, der går på tidlig pension i 2027.
              </p>
            </ContentSection>
            <ContentSection title={`Hvad får du i tidlig pension i ${AKTIVT_AAR}?`}>
              <p>
                Fuld tidlig pension er {kr(TP.maanedsbeloeb)} om måneden før skat. Din partners indkomst og formue tæller ikke, men to ting
                kan nedsætte beløbet:
              </p>
              <ul>
                <li>
                  <strong>Arbejde:</strong> Tjener du mere end {kr(TP.bundfradragArbejde)} om året inkl. AM-bidrag, trækkes{" "}
                  {pct(TP.arbejdeNedsaettelsePct)} af det overskydende fra.
                </li>
                <li>
                  <strong>Pensionsopsparing:</strong> {pct(TP.depotAfkastPct)} af dine depoter og {pct(TP.livsvarigAndel)} af livsvarige
                  pensioner regnes som en årlig ydelse. Det, der ligger over {kr(TP.bundfradragPensionsformue)} om året, trækkes fra hele
                  perioden.
                </li>
              </ul>
              <p>
                Et depot på {kr(TP.bundfradragPensionsformue / TP.depotAfkastPct)} eller mindre nedsætter altså ikke pensionen, hvis du
                ikke også har livsvarige pensioner.
              </p>
            </ContentSection>
            <ContentSection title="Tidlig pension, efterløn eller seniorpension?">
              <p>
                Tidlig pension kræver ingen efterlønsbidrag og ingen helbredsvurdering, kun anciennitet. Efterløn kræver, at du har betalt
                til ordningen, og kan give et højere beløb.{" "}
                <Link href="/efterloen" className="font-medium text-accent underline underline-offset-2">
                  Regn din efterløn ud her
                </Link>
                . Seniorpension er for dig, der er nedslidt, og kræver en vurdering af din arbejdsevne. Du kan ikke få tidlig pension
                samtidig med efterløn eller førtidspension.
              </p>
            </ContentSection>
            <HvemSpoerger
              steder={[
                { hvem: "Udbetaling Danmark", hvornaar: "når du vil se din opgjorte anciennitet og søge. Du kan søge på borger.dk 6 år før din folkepensionsalder (7 år for årgang 1963-1965, 1967 og 1968)." },
                { hvem: "Din a-kasse", hvornaar: "hvis du betaler efterlønsbidrag og skal vælge mellem efterløn og tidlig pension." },
                { hvem: "Dit pensionsselskab", hvornaar: "hvis du vil vide, hvor meget din opsparing og dine livsvarige pensioner tæller." },
              ]}
            />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/tidlig-pension" />
          </>
        }
        sources={{
          verifiedAt: TP.verifiedAt,
          items: [
            { label: `Satsregulering pr. 1. januar ${AKTIVT_AAR} (Retsinformation)`, url: TP.source },
            { label: "Borger.dk: om tidlig pension", url: TP.borgerSource },
            {
              label: "Borger.dk: tidlig pension for årgang 1963, 1964 og 1965",
              url: "https://www.borger.dk/pension-og-efterloen/tidlig-pension/tidlig-pension-for-dig-der-foedt-i-1963--1964-eller-1965",
            },
            { label: "Borger.dk: folkepensionsalder", url: PENSIONSALDER_KILDE.skema.split(" ")[0] },
          ],
        }}
      >
        <TidligPensionBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
      </CalculatorShell>
    </>
  );
}
