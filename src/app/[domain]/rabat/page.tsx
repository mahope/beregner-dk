import Link from "next/link";
import { generatePageMetadata } from "@/lib/page-helpers";
import { findRabatProcent, prisEfterRabat, RABAT_OPGAVER_PRIS, RABAT_OPGAVER_PROCENT } from "@/lib/rabat";
import { formatBelob } from "@/lib/format";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import RabatBeregner from "@/components/RabatBeregner";
import FAQ from "@/components/FAQ";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedCalculators from "@/components/RelatedCalculators";
import Sidebar from "@/components/Sidebar";

export async function generateMetadata() {
  return generatePageMetadata("rabat");
}

export default async function RabatPage() {
  const domainConfig = await getCurrentDomainConfig();
  const locale = domainConfig.locale;
  const pageData = getPageData("rabat", locale) || getPageData("rabat", "da")!;

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1 min-w-0">
        <CalculatorSchema
          name={pageData.schemaName}
          description={pageData.schemaDescription}
          url={`${domainConfig.baseUrl}/rabat`}
          category={pageData.schemaCategory}
        />
        <FAQSchema items={pageData.faqItems} />
        <Breadcrumbs
          items={[
            { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
            { name: pageData.title, href: "/rabat" },
          ]}
        />

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{pageData.title}</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">{pageData.description}</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 md:p-8 mb-8">
          <RabatBeregner />
        </div>

        {locale === "da" && (
          <div className="prose dark:prose-invert max-w-none mb-8">
            <h2>Sådan bruger du rabatberegneren</h2>
            <p>
              Rabatberegneren har to tilstande: <strong>Pris efter rabat</strong> og{" "}
              <strong>Find rabatprocent</strong>.
            </p>
            <p>
              I <strong>Pris efter rabat</strong>-tilstanden indtaster du originalprisen og
              rabatprocenten. Beregneren viser, hvor mange kroner du sparer, og hvad den endelige
              pris bliver. Fx: En vare til 400 kr med 25% rabat — du sparer 100 kr og betaler 300 kr.
            </p>
            <p>
              I <strong>Find rabatprocent</strong>-tilstanden indtaster du originalprisen og
              tilbudsprisen. Beregneren regner ud, hvor mange procent rabat du får. Fx: En vare
              til 400 kr på tilbud til 300 kr giver 25% rabat.
            </p>
            <h2>Hvad betyder rabat?</h2>
            <p>
              Rabat betyder, at du får et afslag i prisen — oftest angivet som en procentdel af
              den oprindelige pris. I Danmark er det almindeligt at se tilbud som "25% rabat" eller
              "Køb 3, betal for 2". Beregneren hjælper dig med at gennemskue, hvad du reelt sparer.
            </p>
            <h2>Eksempler: pris efter rabat</h2>
            <p>
              Prisen efter rabat er originalprisen gange (100 − rabatprocenten) ÷ 100. En rabat på
              65 % betyder altså, at du betaler 35 % af prisen. Priserne i tabellerne er valgte
              regneeksempler, ikke aktuelle butikspriser, og de har ingen ekstern kilde. Rabat og
              slutpris er regnet med samme funktion som beregneren.
            </p>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Vare</th>
                    <th>Normalpris</th>
                    <th>Rabat</th>
                    <th>Du sparer</th>
                    <th>Du betaler</th>
                  </tr>
                </thead>
                <tbody>
                  {RABAT_OPGAVER_PRIS.map((o) => {
                    const r = prisEfterRabat(o.pris, o.procent)!;
                    return (
                      <tr key={o.vare}>
                        <td>{o.vare}</td>
                        <td>{formatBelob(o.pris, "da", 2)} kr.</td>
                        <td>{o.procent} %</td>
                        <td>{formatBelob(r.besparelse, "da", 2)} kr.</td>
                        <td>{formatBelob(r.prisEfterRabat, "da", 2)} kr.</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <h2>Eksempler: find rabatprocenten</h2>
            <p>
              Kender du begge priser, er rabatprocenten besparelsen delt med normalprisen, ganget med
              100. Det bruges, når en vare er sat ned med et beløb, eller når et tilbud skal
              sammenlignes med normalprisen.
            </p>
            <div className="overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Vare</th>
                    <th>Normalpris</th>
                    <th>Tilbudspris</th>
                    <th>Rabat i kr.</th>
                    <th>Rabat i %</th>
                  </tr>
                </thead>
                <tbody>
                  {RABAT_OPGAVER_PROCENT.map((o) => {
                    const r = findRabatProcent(o.pris, o.efter)!;
                    return (
                      <tr key={o.vare}>
                        <td>{o.vare}</td>
                        <td>{formatBelob(o.pris, "da", 2)} kr.</td>
                        <td>{formatBelob(o.efter, "da", 2)} kr.</td>
                        <td>{formatBelob(r.besparelse, "da", 2)} kr.</td>
                        <td>{formatBelob(r.besparelseProcent, "da", 1)} %</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <h2>Tilbud med flere varer</h2>
            <p>
              Ved &quot;to for&quot; eller &quot;billigste gratis&quot; skal du først finde, hvad varerne koster
              hver for sig, og så sammenligne. Regn tilbuddet om til en pris pr. stk. i{" "}
              <Link href="/enhedspris">enhedsprisberegneren</Link>, og find derefter rabatten her. Er
              der moms i prisen, kan du trække den ud i <Link href="/moms">momsberegneren</Link>.
              Andre procentstykker, som &quot;hvad er 25 % af 400&quot;, regner du i{" "}
              <Link href="/procent">procentberegneren</Link>.
            </p>
            <p>
              Gælder et tilbud kun i et par timer, kan <Link href="/tidsberegner">tidsberegneren</Link>{" "}
              hurtigt vise, hvor lang tid der er tilbage, til det udløber.
            </p>
          </div>
        )}

        <div className="mb-8">
          <FAQ items={pageData.faqItems} />
        </div>

        <RelatedCalculators current="/rabat" />
      </div>
      <Sidebar currentHref="/rabat" />
    </div>
  );
}