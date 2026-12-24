import type { Metadata } from "next";
import Link from "next/link";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { Artikel2027, BlogSide, type FaqPunkt, KortSvar, RelateredeIndlaeg, RulleTabel } from "@/components/blog/Artikel2027";
import { blog2027Metadata } from "@/components/blog/blog-2027-metadata";
import {
  AARSSKIFTE,
  BLOG_AAR,
  EKSEMPLER,
  FORRIGE_AAR,
  forskelKr,
  forskelPct,
  GAMLE,
  kr,
  NYE,
  pct,
  retning,
} from "@/lib/blog-2027";
import { beregnFolkepension } from "@/lib/folkepension";

const SLUG = "folkepension-2027-satser-og-regler";

export async function generateMetadata(): Promise<Metadata> {
  return blog2027Metadata(SLUG);
}

const ny = NYE.folkepension;
const gl = GAMLE.folkepension;
const aeldrecheck = NYE.pensionstillaeg.aeldrecheck;
const aeldrecheckFoer = GAMLE.pensionstillaeg.aeldrecheck;

const enlig = beregnFolkepension(
  { samliv: "enlig", aarligIndkomst: EKSEMPLER.folkepension.enligIndkomst, samleverErPensionist: false },
  ny,
);
const enligFoer = beregnFolkepension(
  { samliv: "enlig", aarligIndkomst: EKSEMPLER.folkepension.enligIndkomst, samleverErPensionist: false },
  gl,
);
const par = beregnFolkepension(
  { samliv: "samlevende", aarligIndkomst: EKSEMPLER.folkepension.parIndkomst, samleverErPensionist: true },
  ny,
);

const graenser = [
  { navn: "Enlig", g: ny.indkomstgraenser.enlig },
  { navn: "Samlevende med en pensionist", g: ny.indkomstgraenser.samlevendeMedPensionist },
  { navn: "Samlevende med en, der ikke er pensionist", g: ny.indkomstgraenser.samlevendeUdenPensionist },
];

const faq: FaqPunkt[] = [
  {
    question: `Hvor meget er folkepensionen i ${BLOG_AAR}?`,
    answer: `Fuld folkepension er ${kr(ny.iAlt.enlig)} om måneden før skat for en enlig og ${kr(ny.iAlt.samlevende)} for en samlevende i ${BLOG_AAR}. Beløbet er grundbeløbet på ${kr(ny.grundbeloeb)} plus det fulde pensionstillæg.`,
  },
  {
    question: `Hvor meget stiger folkepensionen i ${BLOG_AAR}?`,
    answer: `For en enlig med fuldt tillæg stiger folkepensionen fra ${kr(gl.iAlt.enlig)} til ${kr(ny.iAlt.enlig)} om måneden, altså ${forskelKr(ny.iAlt.enlig, gl.iAlt.enlig)} eller ${forskelPct(ny.iAlt.enlig, gl.iAlt.enlig)}. Satserne gælder fra ${AARSSKIFTE}.`,
  },
  {
    question: `Hvornår bliver pensionstillægget nedsat i ${BLOG_AAR}?`,
    answer: `Har du som enlig mere end ${kr(ny.indkomstgraenser.enlig.nedsaetningOver)} om året i indkomst ud over folkepension og løn, nedsættes tillægget med ${pct(ny.indkomstgraenser.enlig.pct)} af beløbet over grænsen. Over ${kr(ny.indkomstgraenser.enlig.bortfaldOver)} er tillægget væk.`,
  },
  {
    question: "Nedsætter min private pension grundbeløbet?",
    answer: "Nej. Grundbeløbet bliver ikke sat ned af nogen form for indkomst. Privat pension, renter og aktieindkomst kan sætte pensionstillægget ned, men det kan løn ikke.",
  },
  {
    question: `Hvor meget får et pensionistpar i ${BLOG_AAR}?`,
    answer: `Er I begge pensionister, får I hver ${kr(ny.iAlt.samlevende)} om måneden med fuldt tillæg. Jeres samlede indkomst ud over folkepension og løn må være op til ${kr(ny.indkomstgraenser.samlevendeMedPensionist.nedsaetningOver)} om året, før tillægget bliver sat ned.`,
  },
  {
    question: `Hvad er ældrechecken i ${BLOG_AAR}?`,
    answer: `Ældrechecken er op til ${kr(aeldrecheck.maksBeloeb)} før skat i ${BLOG_AAR}. Du kan få den, hvis din og din eventuelle partners likvide formue er under ${kr(aeldrecheck.formuegraense)}, og den bliver mindre, når indkomsten stiger. Den udbetales den sidste hverdag i januar.`,
  },
];

