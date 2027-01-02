import { AdSlot } from "@/components/ads/AdBanner";
import Link from "next/link";
import { generatePageMetadata } from "@/lib/page-helpers";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import BefordringsfradragBeregner from "@/components/BefordringsfradragBeregner";
import FAQ from "@/components/FAQ";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import RelateredeArtikler from "@/components/RelateredeArtikler";
import Sidebar from "@/components/Sidebar";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { koerselsAendring, koerselsTal } from "@/lib/befordringsfradrag-tekst";
import { valgbareAar } from "@/lib/satser";

export async function generateMetadata() {
  return generatePageMetadata("befordringsfradrag");
}

export default async function BefordringsfradragPage() {
  const domainConfig = await getCurrentDomainConfig();
  const locale = domainConfig.locale;
  const pageData = getPageData("befordringsfradrag", locale) || getPageData("befordringsfradrag", "da")!;
  const aarene = valgbareAar();
  const tal = aarene.map((aar) => koerselsTal(aar));
  const vist = koerselsTal(AKTIVT_AAR);
  const aendring = aarene.map((aar) => koerselsAendring(aar)).find((t) => t !== null) ?? null;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/befordringsfradrag`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <Breadcrumbs
          items={[
            { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
            { name: pageData.title, href: "/befordringsfradrag" },
          ]}
        />

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{pageData.title}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{pageData.description}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 md:p-8 mb-8">
          <BefordringsfradragBeregner standardAar={AKTIVT_AAR} valgbareAar={aarene} />
        </div>
        <AdSlot />

        {locale === "da" && (
          <div className="prose dark:prose-invert max-w-none mb-8">
            <h2>Sådan bruger du befordringsfradrag-beregneren</h2>
            <p>
              Befordringsfradrag (kørsel mellem hjem og arbejde) kan trækkes fra i skat, hvis din
              samlede daglige transport er over <strong>24 km</strong> (12 km hver vej, for skatten
              regner med km tur/retur). Indtast dine km pr. dag, antal arbejdsdage og indkomst for
              at se, hvor meget du får i fradrag og i skattebesparelse.
            </p>
            <h2>Satser for befordringsfradrag {aarene.join(" og ")}</h2>
            <div className="not-prose overflow-x-auto">
              <table className="min-w-full text-sm">
                <caption className="sr-only">Kilometersatser og ekstra fradrag pr. år</caption>
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 text-left">
                    <th scope="col" className="py-2 pr-4">Sats</th>
                    {tal.map((t) => (
                      <th key={t.aar} scope="col" className="py-2 pr-4">{t.aar}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { navn: "25-120 km pr. dag", felt: (t: (typeof tal)[number]) => `${t.lav} kr./km` },
                    { navn: "Over 120 km pr. dag", felt: (t: (typeof tal)[number]) => `${t.hoej} kr./km` },
                    { navn: "Yderkommuner og visse småøer", felt: (t: (typeof tal)[number]) => `${t.yder} kr./km` },
                    { navn: "Ekstra fradrag, højst", felt: (t: (typeof tal)[number]) => `${t.ekstraMax} kr.` },
                    { navn: "Ekstra fradrag aftrappes", felt: (t: (typeof tal)[number]) => `${t.aftrapningFra}-${t.ekstraGraense} kr.` },
                  ].map((r) => (
                    <tr key={r.navn} className="border-b border-gray-100 dark:border-gray-800">
                      <th scope="row" className="py-2 pr-4 font-normal">{r.navn}</th>
                      {tal.map((t) => (
                        <td key={t.aar} className="py-2 pr-4 tabular-nums">{r.felt(t)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              I {vist.aar} er satserne{" "}
              <strong>{vist.lav} kr./km for 25-120 km</strong> og{" "}
              <strong>{vist.hoej} kr./km for kørsel over 120 km</strong> dagligt. I yderkommuner og
              visse småøer er satsen <strong>{vist.yder} kr./km</strong>.
              {aendring && <> {aendring}</>}
            </p>
            <h2>Brofradrag</h2>
            <p>
              Krydser du Storebælts- eller Øresundsbroen på vej til arbejde, kan du lægge et ekstra
              fradrag pr. tur oveni, fx{" "}
              <strong>{vist.broStorebaelt} kr. pr. Storebæltspassage i bil</strong> og{" "}
              <strong>{vist.broOeresund} kr. pr. Øresundspassage i bil</strong>. Bruger du tog eller anden offentlig
              transport over broen, er satsen lavere.
            </p>
            <h2>Ekstra befordringsfradrag</h2>
            <p>
              Har du en årlig indkomst under{" "}
              <strong>{vist.ekstraGraense} kr.</strong> før AM-bidrag i {vist.aar}, får du et ekstra fradrag på{" "}
              <strong>{vist.ekstraPct} % af kørselsfradraget</strong>, dog højst <strong>{vist.ekstraMax} kr.</strong> Over{" "}
              {vist.aftrapningFra} kr. nedtrappes det gradvist.
            </p>
            <h2>Kører du i arbejdet?</h2>
            <p>
              Kørselsfradraget gælder turen mellem hjem og fast arbejdsplads. Kører du i din egen bil
              for arbejdsgiveren, fx ud til kunder, kan du i stedet få skattefri{" "}
              <Link href="/koerselsgodtgoerelse">kørselsgodtgørelse</Link> efter statens takst. Du kan
              ikke få både fradrag og godtgørelse for den samme kørsel.
            </p>
          </div>
        )}

        <div className="mb-8">
          <FAQ items={pageData.faqItems} />
        </div>

        <RelatedCalculators current="/befordringsfradrag" />
        <RelateredeArtikler current="/befordringsfradrag" locale={locale} />
      </div>
      <Sidebar currentHref="/befordringsfradrag" />
    </div>
  );
}