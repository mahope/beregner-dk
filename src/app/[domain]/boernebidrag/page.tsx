import { AdSlot } from "@/components/ads/AdBanner";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getLocale, getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import BoernebidragBeregner from "@/components/BoernebidragBeregner";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import Sidebar from "@/components/Sidebar";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { valgbareAar } from "@/lib/satser";
import {
  BOERNEBIDRAG_KILDE,
  BOERNEBIDRAG_KILDE_URL,
  FRADRAGSVAERDI_PCT,
  MAX_ANTAL_BOERN,
  boernebidragEksempel,
  boernebidragSatserFor,
  boernebidragSatsKilde,
  formaterGrae,
  indkomstNiveauRækker,
} from "@/lib/boernebidrag";
import { AarTitel, AarBeskrivelse, AarFaq } from "@/components/AarSide";
import { AarIndhold } from "@/components/AarIndhold";

/** Copy for one rate year. */
function Brodtekst({ aar }: { aar: number }) {
  const SATSER_VIST = boernebidragSatserFor(aar);
  const satsKilde = boernebidragSatsKilde(aar);
  const eksempel = boernebidragEksempel(aar);
  const niveauer = indkomstNiveauRækker(aar);

  return (
    <>
      <div className="mt-12 prose dark:prose-invert max-w-none">
        <h2>Sådan regnes børnebidraget ud</h2>
        <p>
          Normalbidraget er det beløb, der gælder, når indkomsten ikke udløser et
          forhøjet bidrag. I {aar} består det af et grundbeløb og et
          tillæg:
        </p>
        <p>
          <strong>
            {kr(SATSER_VIST.grundbeloebMaaned)} kr. + {kr(SATSER_VIST.tillaegMaaned)} kr. ={" "}
            {kr(SATSER_VIST.normalbidragMaaned)} kr. pr. måned pr. barn
          </strong>
        </p>
        <p>
          Et forhøjet bidrag er altid normalbidraget plus en procentsats af{" "}
          <strong>grundbeløbet</strong> — ikke af hele normalbidraget. Ved 100 % bliver
          regnestykket {kr(SATSER_VIST.grundbeloebMaaned)} +{" "}
          {kr(SATSER_VIST.grundbeloebMaaned)} + {kr(SATSER_VIST.tillaegMaaned)} ={" "}
          <strong>{kr(SATSER_VIST.grundbeloebMaaned * 2 + SATSER_VIST.tillaegMaaned)} kr.</strong>{" "}
          Det er netop den detalje, der gør forskellen mellem at regne af grundbeløbet og
          af hele normalbidraget.
        </p>

        <h2>Hvilke indkomstgrænser udløser et forhøjet bidrag?</h2>
        <p>
          Grænserne er de vejledende beløb fra indkomstoversigten for{" "}
          {aar}. De stiger med antallet af børn, og beregneren har en
          kolonne for 1 til {MAX_ANTAL_BOERN} børn:
        </p>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Tillæg</th>
                {Array.from({ length: MAX_ANTAL_BOERN }, (_, i) => i + 1).map((n) => (
                  <th key={n}>{n === 1 ? "1 barn" : `${n} børn`}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {niveauer.map((niveau) => (
                <tr key={niveau.niveauPct}>
                  <td>
                    <strong>{niveau.niveauPct} %</strong>
                  </td>
                  {niveau.grae.map((graense, i) => (
                    <td key={i}>{formaterGrae(graense)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Grænserne er kumulative: en indkomst over 200 %-grænsen er også over
          100 %-grænsen, så det højeste niveau, indkomsten når, er det, der gælder.
        </p>

        <h2>Hvad koster det, og hvad får du i skat?</h2>
        <p>
          Familieretshusets eget regneeksempel er én bidragsbetaler med{" "}
          {kr(eksempel.aarligIndomst)} kr. i årlig indkomst og ét barn. Indkomsten
          rammer 100 %-niveauet, og bidraget bliver{" "}
          <strong>{kr(eksempel.bidragPrBarnMaaned)} kr. pr. måned</strong> — altså{" "}
          {kr(eksempel.bidragSamletAar)} kr. om året.
        </p>
        <p>
          Betaler du normalbidraget, kan du trække grundbeløbet fra:{" "}
          {kr(SATSER_VIST.grundbeloebMaaned)} kr. pr. måned pr. barn. Er bidraget
          aftalt i stedet, er fradraget beløbet minus tillægget på{" "}
          {kr(SATSER_VIST.tillaegMaaned)} kr. Ved ca. {FRADRAGSVAERDI_PCT} %
          fradragsværdi svarer det til omkring{" "}
          <strong>
            {kr(Math.round((SATSER_VIST.grundbeloebMaaned * FRADRAGSVAERDI_PCT) / 100))} kr.
          </strong>{" "}
          pr. måned pr. barn. Et forhøjet bidrag giver større fradrag: du trækker hele
          bidraget fra minus tillægget.
        </p>

        <h2>Hvad beregneren ikke tager med</h2>
        <p>
          Regnestykket dækker normalbidraget og det forhøjede bidrag. Samvær, et
          hjemmetilskud, en aftale mellem forældrene eller andre forhold kan ændre det
          endelige beløb, og det er Familieretshuset eller forældrene selv, der
          fastsætter det. Beregneren viser størrelsen — ikke en afgørelse.
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-400 p-4 my-6 not-prose rounded">
          <p className="font-medium text-blue-800 dark:text-blue-300">Vejledende beregning</p>
          <p className="text-blue-700 dark:text-blue-400">
            Indkomstgrænserne er de vejledende beløb for {aar}. De faktiske
            tal fastsættes af Familieretshuset eller i en aftale mellem forældrene, så
            brug beregneren til at forstå størrelsen — ikke som dokumentation.
          </p>
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 not-prose">
          Satser og indkomstgrænser: {satsKilde.tekst} (læst {satsKilde.verifiedAt}). Beregning:{" "}
          {BOERNEBIDRAG_KILDE.beregning}. Skat:{" "}
          {BOERNEBIDRAG_KILDE_URL.skat} (læst{" "}
          {BOERNEBIDRAG_KILDE.verifiedAt}).
        </p>
      </div>
    </>
  );
}

export async function generateMetadata() {
  return generatePageMetadata("boernebidrag");
}

const kr = (n: number) => n.toLocaleString("da-DK");

export default async function BoernebidragPage() {
  const locale = await getLocale();
  const domainConfig = await getCurrentDomainConfig();
  const pageData =
    getPageData("boernebidrag", locale) || getPageData("boernebidrag", "da")!;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/boernebidrag`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <Breadcrumbs
          items={[
            { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
            { name: pageData.title, label: <AarTitel slug="boernebidrag" locale={locale} />, href: "/boernebidrag" },
          ]}
        />

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4"><AarTitel slug="boernebidrag" locale={locale} /></h1>
          <p className="text-lg text-gray-600 dark:text-gray-400"><AarBeskrivelse slug="boernebidrag" locale={locale} /></p>
        </div>

        <BoernebidragBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
        <AdSlot />

        <AarIndhold>{(aar) => <Brodtekst aar={aar} />}</AarIndhold>

        <section className="mt-12">
          <AarFaq slug="boernebidrag" locale={locale} title="Ofte stillede spørgsmål om børnebidrag" />
        </section>

        <section className="mt-12">
          <RelatedCalculators current="/boernebidrag" />
          <RelateredeArtikler current="/boernebidrag" locale={locale} />
        </section>
      </div>

      <Sidebar currentHref="/boernebidrag" />
    </div>
  );
}
