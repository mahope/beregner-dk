import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import FolkepensionBeregner from "@/components/FolkepensionBeregner";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { PopularRail } from "@/components/shell/PopularRail";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { ForeloebigSats } from "@/components/ui";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { aeldrecheckEksempel, folkepensionStigning } from "@/lib/folkepension-tekst";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { SATS_AAR, satserFor, valgbareAar } from "@/lib/satser";

export async function generateMetadata() {
  return generatePageMetadata("aeldrecheck");
}

const kr = (n: number) => Math.round(n).toLocaleString("da-DK");
const pct = (n: number) => `${(Math.round(n * 1000) / 10).toLocaleString("da-DK")} %`;

/** Tillægsprocent steps shown in the table. */
const PROCENT_TRIN = [100, 75, 50, 25, 0] as const;

/** Danish-only page (`daOnly` in calculator-list.ts): beraknare.se gets a 404. */
export default async function AeldrecheckPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("aeldrecheck", "da")!;
  const aar = AKTIVT_AAR;
  const pt = satserFor(aar).pensionstillaeg;
  const tp = pt.tillaegsprocent;
  const ae = pt.aeldrecheck;
  const ek = aeldrecheckEksempel(aar);
  const stigning = folkepensionStigning(aar);
  const aarListe = SATS_AAR.filter((a) => a <= aar + 1);
  /** Yearly income outside the pension that gives `procent` (lowest amount). */
  const indkomstVed = (procent: number, regel: { fradrag: number; kronerPrProcentpoint: number }) =>
    procent === 100 ? regel.fradrag : regel.fradrag + (100 - procent) * regel.kronerPrProcentpoint;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/aeldrecheck`}
        category={pageData.schemaCategory}
        siteName={domainConfig.siteName}
        currency={domainConfig.currency}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: pageData.title, href: "/aeldrecheck" },
            ]}
          />
        }
        title={pageData.title}
        intro="Skriv din indkomst ud over folkepensionen og jeres formue 1. januar. Du får ældrecheck og tillægsprocent før skat."
        rail={<PopularRail locale="da" currentHref="/aeldrecheck" />}
        next={[
          { href: "/folkepension", title: "Folkepension", description: "Se grundbeløb og pensionstillæg pr. måned" },
          { href: "/boligstoette", title: "Boligstøtte", description: "Se om du kan få boligydelse som pensionist" },
          { href: "/pensionsalder", title: "Folkepensionsalder", description: "Find den dag, du kan få folkepension" },
        ]}
        content={
          <>
            <ContentSection title={`Hvor meget er ældrechecken ${aar}?`} defaultOpen>
              <p>
                Ældrechecken er op til <strong>{kr(ae.maksBeloeb)} kr. før skat</strong> i {aar}, både for enlige og for
                gifte og samlevende. Har I begge folkepension, får I hver sin check. Den udbetales automatisk den sidste
                hverdag i januar sammen med folkepensionen.
              </p>
              <p>To ting afgør, om du får den, og hvor meget:</p>
              <ul>
                <li>
                  <strong>Formuen.</strong> Din og din eventuelle partners samlede likvide formue 1. januar må ikke være
                  over {kr(ae.formuegraense)} kr. Er den over, får du ingen ældrecheck.
                </li>
                <li>
                  <strong>Den personlige tillægsprocent.</strong> Ved 100 % får du hele beløbet, ved 50 % det halve, og
                  ved 0 % intet.
                </li>
              </ul>
              {stigning && (
                <p>
                  Ældrechecken stiger med {kr(stigning.aeldrecheck)} kr. fra {stigning.fra} til {aar}.
                </p>
              )}
            </ContentSection>

            <ContentSection title="Personlig tillægsprocent: sådan beregnes den">
              <p>
                Tillægsprocenten regnes af jeres indkomst ud over folke- og førtidspension: ATP, pensionsudbetalinger,
                renter, aktieindkomst og din egen løn over {kr(tp.arbejdsindkomstBundfradrag)} kr. Din partners løn tæller
                ikke. Procenten er 100 op til grænsen og falder ét procentpoint for hvert trin over. Udbetaling Danmark
                runder til nærmeste hele procentpoint, så et halvt trin over eller under et beløb i tabellerne giver
                samme procent.
              </p>
              <ResponsiveTable
                caption={`Personlig tillægsprocent ${aar}, kr. om året`}
                hideCaption
                columns={[
                  { key: "hvem", header: "Hvem" },
                  { key: "fradrag", header: "100 % op til", align: "right" },
                  { key: "trin", header: "1 procentpoint pr.", align: "right" },
                  { key: "nul", header: "0 % fra", align: "right" },
                ]}
                rows={[
                  { hvem: "Enlig", fradrag: kr(tp.enlig.fradrag), trin: kr(tp.enlig.kronerPrProcentpoint), nul: kr(indkomstVed(0, tp.enlig)) },
                  { hvem: "Gift eller samlevende (tilsammen)", fradrag: kr(tp.samlevende.fradrag), trin: kr(tp.samlevende.kronerPrProcentpoint), nul: kr(indkomstVed(0, tp.samlevende)) },
                ]}
              />
              <details className="mt-4">
                <summary className="cursor-pointer font-medium text-ink">Regneeksempel: et par med {kr(ek.indkomst)} kr.</summary>
                <p className="mt-2">
                  {kr(ek.indkomst)} kr. er {kr(ek.tp.overFradrag)} kr. over grænsen på {kr(ek.tp.fradrag)} kr.{" "}
                  {kr(ek.tp.overFradrag)} / {kr(ek.tp.kronerPrProcentpoint)} ={" "}
                  {(Math.round((ek.tp.overFradrag / ek.tp.kronerPrProcentpoint) * 10) / 10).toLocaleString("da-DK")}, som
                  rundes til {ek.tp.nedsatMed}. Tillægsprocenten bliver 100 - {ek.tp.nedsatMed} = {ek.tp.procent} %, og
                  ældrechecken {ek.tp.procent} % af {kr(ek.maks)} kr. = {kr(ek.beloeb)} kr. til hver.
                </p>
              </details>
              <h3>Ældrecheck ved forskellige indkomster</h3>
              <ResponsiveTable
                caption={`Ældrecheck ${aar} efter indkomst ud over folkepensionen`}
                hideCaption
                columns={[
                  { key: "procent", header: "Tillægsprocent", align: "right" },
                  { key: "enlig", header: "Enlig, indkomst", align: "right" },
                  { key: "par", header: "Par, indkomst tilsammen", align: "right" },
                  { key: "check", header: "Ældrecheck", align: "right" },
                ]}
                rows={PROCENT_TRIN.map((p) => ({
                  procent: `${p} %`,
                  enlig: `${p === 100 ? "op til " : ""}${kr(indkomstVed(p, tp.enlig))} kr.`,
                  par: `${p === 100 ? "op til " : ""}${kr(indkomstVed(p, tp.samlevende))} kr.`,
                  check: `${kr(Math.round((ae.maksBeloeb * p) / 100))} kr.`,
                }))}
              />
            </ContentSection>

            <ContentSection title="Hvad tæller med i den likvide formue?">
              <p>Udbetaling Danmark henter formuen fra din seneste årsopgørelse. Med i formuen tæller:</p>
              <ul>
                <li>Kontanter, også i en bankboks.</li>
                <li>Indestående i danske og udenlandske banker, også en aldersopsparing eller aktiesparekonto, der står som indestående.</li>
                <li>Kursværdien af aktier, investeringsbeviser, obligationer og andre værdipapirer.</li>
                <li>Uudnyttet beløb på et nedsparingslån eller en kassekredit med pant i boligen.</li>
              </ul>
              <p>
                Friværdien i din bolig tæller som udgangspunkt ikke, og visse erstatninger og godtgørelser kan trækkes
                fra. Har din formue ændret sig, skal du give Udbetaling Danmark besked senest 31. juli.
              </p>
            </ContentSection>

            <ContentSection title="Helbredstillæg og andre tillæg">
              <p>
                Den samme tillægsprocent bruges til helbredstillæg og varmetillæg. Helbredstillægget dækker op til{" "}
                {pct(pt.helbredstillaeg.maksDaekning)} af din egenbetaling til fx medicin, tandlæge og fysioterapi, ganget
                med din tillægsprocent, hvis formuen er højst {kr(pt.helbredstillaeg.formuegraense)} kr. Du søger det
                hos kommunen, og det er skattefrit.
              </p>
              <ForeloebigSats aar={aar} felter={["pensionstillaeg.helbredstillaeg"]} />
            </ContentSection>

            <ContentSection title="Ældrecheck pr. år">
              <ResponsiveTable
                caption="Ældrecheck og formuegrænse pr. år, før skat"
                hideCaption
                columns={[
                  { key: "aar", header: "År" },
                  { key: "maks", header: "Ældrecheck op til", align: "right" },
                  { key: "formue", header: "Formuegrænse", align: "right" },
                ]}
                rows={aarListe.map((a) => {
                  const x = satserFor(a).pensionstillaeg.aeldrecheck;
                  return { aar: String(a), maks: `${kr(x.maksBeloeb)} kr.`, formue: `${kr(x.formuegraense)} kr.` };
                })}
              />
              <p className="mt-4">
                Beregneren tager ikke højde for brøkpension, bopæl i udlandet eller ændringer i løbet af året. Den
                endelige ældrecheck afgør Udbetaling Danmark, når året er gjort op. Se også, hvad du får i{" "}
                <Link href="/folkepension">folkepension pr. måned</Link>.
              </p>
            </ContentSection>

            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/aeldrecheck" />
          </>
        }
        sources={{
          verifiedAt: pt.verifiedAt,
          items: [
            { label: "borger.dk: Ældrecheck (beløb, formuegrænse og udbetaling)", url: pt.source },
            { label: "borger.dk: Din personlige tillægsprocent", url: pt.sourceTillaegsprocent },
            { label: "borger.dk: Helbredstillæg", url: pt.sourceHelbredstillaeg },
          ],
        }}
      >
        <FolkepensionBeregner fokus="aeldrecheck" standardAar={aar} valgbareAar={valgbareAar()} />
      </CalculatorShell>
    </>
  );
}
