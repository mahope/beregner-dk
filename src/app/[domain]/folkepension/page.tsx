import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import FolkepensionBeregner from "@/components/FolkepensionBeregner";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { PopularRail } from "@/components/shell/PopularRail";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { folkepensionEksempel, folkepensionStigning } from "@/lib/folkepension-tekst";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { PENSIONSALDER_KILDE, PENSIONSALDER_KOHORTER } from "@/lib/pensionsalder";
import { SATS_AAR, satserFor, valgbareAar } from "@/lib/satser";

export async function generateMetadata() {
  return generatePageMetadata("folkepension");
}

/** borger.dk's own example: a partner who is not a pensioner, with 200.000 kr. */
const SAMLEVER_EKSEMPEL = 200000;

const kr = (n: number) => Math.round(n).toLocaleString("da-DK");
const pct = (n: number) => `${(Math.round(n * 1000) / 10).toLocaleString("da-DK")} %`;

/** Danish-only page (`daOnly` in calculator-list.ts): beraknare.se gets a 404. */
export default async function FolkepensionPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("folkepension", "da")!;
  const aar = AKTIVT_AAR;
  const s = satserFor(aar);
  const fp = s.folkepension;
  const pt = s.pensionstillaeg;
  const g = fp.indkomstgraenser;
  const ek = folkepensionEksempel(aar);
  const stigning = folkepensionStigning(aar);
  const aarListe = SATS_AAR.filter((a) => a <= aar + 1);
  const sidsteKohort = PENSIONSALDER_KOHORTER[PENSIONSALDER_KOHORTER.length - 1];

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/folkepension`}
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
              { name: pageData.title, href: "/folkepension" },
            ]}
          />
        }
        title={pageData.title}
        intro="Vælg civilstand og skriv jeres indkomst og formue. Du får folkepension pr. måned og ældrecheck før skat."
        rail={<PopularRail locale="da" currentHref="/folkepension" />}
        next={[
          { href: "/aeldrecheck", title: "Ældrecheck", description: "Se tillægsprocent, formuegrænse og helbredstillæg" },
          { href: "/pensionsalder", title: "Folkepensionsalder", description: "Find den dag, du kan få folkepension" },
          { href: "/pension", title: "Pensionsberegner", description: "Se hvad din egen opsparing giver oveni" },
        ]}
        content={
          <>
            <ContentSection title={`Hvad får jeg i folkepension ${aar}?`} defaultOpen>
              <p>
                Folkepension består af et <strong>grundbeløb</strong>, som alle får, og et <strong>pensionstillæg</strong>,
                som afhænger af din og din eventuelle partners indkomst. Uden andre indkomster end løn får du i {aar}:
              </p>
              <ResponsiveTable
                caption={`Folkepension ${aar} pr. måned før skat`}
                hideCaption
                columns={[
                  { key: "post", header: "Pr. måned" },
                  { key: "enlig", header: "Enlig", align: "right" },
                  { key: "samlevende", header: "Gift eller samlevende", align: "right" },
                ]}
                rows={[
                  { post: "Grundbeløb", enlig: `${kr(fp.grundbeloeb)} kr.`, samlevende: `${kr(fp.grundbeloeb)} kr.` },
                  { post: "Pensionstillæg", enlig: `${kr(fp.tillaeg.enlig)} kr.`, samlevende: `${kr(fp.tillaeg.samlevende)} kr.` },
                  { post: "I alt", enlig: `${kr(fp.iAlt.enlig)} kr.`, samlevende: `${kr(fp.iAlt.samlevende)} kr.` },
                ]}
              />
              <p className="mt-4">
                Oveni kommer <Link href="/aeldrecheck">ældrechecken</Link> på op til {kr(pt.aeldrecheck.maksBeloeb)} kr. om
                året, hvis jeres formue er lav. Alle beløb er før skat, og du betaler ikke AM-bidrag af folkepension.
              </p>
            </ContentSection>

            {stigning && (
              <ContentSection title={`Folkepension ${stigning.fra} og ${aar}`}>
                <p>
                  Satserne reguleres 1. januar. Fra {stigning.fra} til {aar} stiger den fulde folkepension med{" "}
                  {kr(stigning.enlig)} kr. om måneden for enlige og {kr(stigning.samlevende)} kr. for samlevende.
                </p>
                <ResponsiveTable
                  caption="Folkepension og ældrecheck pr. år"
                  hideCaption
                  columns={[
                    { key: "post", header: "Før skat" },
                    ...aarListe.map((a) => ({ key: String(a), header: String(a), align: "right" as const })),
                  ]}
                  rows={[
                    { post: "Grundbeløb pr. måned", ...Object.fromEntries(aarListe.map((a) => [String(a), `${kr(satserFor(a).folkepension.grundbeloeb)} kr.`])) },
                    { post: "Enlig i alt pr. måned", ...Object.fromEntries(aarListe.map((a) => [String(a), `${kr(satserFor(a).folkepension.iAlt.enlig)} kr.`])) },
                    { post: "Samlevende i alt pr. måned", ...Object.fromEntries(aarListe.map((a) => [String(a), `${kr(satserFor(a).folkepension.iAlt.samlevende)} kr.`])) },
                    { post: "Ældrecheck pr. år", ...Object.fromEntries(aarListe.map((a) => [String(a), `${kr(satserFor(a).pensionstillaeg.aeldrecheck.maksBeloeb)} kr.`])) },
                    { post: "Formuegrænse for ældrecheck", ...Object.fromEntries(aarListe.map((a) => [String(a), `${kr(satserFor(a).pensionstillaeg.aeldrecheck.formuegraense)} kr.`])) },
                  ]}
                />
              </ContentSection>
            )}

            <ContentSection title="Sådan bliver pensionstillægget sat ned">
              <p>
                Grundbeløbet bliver aldrig sat ned af indkomst. Pensionstillægget sættes ned, når jeres indkomst ud over
                løn er over en grænse, og det forsvinder helt over bortfaldsgrænsen. Det, der tæller, er fx ATP,
                udbetalinger fra arbejdsmarkeds- og privat pension, renter og aktieindkomst.
              </p>
              <ResponsiveTable
                caption={`Indkomstgrænser for pensionstillægget ${aar}, kr. om året`}
                hideCaption
                columns={[
                  { key: "hvem", header: "Hvem" },
                  { key: "ned", header: "Sættes ned over", align: "right" },
                  { key: "pct", header: "Nedsættelse", align: "right" },
                  { key: "bort", header: "Bortfalder over", align: "right" },
                ]}
                rows={[
                  { hvem: "Enlig", ned: kr(g.enlig.nedsaetningOver), pct: pct(g.enlig.pct), bort: kr(g.enlig.bortfaldOver) },
                  { hvem: "Samlevende, begge pensionister", ned: kr(g.samlevendeMedPensionist.nedsaetningOver), pct: pct(g.samlevendeMedPensionist.pct), bort: kr(g.samlevendeMedPensionist.bortfaldOver) },
                  { hvem: "Samlevende med ikke-pensionist", ned: kr(g.samlevendeUdenPensionist.nedsaetningOver), pct: pct(g.samlevendeUdenPensionist.pct), bort: kr(g.samlevendeUdenPensionist.bortfaldOver) },
                ]}
              />
              <details className="mt-4">
                <summary className="cursor-pointer font-medium text-ink">Regneeksempel: enlig med {kr(ek.indkomst)} kr. i pension</summary>
                <p className="mt-2">
                  {kr(ek.indkomst)} kr. er {kr(ek.over)} kr. over grænsen på {kr(ek.graense.nedsaetningOver)} kr.{" "}
                  {pct(ek.graense.pct)} af {kr(ek.over)} kr. er {kr(ek.nedsatMed * 12)} kr. om året eller{" "}
                  {kr(ek.nedsatMed)} kr. om måneden. Pensionstillægget bliver {kr(ek.tillaegFuld)} kr. minus{" "}
                  {kr(ek.nedsatMed)} kr. = {kr(ek.tillaeg)} kr., og folkepensionen i alt {kr(ek.iAlt)} kr. om måneden.
                </p>
              </details>
              <details className="mt-3">
                <summary className="cursor-pointer font-medium text-ink">Hvis din ægtefælle eller samlever ikke er pensionist</summary>
                <p className="mt-2">
                  Så tæller kun {pct(fp.samleverAndelMedRegel)} af partnerens indkomst ud over løn med. Har partneren
                  fx {kr(SAMLEVER_EKSEMPEL)} kr., indgår {kr(SAMLEVER_EKSEMPEL * fp.samleverAndelMedRegel)} kr. i beregningen af dit tillæg. Til
                  gengæld er nedsættelsen {pct(g.samlevendeUdenPensionist.pct)}, så tillægget forsvinder ved en lavere
                  samlet indkomst end for to pensionister.
                </p>
              </details>
            </ContentSection>

            <ContentSection title={`Ældrecheck ${aar} og personlig tillægsprocent`}>
              <p>
                Ældrechecken er op til {kr(pt.aeldrecheck.maksBeloeb)} kr. før skat og udbetales den sidste hverdag i
                januar. Du får den, hvis din og din eventuelle partners likvide formue 1. januar ikke er over{" "}
                {kr(pt.aeldrecheck.formuegraense)} kr., og din personlige tillægsprocent er over 0.
              </p>
              <p>
                Tillægsprocenten er 100 for enlige med højst {kr(pt.tillaegsprocent.enlig.fradrag)} kr. om året ud over
                folkepensionen og falder ét procentpoint for hver {kr(pt.tillaegsprocent.enlig.kronerPrProcentpoint)} kr.
                over. For par er grænsen {kr(pt.tillaegsprocent.samlevende.fradrag)} kr. tilsammen. Her tæller din egen
                løn over {kr(pt.tillaegsprocent.arbejdsindkomstBundfradrag)} kr. med, selv om lønnen ikke sætter
                folkepensionen ned. Se hele beregningen på <Link href="/aeldrecheck">ældrecheck-siden</Link>.
              </p>
            </ContentSection>

            <ContentSection title="Hvornår kan jeg få folkepension, og hvornår udbetales den?">
              <p>
                Folkepensionsalderen følger dit fødselsår og er {sidsteKohort.helAar} år for dem, der er født i{" "}
                {sidsteKohort.fra.getFullYear()} eller senere. Find din præcise dato med{" "}
                <Link href="/pensionsalder">beregneren for folkepensionsalder</Link>. Du skal selv søge, og du kan søge
                seks måneder før.
              </p>
              <p>
                Folkepension udbetales den sidste hverdag i måneden. Udbetaling Danmark beregner den ud fra din
                forskudsopgørelse, så ret den, hvis din indkomst ændrer sig. Ellers kan du få for meget eller for lidt
                og få en efterregulering året efter.
              </p>
            </ContentSection>

            <ContentSection title="Det regner beregneren ikke med">
              <ul>
                <li>Brøkpension, hvis du har boet i udlandet i en del af årene mellem 15 år og folkepensionsalderen.</li>
                <li>Udskudt folkepension og det ventetillæg, du optjener.</li>
                <li>Varmetillæg, personligt tillæg og <Link href="/boligstoette">boligstøtte</Link>, som du søger for sig.</li>
                <li>Aktieudbytte op til {kr(fp.aktieudbytteFritaget)} kr., som ikke tæller med i pensionstillægget. Skriv kun udbytte over beløbet.</li>
                <li>Skat. Beløbene er før skat; se <Link href="/loen-efter-skat">løn efter skat</Link> for skatten af en indkomst.</li>
              </ul>
              <p>
                Beregningen er vejledende. Den endelige pension afgør Udbetaling Danmark, når året er gjort op.
              </p>
            </ContentSection>

            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/folkepension" />
            <RelateredeArtikler current="/folkepension" locale="da" />
          </>
        }
        sources={{
          verifiedAt: [pt.verifiedAt, fp.verifiedAt].sort().at(0),
          items: [
            { label: `Satser for folkepension ${aar}`, url: fp.source },
            { label: "borger.dk: Før du går på folkepension (grundbeløb, pensionstillæg og indkomstgrænser)", url: satserFor(2026).folkepension.source },
            { label: "borger.dk: Ældrecheck", url: pt.source },
            { label: "borger.dk: Din personlige tillægsprocent", url: pt.sourceTillaegsprocent },
            { label: "borger.dk: Når du er på folkepension (udbetaling)", url: PENSIONSALDER_KILDE.udbetalingUrl },
          ],
        }}
      >
        <FolkepensionBeregner fokus="folkepension" standardAar={aar} valgbareAar={valgbareAar()} />
      </CalculatorShell>
    </>
  );
}
