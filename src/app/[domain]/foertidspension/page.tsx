import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import FoertidspensionBeregner from "@/components/FoertidspensionBeregner";
import { HvemSpoerger } from "@/components/job/HvemSpoerger";
import RelatedCalculators from "@/components/RelatedCalculators";
import { CalculatorShell, ContentSection, FaqSection, SourcesNote } from "@/components/shell/CalculatorShell";
import { CalculatorSchema, FAQSchema } from "@/components/StructuredData";
import { AKTIVT_AAR } from "@/lib/aktivt-aar";
import { getCurrentDomainConfig } from "@/lib/get-locale";
import { jobYdelserTal } from "@/lib/job-ydelser-sider";
import { getPageData } from "@/lib/page-data";
import { generatePageMetadata } from "@/lib/page-helpers";
import { SATS_AAR, valgbareAar } from "@/lib/satser";
import { AarIndhold } from "@/components/AarIndhold";

/** Copy for one rate year. */
function Indhold({ aar }: { aar: number }) {
  const VIST = jobYdelserTal(aar);
  const fp = VIST.fp;

  return (
    <>
      <ContentSection title={`Førtidspension satser ${aar}`} defaultOpen>
        <p>
          <strong>Kort svar:</strong> I {aar} er fuld førtidspension {kr(fp.fuldEnlig)} om året for enlige og{" "}
          {kr(fp.fuldSamlevende)} for gifte og samlevende. Den nedsættes med {Math.round(fp.nedsaettelsePct * 100)} kr. for hver 100 kr., din indkomst ligger over
          fradraget.
        </p>
        {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scroll regions must be keyboard-scrollable (WCAG 2.1.1) */}
        <div className="mb-scroll-x not-prose mt-4" role="region" aria-label="Satser for førtidspension" tabIndex={0}>
          <table className="w-full min-w-[26rem] border-collapse text-[0.9375rem] tabular-nums">
            <caption className="sr-only">Satser for førtidspension før skat pr. år</caption>
            <thead>
              <tr className="bg-surface-2">
                <th scope="col" className="border border-line p-3 text-left">Før skat</th>
                {AARGANGE.map((t) => (
                  <th key={t.aar} scope="col" className="border border-line p-3 text-left">
                    {t.aar}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {raekker.map((r) => (
                <tr key={r.label}>
                  <th scope="row" className="border border-line p-3 text-left font-normal">
                    {r.label}
                  </th>
                  {AARGANGE.map((t) => (
                    <td key={t.aar} className="border border-line p-3">
                      {r.vaerdi(t)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ContentSection>
      <ContentSection title="Sådan modregnes din indkomst">
        <ol>
          <li>Din egen indkomst lægges sammen: løn, privat pension, positiv kapitalindkomst og aktieindkomst.</li>
          <li>
            Bor du med en partner, tæller partnerens indkomst, men ikke partnerens løn. Er partneren ikke pensionist, trækkes{" "}
            {kr(fp.fradragPartnerIkkePensionist)} fra, og højst {kr(fp.maksPartnerIkkePensionist)} tæller med. Er partneren
            pensionist, tæller højst {kr(fp.maksPartnerPensionist)}
          </li>
          <li>Summen rundes ned til hele 100 kr.</li>
          <li>
            Fradraget trækkes fra: {kr(fp.fradragEnlig)} for enlige og {kr(fp.fradragSamlevende)} for gifte og samlevende.
          </li>
          <li>
            Pensionen nedsættes med {Math.round(fp.nedsaettelsePct * 100)} % af resten, eller{" "}
            {Math.round(fp.nedsaettelsePctPartnerPension * 100)} %, hvis din partner også er pensionist.
          </li>
        </ol>
        <p>
          Som enlig er pensionen væk ved en indkomst på {kr(VIST.fpBortfaldEnlig)} For gifte er grænsen{" "}
          {kr(VIST.fpBortfaldPartnerIkkePensionist)}, når partneren ikke er pensionist, og {kr(VIST.fpBortfaldPartnerPensionist)},
          når partneren er pensionist.
        </p>
      </ContentSection>
      <ContentSection title="Hvem kan få førtidspension?">
        <p>
          Førtidspension er for dig, hvis arbejdsevne er så varigt nedsat, at du ikke kan forsørge dig selv, heller ikke i et{" "}
          <Link href="/fleksjob" className="font-medium text-accent underline underline-offset-2">
            fleksjob
          </Link>
          . Som hovedregel skal du være fyldt 40 år, medmindre det er klart, at din arbejdsevne ikke kan forbedres. Det er kommunen, der behandler sagen, og som regel efter et ressourceforløb. Udbetaling Danmark udbetaler pensionen.
        </p>
        <p>
          Fuld førtidspension kræver, at du har boet i Danmark i mindst 9/10 af tiden fra du fyldte 15, til du fik tilkendt pensionen.
          Ellers får du en brøkpension.
        </p>
        <p>
          Er du tæt på folkepensionsalderen og har været længe på arbejdsmarkedet, kan{" "}
          <Link href="/tidlig-pension" className="font-medium text-accent underline underline-offset-2">
            tidlig pension
          </Link>{" "}
          eller seniorpension være en mulighed.
        </p>
      </ContentSection>
      <ContentSection title="Skat og andre ydelser">
        <p>
          Førtidspension er skattepligtig personlig indkomst, men du betaler ikke AM-bidrag. Du kan have ret til boligstøtte,
          helbredstillæg og varmetillæg oveni. Når du når folkepensionsalderen, går du automatisk over på folkepension.
        </p>
      </ContentSection>
      <HvemSpoerger
        steder={[
          { hvem: "Din kommune", hvornaar: "når du vil søge førtidspension, eller hvis du er i et ressourceforløb og vil vide, hvad næste skridt er." },
          { hvem: "Udbetaling Danmark", hvornaar: "når din indkomst ændrer sig, eller du vil se den beregning, din pension er udbetalt efter." },
          { hvem: "Din fagforening eller en socialrådgiver", hvornaar: "hvis du vil klage over kommunens afgørelse." },
        ]}
      />
      <FaqSection items={getPageData("foertidspension", "da", aar)!.faqItems} />
    </>
  );
}

/** Sources and check date for one rate year. */
function kilder(aar: number) {
  const fp = jobYdelserTal(aar).fp;
  return {
    verifiedAt: fp.verifiedAt,
    items: [
      { label: `Satsregulering pr. 1. januar ${aar} (Retsinformation)`, url: fp.source },
      { label: "Borger.dk: førtidspension tilkendt efter 2003", url: fp.borgerSource },
    ],
  };
}

function Intro({ aar }: { aar: number }) {
  const t = jobYdelserTal(aar);
  return (
    <>
      Fuld førtidspension er {kr(t.fpEnligMaaned)} om måneden for enlige og {kr(t.fpSamlevendeMaaned)} for gifte og samlevende før skat. Se hvad din indkomst trækker fra.
    </>
  );
}

export async function generateMetadata() {
  return generatePageMetadata("foertidspension");
}

const kr = (n: number) => `${Math.round(n).toLocaleString("da-DK")} kr.`;
/** One column per rate year we have, so the page compares 2026 and 2027. */
const AARGANGE = SATS_AAR.map((aar) => jobYdelserTal(aar));
const raekker: Array<{ label: string; vaerdi: (t: (typeof AARGANGE)[number]) => string }> = [
  { label: "Enlig, pr. måned", vaerdi: (t) => kr(t.fpEnligMaaned) },
  { label: "Gift eller samlevende, pr. måned", vaerdi: (t) => kr(t.fpSamlevendeMaaned) },
  { label: "Enlig, pr. år", vaerdi: (t) => kr(t.fp.fuldEnlig) },
  { label: "Gift eller samlevende, pr. år", vaerdi: (t) => kr(t.fp.fuldSamlevende) },
  { label: "Fradrag for indkomst, enlig", vaerdi: (t) => kr(t.fp.fradragEnlig) },
  { label: "Fradrag for indkomst, gift eller samlevende", vaerdi: (t) => kr(t.fp.fradragSamlevende) },
  { label: "Fradrag i partnerens indkomst (ikke pensionist)", vaerdi: (t) => kr(t.fp.fradragPartnerIkkePensionist) },
  { label: "Bortfalder ved indkomst over, enlig", vaerdi: (t) => kr(t.fpBortfaldEnlig) },
];

export default async function FoertidspensionPage() {
  const domainConfig = await getCurrentDomainConfig();
  const pageData = getPageData("foertidspension", "da")!;
  return (
    <>
      <CalculatorSchema
        name={pageData.schemaName}
        description={pageData.schemaDescription}
        url={`${domainConfig.baseUrl}/foertidspension`}
        category={pageData.schemaCategory}
      />
      <FAQSchema items={pageData.faqItems} />
      <CalculatorShell
        breadcrumbs={
          <Breadcrumbs
            items={[
              { name: pageData.breadcrumbCategory, href: pageData.breadcrumbCategoryHref },
              { name: "Førtidspension", href: "/foertidspension" },
            ]}
          />
        }
        title={<AarIndhold>{(aar) => `Førtidspension ${aar}`}</AarIndhold>}
        intro={<AarIndhold>{(aar) => <Intro aar={aar} />}</AarIndhold>}
        next={[
          { href: "/loen-efter-skat", title: "Løn efter skat", description: "Se hvad pensionen giver efter skat" },
          { href: "/boligstoette", title: "Boligstøtte", description: "Førtidspensionister kan få mere i boligstøtte" },
          { href: "/fleksjob", title: "Fleksjob", description: "Sammenlign med løn og fleksløntilskud" },
        ]}
        content={
          <>
            <AarIndhold>{(aar) => <Indhold aar={aar} />}</AarIndhold>
            <RelatedCalculators current="/foertidspension" />
          </>
        }
        sourcesNote={<AarIndhold>{(aar) => <SourcesNote {...kilder(aar)} />}</AarIndhold>}
      >
        <FoertidspensionBeregner standardAar={AKTIVT_AAR} valgbareAar={valgbareAar()} />
      </CalculatorShell>
    </>
  );
}
