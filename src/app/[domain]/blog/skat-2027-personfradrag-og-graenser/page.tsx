import type { Metadata } from "next";
import Link from "next/link";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { Artikel2027, BlogSide, type FaqPunkt, KortSvar, RelateredeIndlaeg, RulleTabel } from "@/components/blog/Artikel2027";
import { blog2027Metadata } from "@/components/blog/blog-2027-metadata";
import {
  AARSSKIFTE,
  BLOG_AAR,
  bruttoFoerAm,
  EKSEMPLER,
  FORRIGE_AAR,
  foreloebig,
  forskelKr,
  GAMLE,
  kr,
  NYE,
  kommuneskatAendringer,
  pct,
  procentpoint,
  procentpointMellem,
  retning,
  skatEksempel,
} from "@/lib/blog-2027";
import { foreloebigFelt } from "@/lib/satser";

const SLUG = "skat-2027-personfradrag-og-graenser";

export async function generateMetadata(): Promise<Metadata> {
  return blog2027Metadata(SLUG);
}

const s = NYE.skat;
const g = GAMLE.skat;

const FORELOEBIGE = ["skat.mellemskatGraense", "skat.aktieProgressionsgraense", "skat.askLoft"];
const reform = foreloebigFelt(BLOG_AAR, "skat.mellemskatGraense");

const almindelig = skatEksempel(EKSEMPLER.skat.bruttoloen, s);
const almindeligFoer = skatEksempel(EKSEMPLER.skat.bruttoloen, g);
const hoej = skatEksempel(EKSEMPLER.skat.hoejLoen, s);
const hoejFoer = skatEksempel(EKSEMPLER.skat.hoejLoen, g);

const kommuner = kommuneskatAendringer(NYE);

const uaendredeProcenter = (["amBidrag", "bundskat", "mellemskat", "topskat", "topTopskat"] as const).every(
  (felt) => s[felt] === g[felt],
);

const faq: FaqPunkt[] = [
  {
    question: `Hvad er personfradraget i ${BLOG_AAR}?`,
    answer: `Personfradraget er ${kr(s.personfradrag)} i ${BLOG_AAR} mod ${kr(g.personfradrag)} i ${FORRIGE_AAR}. Det er den del af din indkomst, du ikke betaler bundskat, kommuneskat og kirkeskat af.`,
  },
  {
    question: `Hvornår betaler man topskat i ${BLOG_AAR}?`,
    answer: `Topskatten på ${pct(s.topskat)} rammer personlig indkomst over ${kr(s.topskatGraense)} efter AM-bidrag. Det svarer til en løn på cirka ${kr(bruttoFoerAm(s.topskatGraense, s.amBidrag))} før AM-bidrag.`,
  },
  {
    question: `Hvad er grænsen for mellemskat i ${BLOG_AAR}?`,
    answer: `Mellemskatten på ${pct(s.mellemskat)} starter ved ${kr(s.mellemskatGraense)}${foreloebig("skat.mellemskatGraense")} i personlig indkomst. ${reform?.grund ?? ""}`,
  },
  {
    question: `Hvad er beskæftigelsesfradraget i ${BLOG_AAR}?`,
    answer: `Beskæftigelsesfradraget er ${pct(s.beskaeftigelsesfradragPct)} af din arbejdsindkomst, dog højst ${kr(s.beskaeftigelsesfradragMax)}. Jobfradraget er ${pct(s.jobfradragPct)} af arbejdsindkomsten over ${kr(s.jobfradragBundgraense)}, højst ${kr(s.jobfradragMax)}.`,
  },
  {
    question: `Får jeg mere i løn efter skat i ${BLOG_AAR}?`,
    answer: `Med en løn på ${kr(EKSEMPLER.skat.bruttoloen)} om året og gennemsnitlig kommuneskat får du ${forskelKr(almindelig.nettoAar, almindeligFoer.nettoAar)} mere udbetalt om året end med samme løn i ${FORRIGE_AAR}, fordi fradrag og grænser er reguleret op.`,
  },
  {
    question: `Hvad er den gennemsnitlige kommuneskat i ${BLOG_AAR}?`,
    answer: `Den gennemsnitlige kommuneskat er ${pct(s.kommuneskatSnit)} i ${BLOG_AAR} mod ${pct(g.kommuneskatSnit)} i ${FORRIGE_AAR}. Din egen kommune kan ligge over eller under.`,
  },
];