export default function Folkepension2027Page() {
  return (
    <BlogSide>
      <Artikel2027
        slug={SLUG}
        faq={faq}
        kilder={[
          { emne: `Satser for folkepension ${BLOG_AAR}`, url: ny.source, verifiedAt: ny.verifiedAt },
          { emne: "Ældrecheck", url: NYE.pensionstillaeg.source, verifiedAt: NYE.pensionstillaeg.verifiedAt },
        ]}
      >
        <KortSvar
          titel={`Kort svar: folkepension ${BLOG_AAR}`}
          intro={
            <p>
              Fuld folkepension {retning(ny.iAlt.enlig, gl.iAlt.enlig)} til <strong>{kr(ny.iAlt.enlig)}</strong> om
              måneden for enlige og <strong>{kr(ny.iAlt.samlevende)}</strong> for samlevende. Beløbene er før skat
              og gælder fra {AARSSKIFTE}.
            </p>
          }
          raekker={[
            { navn: "Grundbeløb", gammel: kr(gl.grundbeloeb), ny: kr(ny.grundbeloeb), aendring: forskelKr(ny.grundbeloeb, gl.grundbeloeb) },
            { navn: "Pensionstillæg, enlig", gammel: kr(gl.tillaeg.enlig), ny: kr(ny.tillaeg.enlig), aendring: forskelKr(ny.tillaeg.enlig, gl.tillaeg.enlig) },
            {
              navn: "Pensionstillæg, samlevende",
              gammel: kr(gl.tillaeg.samlevende),
              ny: kr(ny.tillaeg.samlevende),
              aendring: forskelKr(ny.tillaeg.samlevende, gl.tillaeg.samlevende),
            },
            { navn: "I alt, enlig", gammel: kr(gl.iAlt.enlig), ny: kr(ny.iAlt.enlig), aendring: forskelKr(ny.iAlt.enlig, gl.iAlt.enlig) },
            {
              navn: "I alt, samlevende",
              gammel: kr(gl.iAlt.samlevende),
              ny: kr(ny.iAlt.samlevende),
              aendring: forskelKr(ny.iAlt.samlevende, gl.iAlt.samlevende),
            },
            {
              navn: "Tillæg nedsættes over (enlig, pr. år)",
              gammel: kr(gl.indkomstgraenser.enlig.nedsaetningOver),
              ny: kr(ny.indkomstgraenser.enlig.nedsaetningOver),
              aendring: forskelKr(ny.indkomstgraenser.enlig.nedsaetningOver, gl.indkomstgraenser.enlig.nedsaetningOver),
            },
          ]}
          beregner={{ href: "/folkepension", tekst: `Regn din egen folkepension med ${BLOG_AAR}-satserne` }}
        />

        <p className="lead">
          Folkepensionen reguleres hvert år ved årsskiftet. Her er satserne for {BLOG_AAR}, grænserne for hvor meget
          anden indkomst du må have, og to eksempler regnet med samme regel som vores{" "}
          <Link href="/folkepension">folkepensionsberegner</Link>.
        </p>

        <h2>Sådan er folkepensionen bygget op</h2>
        <p>
          Folkepensionen har to dele. <strong>Grundbeløbet</strong> på {kr(ny.grundbeloeb)} om måneden får alle,
          der opfylder betingelserne, og ingen form for indkomst sætter det ned.
        </p>
        <p>
          <strong>Pensionstillægget</strong> afhænger af, om du bor alene, og af din øvrige indkomst. Det er{" "}
          {kr(ny.tillaeg.enlig)} om måneden for enlige og {kr(ny.tillaeg.samlevende)} for samlevende, når du får det
          fulde tillæg. Alle beløb er før skat, og folkepensionen er skattepligtig indkomst.
        </p>
        <p>
          Hvornår du kan gå på folkepension, afhænger af din fødselsdato. Den finder du med{" "}
          <Link href="/pensionsalder">pensionsalderberegneren</Link>.
        </p>

        <h2>Indkomstgrænser for pensionstillægget {BLOG_AAR}</h2>
        <p>
          Grænserne er årlige og gælder din indkomst ud over folkepensionen, fx privat pension og renter, og
          en samlevers tilsvarende indkomst. Løn tæller ikke med, hverken din egen eller din samlevers. Over grænsen sættes tillægget ned med en fast procent af det beløb, du ligger over.
        </p>
        <RulleTabel label={`Indkomstgrænser ${BLOG_AAR}`}>
            <thead>
              <tr>
                <th>Husstand</th>
                <th>Nedsættes over</th>
                <th>Nedsættelse</th>
                <th>Tillægget er væk over</th>
              </tr>
            </thead>
            <tbody>
              {graenser.map(({ navn, g }) => (
                <tr key={navn}>
                  <td>{navn}</td>
                  <td>{kr(g.nedsaetningOver)}</td>
                  <td>{pct(g.pct)}</td>
                  <td>{kr(g.bortfaldOver)}</td>
                </tr>
              ))}
            </tbody>
          </RulleTabel>
        <p>
          Er din samlever ikke pensionist, nedsættes tillægget med{" "}
          {pct(ny.indkomstgraenser.samlevendeUdenPensionist.pct)} i stedet for{" "}
          {pct(ny.indkomstgraenser.samlevendeMedPensionist.pct)} af indkomsten over grænsen. Det er grunden til, at den
          sidste række har en lavere bortfaldsgrænse, selv om nedsættelsen starter samme sted. Af samleverens
          indkomst ud over løn tæller {pct(ny.samleverAndelMedRegel)} med.
        </p>

        <h2>Regneeksempel: enlig med privat pension</h2>
        <p>
          Du bor alene og får {kr(EKSEMPLER.folkepension.enligIndkomst)} om året fra en privat pension. Det er{" "}
          {kr(EKSEMPLER.folkepension.enligIndkomst - enlig.graense.nedsaetningOver)} over grænsen, og tillægget
          sættes ned med {pct(enlig.graense.pct)} af det beløb.
        </p>
        <ul>
          <li>Nedsættelse: {kr(enlig.nedsatMed)} om måneden</li>
          <li>Pensionstillæg efter nedsættelse: {kr(enlig.tillaeg)} om måneden</li>
          <li>
            Folkepension i alt: <strong>{kr(enlig.iAlt)}</strong> om måneden før skat
          </li>
        </ul>
        <p>
          Med samme indkomst i {FORRIGE_AAR} fik du {kr(enligFoer.iAlt)} om måneden. Forskellen på{" "}
          {forskelKr(enlig.iAlt, enligFoer.iAlt)} kommer både fra de højere satser og fra den højere indkomstgrænse.
        </p>

        <h2>Regneeksempel: par, hvor begge er pensionister</h2>
        <p>
          I er to pensionister med {kr(EKSEMPLER.folkepension.parIndkomst)} om året i samlet anden indkomst. Grænsen
          for jer er {kr(par.graense.nedsaetningOver)}, og hver af jer får tillægget sat ned med{" "}
          {pct(par.graense.pct)} af beløbet over.
        </p>
        <ul>
          <li>Nedsættelse pr. person: {kr(par.nedsatMed)} om måneden</li>
          <li>
            Folkepension pr. person: <strong>{kr(par.iAlt)}</strong> om måneden før skat
          </li>
        </ul>

        <h2>Ældrecheck {BLOG_AAR}</h2>
        <p>
          Ældrechecken (supplerende pensionsydelse) er et ekstra beløb én gang om året til folkepensionister med en
          lille likvid formue, fx penge i banken. Den er skattepligtig og udbetales den sidste hverdag i januar. Du
          får den automatisk, hvis du opfylder betingelserne og har oplyst din formue til Udbetaling Danmark.
        </p>
        <p>
          I {BLOG_AAR} er den op til <strong>{kr(aeldrecheck.maksBeloeb)}</strong> før skat mod{" "}
          {kr(aeldrecheckFoer.maksBeloeb)} i {FORRIGE_AAR}. Din og din eventuelle partners likvide formue skal være under{" "}
          {kr(aeldrecheck.formuegraense)} ved årsskiftet, og beløbet afhænger af din personlige tillægsprocent. Se dit
          beløb med <Link href="/aeldrecheck">ældrecheckberegneren</Link>.
        </p>

        <h2>Typiske fejl</h2>
        <ul>
          <li>
            <strong>At regne med beløbet efter skat.</strong> Alle satser er før skat. Hvad du får udbetalt,
            afhænger af din kommuneskat og dit personfradrag.
          </li>
          <li>
            <strong>At blande måneder og år.</strong> Satserne er pr. måned, men indkomstgrænserne er pr. år.
          </li>
          <li>
            <strong>At glemme samleverens indkomst.</strong> Er du gift eller samlevende, tæller din partners pension og
            renter med i grundlaget for dit tillæg. Partnerens løn gør ikke.
          </li>
          <li>
            <strong>At tro, privat pension tager grundbeløbet.</strong> Den sætter kun pensionstillægget ned.
          </li>
        </ul>
      </Artikel2027>

      <NaesteSkridt
        href="/folkepension"
        aar={BLOG_AAR}
        handling="Beregn din folkepension"
        beskrivelse={`Skriv din øvrige indkomst, og se dit pensionstillæg og din samlede folkepension med ${BLOG_AAR}-satserne.`}
        sekundaer={{ href: "/pensionsalder", handling: "Find din folkepensionsalder" }}
      />
      <RelateredeIndlaeg slug={SLUG} />
    </BlogSide>
  );
}
