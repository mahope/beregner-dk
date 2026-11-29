import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import FratraedelsesgodtgoerelseBeregner from "@/components/FratraedelsesgodtgoerelseBeregner";
import { HvemSpoerger } from "@/components/job/HvemSpoerger";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { beregnFratraedelse } from "@/lib/fratraedelse";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { satserFor, valgbareAar } from "@/lib/satser";

export async function generateMetadata() {
  return generatePageMetadata("fratraedelsesgodtgoerelse");
}

const SATSER = satserFor(AKTIVT_AAR);
const FR = SATSER.fratraedelse;
const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;

/** Worked examples on the page: 40.000 kr. a month and 480.000 kr. a year. */
const EKSEMPLER = [12, 17].map((aar) => ({
  aar,
  r: beregnFratraedelse({ maanedsloen: 40_000, ansaettelsesAar: aar, aarsloen: 480_000, aar: AKTIVT_AAR })!,
}));

export default async function FratraedelsesgodtgoerelsePage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("fratraedelsesgodtgoerelse", "da")!;
  const [tolv, sytten] = EKSEMPLER;

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/fratraedelsesgodtgoerelse`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: "Fratrædelsesgodtgørelse", href: "/fratraedelsesgodtgoerelse" },
            ]}
          />
        }
        title={`Fratrædelsesgodtgørelse ${AKTIVT_AAR}`}
        intro={`1 måneds løn efter 12 år og 3 måneders løn efter 17 år, når du bliver opsagt. De første ${kr(FR.skattefriBundgraense)} er skattefri.`}
        next={[
          { href: "/opsigelsesvarsel", title: "Opsigelsesvarsel", description: "Find din sidste arbejdsdag og din anciennitet ved fratræden" },
          { href: "/dagpenge", title: "Dagpenge", description: "Se din dagpengesats, hvis du ikke har et nyt job" },
          { href: "/loen-efter-skat", title: "Løn efter skat", description: "Se hvad din løn i opsigelsesperioden giver efter skat" },
        ]}
        content={
          <>
            <ContentSection title="Hvem har ret til fratrædelsesgodtgørelse?" defaultOpen>
              <p>
                <strong>Kort svar:</strong> Du har ret, når du er funktionær, har været uafbrudt ansat i samme virksomhed i mindst 12 år
                på fratrædelsesdagen, og arbejdsgiveren opsiger dig eller bortviser dig uberettiget (funktionærlovens § 2 a).
              </p>
              <ul>
                <li>12 års ansættelse: 1 måneds løn.</li>
                <li>17 års ansættelse: 3 måneders løn.</li>
                <li>Siger du selv op, er der ingen godtgørelse efter loven.</li>
                <li>
                  Du beholder retten, selv om du går på pension, når du fratræder. Tidligere bortfaldt godtgørelsen ved alderspension fra
                  arbejdsgiverens pensionsordning, men den undtagelse er ophævet og står ikke længere i funktionærloven.
                </li>
              </ul>
              <p>
                Ancienniteten tæller på fratrædelsesdagen. Har du 11 år og 10 måneder, når du bliver opsagt, kan varslet bringe dig over
                12 år. Regn den ud med{" "}
                <Link href="/opsigelsesvarsel" className="font-medium text-accent underline underline-offset-2">
                  beregneren til opsigelsesvarsel
                </Link>
                .
              </p>
            </ContentSection>
            <ContentSection title={`Skat af fratrædelsesgodtgørelse i ${AKTIVT_AAR}`}>
              <p>
                De første {kr(FR.skattefriBundgraense)} pr. indkomstår er skattefri efter ligningslovens § 7 U. Beløbet reguleres ikke, og
                det deles med jubilæumsgratialer og gaver i anledning af fratrædelsen. Af resten betaler du{" "}
                {Math.round(SATSER.skat.amBidrag * 100)} % AM-bidrag og almindelig skat.
              </p>
              <p>
                <strong>Eksempel med en månedsløn på {kr(40_000)} og en årsløn på {kr(480_000)}:</strong>
              </p>
              {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
              <div className="mb-scroll-x not-prose mt-2" role="region" aria-label="Eksempler på fratrædelsesgodtgørelse" tabIndex={0}>
                <table className="w-full min-w-[30rem] border-collapse text-[0.9375rem] tabular-nums">
                  <thead>
                    <tr className="bg-surface-2">
                      <th scope="col" className="border border-line p-3 text-left">Ansat</th>
                      <th scope="col" className="border border-line p-3 text-left">Godtgørelse</th>
                      <th scope="col" className="border border-line p-3 text-left">AM-bidrag og skat (skøn)</th>
                      <th scope="col" className="border border-line p-3 text-left">Efter skat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[tolv, sytten].map(({ aar, r }) => (
                      <tr key={aar}>
                        <td className="border border-line p-3">{aar} år</td>
                        <td className="border border-line p-3">{kr(r.godtgoerelse)}</td>
                        <td className="border border-line p-3">{kr(r.amBidrag + r.skat)}</td>
                        <td className="border border-line p-3">{kr(r.udbetalt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4">
                Skatten er regnet med gennemsnitlig kommuneskat og uden kirkeskat. Kommer godtgørelsen oven i en høj løn, kan en del af den
                også udløse mellemskat eller topskat.
              </p>
            </ContentSection>
            <ContentSection title="Hvad tæller med som løn?">
              <p>
                Godtgørelsen beregnes af din løn på fratrædelsestidspunktet. Faste tillæg, arbejdsgiverens pensionsbidrag og værdien af
                faste personalegoder som fri bil, fri telefon og internet tæller med. Engangsbeløb som en årlig bonus regnes typisk med som
                et gennemsnit pr. måned.
              </p>
            </ContentSection>
            <ContentSection title="Andre godtgørelser ved opsigelse">
              <ul>
                <li>
                  <strong>Usaglig opsigelse (§ 2 b):</strong> Er opsigelsen ikke rimeligt begrundet, og har du været ansat i mindst 1 år,
                  kan du få en godtgørelse oveni. Den fastsættes konkret og afhænger af din alder og ansættelsestid.
                </li>
                <li>
                  <strong>Fratrædelsesaftale:</strong> Mange aftaler en større godtgørelse ved forhandling. Den skattefri del på{" "}
                  {kr(FR.skattefriBundgraense)} gælder også her, men kun én gang pr. indkomstår.
                </li>
                <li>
                  <strong>Overenskomst:</strong> Nogle overenskomster giver godtgørelse ved kortere ansættelse end funktionærloven.
                </li>
              </ul>
            </ContentSection>
            <HvemSpoerger
              steder={[
                { hvem: "Din fagforening", hvornaar: "før du skriver under på en fratrædelsesaftale, og hvis du mener, opsigelsen er usaglig." },
                { hvem: "Skattestyrelsen", hvornaar: "hvis godtgørelsen skal indbetales på en pensionsordning, eller hvis du får flere skattefri beløb i samme år." },
                { hvem: "Din a-kasse", hvornaar: "når du er opsagt, og før du indgår en aftale. Løn for en opsigelsesperiode, du ikke arbejder i, kan udskyde dine dagpenge, og a-kassen kan vurdere, hvordan din aftale tæller." },
              ]}
            />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/fratraedelsesgodtgoerelse" />
          </>
        }
        sources={{
          verifiedAt: FR.verifiedAt,
          items: [
            { label: "Funktionærloven § 2 a (Retsinformation)", url: FR.lovSource },
            { label: "Den juridiske vejledning C.A.3.5.1, bundfradrag efter LL § 7 U", url: FR.source },
          ],
        }}
      >
        <FratraedelsesgodtgoerelseBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
      </CalculatorShell>
    </>
  );
}
