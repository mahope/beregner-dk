import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { HvemSpoerger } from "@/components/job/HvemSpoerger";
import OpsigelsesvarselBeregner from "@/components/OpsigelsesvarselBeregner";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { formatDato } from "@/lib/barsel/dato";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { beregnOpsigelse, formatAnsaettelsestid, OPSIGELSESVARSEL_TABEL, standardDatoIso } from "@/lib/opsigelse";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { satserFor } from "@/lib/satser";

export async function generateMetadata() {
  return generatePageMetadata("opsigelsesvarsel");
}

const FRATRAEDELSE = satserFor(AKTIVT_AAR).fratraedelse;

/** Worked example: hired 1 March, notice on 15 November three years later. */
function eksempel(aar: number) {
  const ansat = `${aar - 3}-03-01`;
  const opsagt = `${aar}-11-15`;
  return { ansat, opsagt, r: beregnOpsigelse({ ansat, opsagt, part: "arbejdsgiver" })! };
}

export default async function OpsigelsesvarselPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("opsigelsesvarsel", "da")!;
  const standardDato = standardDatoIso();
  const eks = eksempel(Number(standardDato.slice(0, 4)));

  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/opsigelsesvarsel`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: "Opsigelsesvarsel", href: "/opsigelsesvarsel" },
            ]}
          />
        }
        title="Opsigelsesvarsel"
        intro="Skriv din ansættelsesdato og datoen for opsigelsen, så får du dit varsel og din sidste arbejdsdag efter funktionærloven."
        next={[
          { href: "/fratraedelsesgodtgoerelse", title: "Fratrædelsesgodtgørelse", description: "Har du været ansat i 12 eller 17 år? Se beløbet og skatten" },
          { href: "/dagpenge", title: "Dagpenge", description: "Se hvad du får, hvis du ikke har et nyt job, når du fratræder" },
          { href: "/feriepenge", title: "Feriepenge", description: "Regn de feriepenge ud, der udbetales ved fratræden" },
        ]}
        content={
          <>
            <ContentSection title="Opsigelsesvarsel efter funktionærloven" defaultOpen>
              <p>
                <strong>Kort svar:</strong> Opsiger arbejdsgiveren dig, er varslet mellem 1 og 6 måneder efter, hvor længe du har været
                ansat. Siger du selv op, er det 1 måned. Du fratræder altid ved udgangen af en måned.
              </p>
              {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
              <div className="mb-scroll-x not-prose mt-4" role="region" aria-label="Opsigelsesvarsel efter ansættelsestid" tabIndex={0}>
                <table className="w-full min-w-[22rem] border-collapse text-[0.9375rem] tabular-nums">
                  <caption className="sr-only">Arbejdsgiverens opsigelsesvarsel efter ansættelsestid ved opsigelsen</caption>
                  <thead>
                    <tr className="bg-surface-2">
                      <th scope="col" className="border border-line p-3 text-left">Ansat ved opsigelsen</th>
                      <th scope="col" className="border border-line p-3 text-left">Varsel fra arbejdsgiveren</th>
                    </tr>
                  </thead>
                  <tbody>
                    {OPSIGELSESVARSEL_TABEL.map((r) => (
                      <tr key={r.ansaettelse}>
                        <td className="border border-line p-3">{r.ansaettelse}</td>
                        <td className="border border-line p-3">{r.varsel}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4">
                Tabellen gælder for en opsigelse ved udgangen af en måned. Beregneren regner på din præcise dato, så du kan se, om du
                lige når et højere varsel.
              </p>
            </ContentSection>
            <ContentSection title="Sådan finder du din sidste arbejdsdag">
              <p>
                Varslet begynder først at løbe fra den 1. i måneden efter opsigelsen, og det slutter ved en måneds udgang. Derfor kan to
                opsigelser med få dages mellemrum give samme fratrædelsesdag.
              </p>
              <p>
                <strong>Eksempel:</strong> Du er ansat {formatDato(eks.ansat)} og bliver opsagt {formatDato(eks.opsagt)}. Du har været ansat i{" "}
                {formatAnsaettelsestid(eks.r.tidVedOpsigelse)}, så varslet er {eks.r.varselMaaneder} måneder. Det løber fra 1. december, og din sidste arbejdsdag
                er {formatDato(eks.r.fratraedelsesdato!)}.
              </p>
              <p>
                Varslet skal kunne løbe ud inden for den ansættelsesperiode, det hører til. Det er grunden til, at varslet stiger allerede
                ved 2 år og 9 måneder, 5 år og 8 måneder og 8 år og 7 måneder og ikke først ved 3, 6 og 9 år.
              </p>
            </ContentSection>
            <ContentSection title="Undtagelser: prøvetid, 120-dages-reglen og din egen opsigelse">
              <ul>
                <li>
                  <strong>Prøvetid:</strong> Er det aftalt skriftligt, at du er på prøve i højst 3 måneder, kan arbejdsgiveren opsige dig med
                  14 dages varsel. Det er nok, at opsigelsen gives inden prøvetiden slutter. Fratrædelsen må gerne ligge efter.
                </li>
                <li>
                  <strong>120-dages-reglen:</strong> Står den i din kontrakt, og har du haft 120 sygedage med løn inden for 12 måneder, kan
                  du opsiges med 1 måneds varsel. Opsigelsen skal gives lige efter den 120. sygedag, mens du stadig er syg.
                </li>
                <li>
                  <strong>Du siger selv op:</strong> 1 måneds varsel til udgangen af en måned, uanset ansættelsestid. Er du på prøve, kræver
                  loven intet varsel, men din kontrakt gør det ofte.
                </li>
                <li>
                  <strong>Tjenestebolig:</strong> Har du en tjenestebolig, er arbejdsgiverens varsel mindst 3 måneder.
                </li>
              </ul>
            </ContentSection>
            <ContentSection title="Fratrædelsesgodtgørelse, fritstilling og feriepenge">
              <p>
                Opsiges du efter 12 eller 17 års ansættelse, har du ret til 1 eller 3 måneders løn i fratrædelsesgodtgørelse. Ancienniteten
                tæller på fratrædelsesdagen, så varslet kan bringe dig over grænsen. De første{" "}
                {FRATRAEDELSE.skattefriBundgraense.toLocaleString("da-DK")} kr. er skattefri. Se beløbet i{" "}
                <Link href="/fratraedelsesgodtgoerelse" className="font-medium text-accent underline underline-offset-2">
                  beregneren til fratrædelsesgodtgørelse
                </Link>
                .
              </p>
              <p>
                Bliver du fritstillet, får du løn i hele opsigelsesperioden uden at arbejde. Finder du et nyt job i perioden, kan
                arbejdsgiveren modregne din nye løn i perioden efter de første 3 måneder, medmindre andet er aftalt. Dine optjente
                feriepenge bliver udbetalt eller overført, når du fratræder.
              </p>
            </ContentSection>
            <ContentSection title="Er du ikke funktionær?">
              <p>
                Funktionærloven gælder, når du arbejder mere end 8 timer om ugen i gennemsnit og har kontor-, handels-, teknisk, klinisk
                eller ledende arbejde. Er du timelønnet eller faglært under en overenskomst, står dit varsel i overenskomsten, og det er
                ofte kortere. Spørg din fagforening.
              </p>
            </ContentSection>
            <HvemSpoerger
              steder={[
                { hvem: "Din fagforening", hvornaar: "når du er i tvivl, om opsigelsen er rimelig, om du er funktionær, eller hvad din overenskomst siger om varslet." },
                { hvem: "Din a-kasse", hvornaar: "så snart du er opsagt. Du skal melde dig ledig senest første dag uden løn for at få dagpenge fra start." },
                { hvem: "En advokat", hvornaar: "hvis du skal forhandle en fratrædelsesaftale eller mener, du er blevet bortvist uberettiget." },
              ]}
            />
            <FaqSection items={pageData.faqItems} />
            <RelatedCalculators current="/opsigelsesvarsel" />
          </>
        }
        sources={{
          verifiedAt: FRATRAEDELSE.verifiedAt,
          items: [{ label: "Funktionærloven, LBK nr. 1002 af 24/8-2017 (Retsinformation)", url: FRATRAEDELSE.lovSource }],
        }}
      >
        <OpsigelsesvarselBeregner standardDato={standardDato} />
      </CalculatorShell>
    </>
  );
}
