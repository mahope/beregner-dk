import Breadcrumbs from "@/components/Breadcrumbs";
import FleksjobBeregner from "@/components/FleksjobBeregner";
import { HvemSpoerger } from "@/components/job/HvemSpoerger";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { ForeloebigSats } from "@/components/ui";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { beregnFleksjob, fleksTilskudBortfaldVed, maanedsloenFraTimer } from "@/lib/fleksjob";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { satserFor, valgbareAar } from "@/lib/satser";

export async function generateMetadata() {
  return generatePageMetadata("fleksjob");
}

const FJ = satserFor(AKTIVT_AAR).fleksjob;
const DAGPENGE = satserFor(AKTIVT_AAR).dagpenge;
const FLEKS_FELTER = ["fleksjob.loenindtaegtsGraense"] as const;
const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;
const pct = (andel: number) => `${Math.round(andel * 100)} %`;

/** Example rows: 200 kr. an hour, 10 to 25 hours a week, no pension. */
const RAEKKER = [10, 15, 20, 25].map((timer) => {
  const loen = maanedsloenFraTimer(200, timer);
  return { timer, loen, r: beregnFleksjob({ loen, satser: FJ })! };
});

export default async function FleksjobPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("fleksjob", "da")!;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/fleksjob`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: "Fleksjob", href: "/fleksjob" },
            ]}
          />
        }
        title={`Fleksjob beregner ${AKTIVT_AAR}`}
        intro="Skriv din løn for de timer, du arbejder, så får du fleksløntilskuddet og din samlede indkomst før skat."
        next={[
          { href: "/loen-efter-skat", title: "Løn efter skat", description: "Se hvad din samlede indkomst giver efter skat" },
          { href: "/foertidspension", title: "Førtidspension", description: "Sammenlign med førtidspension og modregningen" },
          { href: "/sygedagpenge", title: "Sygedagpenge", description: "Se hvad du får, hvis du bliver syg i dit fleksjob" },
        ]}
        content={
          <>
            <ContentSection title={`Sådan beregnes løn i fleksjob i ${AKTIVT_AAR}`} defaultOpen>
              <ForeloebigSats aar={AKTIVT_AAR} felter={FLEKS_FELTER} />
              <p>
                <strong>Kort svar:</strong> Din indkomst er lønnen fra arbejdsgiveren for de timer, du arbejder, plus fleksløntilskud fra
                kommunen. Tilskuddet starter ved {kr(FJ.maksTilskudMaaned)} om måneden og bliver mindre, jo mere du tjener.
              </p>
              <ol>
                <li>
                  Kommunen tager udgangspunkt i {kr(FJ.maksTilskudMaaned)} Det er {pct(FJ.maksTilskudAndelAfDagpenge)} af den højeste dagpengesats på{" "}
                  {kr(DAGPENGE.fuldtid)} i {AKTIVT_AAR}.
                </li>
                <li>
                  Tilskuddet nedsættes med {pct(FJ.nedsaettelseLav)} af din løn inkl. pension op til {kr(FJ.loenindtaegtsGraense)} om
                  måneden.
                </li>
                <li>Af lønnen over grænsen nedsættes det med {pct(FJ.nedsaettelseHoej)}.</li>
                <li>Løn og tilskud kan tilsammen højst blive den løn, stillingen giver på fuld tid.</li>
                <li>
                  Kommunen trækker {pct(FJ.atpPct)} i ATP-bidrag af tilskuddet, dog højst {kr(FJ.atpMaks)} om måneden.
                </li>
              </ol>
              <p>
                Tilskuddet er væk, når lønnen inkl. pension når ca. {kr(fleksTilskudBortfaldVed(FJ))} om måneden.
              </p>
            </ContentSection>
            <ContentSection title="Eksempler: timeløn på 200 kr.">
              {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
              <div className="mb-scroll-x not-prose" role="region" aria-label="Eksempler på løn i fleksjob" tabIndex={0}>
                <table className="w-full min-w-[30rem] border-collapse text-[0.9375rem] tabular-nums">
                  <caption className="sr-only">Løn, fleksløntilskud og samlet indkomst ved 200 kr. i timen uden pension</caption>
                  <thead>
                    <tr className="bg-surface-2">
                      <th scope="col" className="border border-line p-3 text-left">Timer om ugen</th>
                      <th scope="col" className="border border-line p-3 text-left">Løn</th>
                      <th scope="col" className="border border-line p-3 text-left">Fleksløntilskud efter ATP</th>
                      <th scope="col" className="border border-line p-3 text-left">I alt før skat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RAEKKER.map(({ timer, loen, r }) => (
                      <tr key={timer}>
                        <td className="border border-line p-3">{timer}</td>
                        <td className="border border-line p-3">{kr(loen)}</td>
                        <td className="border border-line p-3">{kr(r.tilskudEfterAtp)}</td>
                        <td className="border border-line p-3">{kr(r.samletIndkomst)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4">
                Hver ekstra time giver mindre, end timelønnen siger, fordi tilskuddet falder. Under grænsen beholder du{" "}
                {pct(1 - FJ.nedsaettelseLav)} af en lønkrone, over grænsen {pct(1 - FJ.nedsaettelseHoej)}.
              </p>
            </ContentSection>
            <ContentSection title="Hvem kan få fleksjob?">
              <p>
                Fleksjob er for dig, der har en varigt og væsentligt nedsat arbejdsevne og ikke kan arbejde på almindelige vilkår. Det er
                kommunens rehabiliteringsteam, der vurderer det, og kommunen afgør, om du kan få fleksjob. Du får løn for de timer, du
                arbejder, og du kan arbejde ned til få timer om ugen.
              </p>
              <p>
                Er du ledig og visiteret til fleksjob, kan du få ledighedsydelse fra kommunen, til du finder et job. Bliver du syg, får du løn eller
                sygedagpenge for dine timer, og kommunen fortsætter med tilskuddet.
              </p>
            </ContentSection>
            <ContentSection title="Pension, ferie og skat i fleksjob">
              <p>
                Pension, som arbejdsgiveren betaler, tæller med i den løn, der nedsætter tilskuddet. Den kommer ikke til udbetaling nu, men
                lægges til din pension. Fleksløntilskuddet er skattepligtigt som personlig indkomst, men du betaler ikke AM-bidrag af
                tilskuddet. Feriegodtgørelse og løn under ferie nedsætter også tilskuddet, så tag den med, når du regner.
              </p>
            </ContentSection>
            <HvemSpoerger
              steder={[
                { hvem: "Jobcentret i din kommune", hvornaar: "når du vil vide, om du kan blive visiteret til fleksjob, og når dit tilskud skal regnes ud for en konkret måned." },
                { hvem: "Din fagforening", hvornaar: "når løn, timer og pension i fleksjobbet skal aftales med arbejdsgiveren." },
                { hvem: "Udbetaling Danmark", hvornaar: "hvis du overvejer at gå fra fleksjob til førtidspension, tidlig pension eller folkepension." },
              ]}
            />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/fleksjob" />
          </>
        }
        sources={{
          verifiedAt: FJ.verifiedAt,
          items: [
            { label: `Satser for fleksløntilskud ${AKTIVT_AAR}`, url: FJ.source },
            { label: "Vejledning om fleksløntilskud (VEJ nr. 9258 af 24/4-2024)", url: FJ.vejledningSource },
          ],
        }}
      >
        <FleksjobBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
      </CalculatorShell>
    </>
  );
}