export default function Skat2027Page() {
  return (
    <BlogSide>
      <Artikel2027
        slug={SLUG}
        faq={faq}
        kilder={[
          { emne: "Personskatteloven, satser og grænser", url: NYE.skatKilder.personskatteloven, verifiedAt: NYE.skatKilder.verifiedAt },
          { emne: `Reguleringen af beløbsgrænserne ${BLOG_AAR}`, url: NYE.skatKilder.beloebsgraenser, verifiedAt: NYE.skatKilder.verifiedAt },
          { emne: `Gennemsnitlig kommuneskat ${BLOG_AAR}`, url: NYE.skatKilder.gennemsnit, verifiedAt: NYE.skatKilder.verifiedAt },
          { emne: `Kommuneskatteændringer ${BLOG_AAR}`, url: NYE.kommuneAendringer.source, verifiedAt: NYE.kommuneAendringer.verifiedAt },
        ]}
      >
        <KortSvar
          titel={`Kort svar: skat ${BLOG_AAR}`}
          foreloebigeFelter={FORELOEBIGE}
          intro={
            <p>
              Fra {AARSSKIFTE} {retning(s.personfradrag, g.personfradrag)} personfradraget til{" "}
              <strong>{kr(s.personfradrag)}</strong>, og alle grænserne for mellem- og topskat følger med op.{" "}
              {uaendredeProcenter
                ? `Skatteprocenterne er de samme som i ${FORRIGE_AAR}.`
                : "Også nogle af skatteprocenterne ændrer sig, se nedenfor."}
            </p>
          }
          raekker={[
            { navn: "Personfradrag", gammel: kr(g.personfradrag), ny: kr(s.personfradrag), aendring: forskelKr(s.personfradrag, g.personfradrag) },
            {
              navn: "Beskæftigelsesfradrag, højst",
              gammel: kr(g.beskaeftigelsesfradragMax),
              ny: kr(s.beskaeftigelsesfradragMax),
              aendring: forskelKr(s.beskaeftigelsesfradragMax, g.beskaeftigelsesfradragMax),
            },
            { navn: "Jobfradrag, højst", gammel: kr(g.jobfradragMax), ny: kr(s.jobfradragMax), aendring: forskelKr(s.jobfradragMax, g.jobfradragMax) },
            {
              navn: `Mellemskat (${pct(s.mellemskat)}) over`,
              gammel: kr(g.mellemskatGraense),
              ny: kr(s.mellemskatGraense),
              aendring: forskelKr(s.mellemskatGraense, g.mellemskatGraense),
              sti: "skat.mellemskatGraense",
            },
            {
              navn: `Topskat (${pct(s.topskat)}) over`,
              gammel: kr(g.topskatGraense),
              ny: kr(s.topskatGraense),
              aendring: forskelKr(s.topskatGraense, g.topskatGraense),
            },
            {
              navn: `Toptopskat (${pct(s.topTopskat)}) over`,
              gammel: kr(g.topTopskatGraense),
              ny: kr(s.topTopskatGraense),
              aendring: forskelKr(s.topTopskatGraense, g.topTopskatGraense),
            },
            {
              navn: "Gennemsnitlig kommuneskat",
              gammel: pct(g.kommuneskatSnit),
              ny: pct(s.kommuneskatSnit),
              aendring: procentpointMellem(s.kommuneskatSnit, g.kommuneskatSnit),
            },
          ]}
          beregner={{ href: "/loen-efter-skat", tekst: `Beregn din løn efter skat med ${BLOG_AAR}-satserne` }}
        />

        <p className="lead">
          Ved årsskiftet bliver alle skattens beløbsgrænser reguleret op. Her er de nye tal for {BLOG_AAR}, hvad de
          betyder for din løn, og hvilke beløb der stadig er foreløbige, fordi en skattereform ikke er vedtaget. Alle
          eksempler er regnet med samme skattemodel som vores{" "}
          <Link href="/loen-efter-skat">beregner til løn efter skat</Link>.
        </p>

        <h2>Personfradrag og fradrag for at arbejde</h2>
        <p>
          Personfradraget på {kr(s.personfradrag)} er den del af din indkomst, du ikke betaler bundskat, kommuneskat
          og kirkeskat af. Arbejder du, får du også beskæftigelsesfradraget på {pct(s.beskaeftigelsesfradragPct)} af
          arbejdsindkomsten, højst {kr(s.beskaeftigelsesfradragMax)}, og jobfradraget på {pct(s.jobfradragPct)} af det,
          du tjener over {kr(s.jobfradragBundgraense)}, højst {kr(s.jobfradragMax)}.
        </p>

        <h2>Skatteprocenter {BLOG_AAR}</h2>
        <ul>
          <li>AM-bidrag: {pct(s.amBidrag)} af lønnen før alt andet</li>
          <li>Bundskat: {pct(s.bundskat)}</li>
          <li>
            Mellemskat: {pct(s.mellemskat)} over {kr(s.mellemskatGraense)}
            {foreloebig("skat.mellemskatGraense")}
          </li>
          <li>
            Topskat: {pct(s.topskat)} over {kr(s.topskatGraense)}
          </li>
          <li>
            Toptopskat: {pct(s.topTopskat)} over {kr(s.topTopskatGraense)}
          </li>
          <li>
            Gennemsnitlig kommuneskat: {pct(s.kommuneskatSnit)}, kirkeskat for medlemmer i snit {pct(s.kirkeskatSnitMedlemmer)}
          </li>
        </ul>
        <p>
          Grænserne gælder personlig indkomst efter AM-bidrag. En løn rammer topskatten ved cirka{" "}
          {kr(bruttoFoerAm(s.topskatGraense, s.amBidrag))} før AM-bidrag. Se præcis, hvad det betyder for dig, med{" "}
          <Link href="/topskat">topskatteberegneren</Link>.
        </p>

        <h2>Eksempel: løn på {kr(EKSEMPLER.skat.bruttoloen)}</h2>
        <p>
          Med en løn på {kr(EKSEMPLER.skat.bruttoloen)} om året, gennemsnitlig kommuneskat og kirkeskat og ingen
          pension gennem jobbet giver skattemodellen:
        </p>
        <RulleTabel label="Eksempel på skat">
            <thead>
              <tr>
                <th>Pr. år</th>
                <th>{FORRIGE_AAR}</th>
                <th>{BLOG_AAR}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>AM-bidrag og skat i alt</td>
                <td>{kr(almindeligFoer.samletSkat)}</td>
                <td>{kr(almindelig.samletSkat)}</td>
              </tr>
              <tr>
                <td>Udbetalt</td>
                <td>{kr(almindeligFoer.nettoAar)}</td>
                <td>{kr(almindelig.nettoAar)}</td>
              </tr>
              <tr>
                <td>Udbetalt pr. måned</td>
                <td>{kr(almindeligFoer.nettoMaaned)}</td>
                <td>{kr(almindelig.nettoMaaned)}</td>
              </tr>
            </tbody>
          </RulleTabel>
        <p>
          Du får altså {forskelKr(almindelig.nettoMaaned, almindeligFoer.nettoMaaned)} mere om måneden for samme løn,
          fordi personfradraget og beskæftigelsesfradraget er reguleret op. Din egen kommune kan trække lidt op eller
          ned.
        </p>

        <h2>Eksempel: løn på {kr(EKSEMPLER.skat.hoejLoen)}</h2>
        <p>
          Ved en løn på {kr(EKSEMPLER.skat.hoejLoen)} betaler du både mellemskat og topskat. Fordi grænserne stiger,
          betaler du {kr(hoejFoer.mellemOgTop - hoej.mellemOgTop)} mindre i mellem- og topskat i {BLOG_AAR} end i{" "}
          {FORRIGE_AAR}, og du får {forskelKr(hoej.nettoAar, hoejFoer.nettoAar)} mere udbetalt om året.
        </p>

        <h2>Skattereformen: de foreløbige tal</h2>
        <p>
          Mellemskattegrænsen{foreloebig("skat.mellemskatGraense")}, progressionsgrænsen for aktieindkomst på{" "}
          {kr(s.aktieProgressionsgraense)}
          {foreloebig("skat.aktieProgressionsgraense")} og loftet for indskud på en aktiesparekonto på {kr(s.askLoft)}
          {foreloebig("skat.askLoft")} er foreløbige. {reform?.grund}
        </p>
        <p>
          Vores beregnere regner med gældende lov og skifter til de nye beløb, når loven er vedtaget. Aktieindkomst op
          til grænsen beskattes med {pct(s.aktieSatsLav)}, resten med {pct(s.aktieSatsHoej)}. Det kan du regne på med{" "}
          <Link href="/aktieskat">aktieskatteberegneren</Link>.
        </p>

        <h2>Kommuneskatten {BLOG_AAR}</h2>
        <p>
          {kommuner.stigninger.length} kommuner hæver kommuneskatten, og {kommuner.fald.length} sænker den. De øvrige
          er uændrede.
        </p>
        <ul>
          {kommuner.alle.map((k) => (
            <li key={k.navn}>
              {k.navn}: {procentpoint(k.pp)}
            </li>
          ))}
        </ul>
        <p>
          Find din egen kommunes procent med <Link href="/skatteprocent">skatteprocentberegneren</Link>.
        </p>

        <h2>Typiske fejl</h2>
        <ul>
          <li>
            <strong>At sammenligne grænsen med bruttolønnen.</strong> Mellem- og topskattegrænsen gælder indkomsten
            efter AM-bidrag og pension, ikke lønnen på kontrakten.
          </li>
          <li>
            <strong>At tro, hele lønnen beskattes med topskat.</strong> Topskatten rammer kun den del, der ligger over
            grænsen.
          </li>
          <li>
            <strong>At bruge gamle tal på forskudsopgørelsen.</strong> Tjek at forskudsopgørelsen for {BLOG_AAR} har
            din rigtige løn, så du ikke får restskat.
          </li>
          <li>
            <strong>At regne de foreløbige reformbeløb som endelige.</strong> De ændrer sig først, når loven er
            vedtaget.
          </li>
        </ul>
      </Artikel2027>

      <NaesteSkridt
        href="/loen-efter-skat"
        aar={BLOG_AAR}
        handling="Beregn din løn efter skat"
        beskrivelse={`Skriv din løn og kommune, og se skat og udbetaling med ${BLOG_AAR}-satserne.`}
        sekundaer={{ href: "/topskat", handling: "Se om du betaler topskat" }}
      />
      <RelateredeIndlaeg slug={SLUG} />
    </BlogSide>
  );
}
