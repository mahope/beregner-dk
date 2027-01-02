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
  GAMLE,
  kr,
  NYE,
  pct,
  retning,
  tal,
} from "@/lib/blog-2027";
import { dagpengeEfterSkat, dagpengeSatserFor } from "@/lib/dagpenge-satser";

const SLUG = "dagpenge-2027-satser-og-regler";

export async function generateMetadata(): Promise<Metadata> {
  return blog2027Metadata(SLUG);
}

const d = NYE.dagpenge;
const gd = GAMLE.dagpenge;
const satser = dagpengeSatserFor(BLOG_AAR);
const forrige = new Map(dagpengeSatserFor(FORRIGE_AAR).map((r) => [r.id, r.belob]));

const efterSkat = [
  { navn: "Højeste sats, fuldtid", belob: d.fuldtid },
  { navn: "Dimittend med forsørgelsespligt", belob: d.dimittendFuldtidMedForsorgerpligt },
  { navn: "Dimittend uden forsørgelsespligt", belob: d.dimittendFuldtidUdenForsorgerpligt },
  { navn: "Højeste sats, deltid", belob: d.deltid },
].map((r) => ({ ...r, ...dagpengeEfterSkat(r.belob, { aar: BLOG_AAR }) }));

const [maks] = efterSkat;
const { maaneder } = EKSEMPLER.dagpenge;
const periodeAar = d.dagpengeperiodeTimer / d.fuldtidTimerPerAar;
const dimittendAndel = d.dimittendFuldtidUdenForsorgerpligt / d.fuldtid;

const faq: FaqPunkt[] = [
  {
    question: `Hvad er dagpengesatsen i ${BLOG_AAR}?`,
    answer: `Den højeste dagpengesats er ${kr(d.fuldtid)} om måneden før skat for fuldtidsforsikrede og ${kr(d.deltid)} for deltidsforsikrede. Satserne gælder fra ${AARSSKIFTE}.`,
  },
  {
    question: `Hvor meget stiger dagpengene i ${BLOG_AAR}?`,
    answer: `Den højeste sats for fuldtidsforsikrede ${retning(d.fuldtid, gd.fuldtid)} fra ${kr(gd.fuldtid)} til ${kr(d.fuldtid)}, altså ${forskelKr(d.fuldtid, gd.fuldtid)} om måneden.`,
  },
  {
    question: `Hvad er dagpenge efter skat i ${BLOG_AAR}?`,
    answer: `Med gennemsnitlig kommuneskat og ingen anden indkomst giver den højeste sats cirka ${kr(maks.efterSkat)} om måneden efter skat. Din egen kommune og øvrige indkomst ændrer tallet.`,
  },
  {
    question: `Hvad er dimittendsatsen i ${BLOG_AAR}?`,
    answer: `Som nyuddannet får du ${kr(d.dimittendFuldtidUdenForsorgerpligt)} om måneden uden forsørgelsespligt og ${kr(d.dimittendFuldtidMedForsorgerpligt)} med forsørgelsespligt, som fuldtidsforsikret. Uden forsørgelsespligt gælder satsen kun de første ${d.dimittendSkiftTimer} timer, ca. tre måneder ved fuld ledighed. Derefter er den ${kr(d.dimittendEfter481Under30)} under ${d.dimittendSkiftAlder} år og ${kr(d.dimittendEfter481Fyldt30)} fra ${d.dimittendSkiftAlder} år. Deltidsforsikrede får to tredjedele af beløbene, og for dem er grænsen ${d.dimittendSkiftTimerDeltid} timer.`,
  },
  {
    question: `Hvad er indkomstkravet for dagpenge i ${BLOG_AAR}?`,
    answer: `Som fuldtidsforsikret skal du have haft en indkomst på mindst ${kr(d.indkomstkrav)} inden for de seneste ${d.indkomstkravAar} år, og du skal have været medlem af en a-kasse i mindst ${d.aKasseMedlemskabMdr} måneder.`,
  },
  {
    question: "Hvor længe kan man få dagpenge?",
    answer: `Dagpengeperioden er ${tal(periodeAar)} år inden for ${d.indkomstkravAar} år, svarende til ${tal(d.dagpengeperiodeTimer)} timer for en fuldtidsforsikret.`,
  },
];

export default function Dagpenge2027Page() {
  return (
    <BlogSide>
      <Artikel2027
        slug={SLUG}
        faq={faq}
        kilder={[{ emne: `Satser på arbejdsløshedsforsikringens område ${BLOG_AAR}`, url: d.source, verifiedAt: d.verifiedAt }]}
      >
        <KortSvar
          titel={`Kort svar: dagpengesatser ${BLOG_AAR}`}
          intro={
            <p>
              Den højeste dagpengesats {retning(d.fuldtid, gd.fuldtid)} til <strong>{kr(d.fuldtid)}</strong> om
              måneden før skat fra {AARSSKIFTE}. Alle beløb er pr. måned.
            </p>
          }
          raekker={satser.map((r) => ({
            navn: r.label,
            gammel: kr(forrige.get(r.id) ?? r.belob),
            ny: kr(r.belob),
            aendring: forskelKr(r.belob, forrige.get(r.id) ?? r.belob),
          }))}
          beregner={{ href: "/dagpenge", tekst: `Beregn dine dagpenge med ${BLOG_AAR}-satserne` }}
        />

        <p className="lead">
          Dagpengene reguleres hvert år ved årsskiftet. Her er alle satser for {BLOG_AAR}, hvad de giver efter skat,
          og kravene for at få dagpenge. Beløbene efter skat er regnet med samme skattemodel som vores{" "}
          <Link href="/dagpenge">dagpengeberegner</Link>.
        </p>

        <h2>Sådan findes din dagpengesats</h2>
        <p>
          Du får {pct(d.dagpengeProcent)} af din tidligere indkomst, dog højst den højeste sats på {kr(d.fuldtid)} om
          måneden. Har du tjent nogenlunde gennemsnitligt eller mere, rammer du loftet, så for de fleste er det den
          højeste sats, der gælder.
        </p>
        <p>
          Er du nyuddannet, får du dimittendsatsen, som ikke afhænger af tidligere indkomst. Uden forsørgelsespligt er
          den {pct(dimittendAndel)} af den højeste sats. Har du forsørgelsespligt over for børn, er den{" "}
          {kr(d.dimittendFuldtidMedForsorgerpligt)}. Uden forsørgelsespligt gælder satsen kun de første {d.dimittendSkiftTimer} timer, ca. tre måneder ved fuld ledighed. Derefter er den{" "}
          {kr(d.dimittendEfter481Under30)} under {d.dimittendSkiftAlder} år og {kr(d.dimittendEfter481Fyldt30)} fra {d.dimittendSkiftAlder} år.
          Deltidsforsikrede får to tredjedele af beløbene, og for dem er grænsen {d.dimittendSkiftTimerDeltid} timer.
        </p>

        <h2>Dagpenge efter skat {BLOG_AAR}</h2>
        <p>
          Dagpenge er skattepligtige, men der betales ikke AM-bidrag. Tabellen regner med gennemsnitlig kommuneskat,
          kirkeskat og ingen anden indkomst i året.
        </p>
        <RulleTabel label={`Dagpenge efter skat ${BLOG_AAR}`}>
            <thead>
              <tr>
                <th>Sats</th>
                <th>Før skat</th>
                <th>Skat</th>
                <th>Efter skat</th>
              </tr>
            </thead>
            <tbody>
              {efterSkat.map((r) => (
                <tr key={r.navn}>
                  <td>{r.navn}</td>
                  <td>{kr(r.foerSkat)}</td>
                  <td>{kr(r.skat)}</td>
                  <td>{kr(r.efterSkat)}</td>
                </tr>
              ))}
            </tbody>
          </RulleTabel>
        <p>
          Er du ledig i {maaneder} måneder på den højeste sats, får du {kr(maks.foerSkat * maaneder)} før skat og
          cirka {kr(maks.efterSkat * maaneder)} efter skat.
        </p>

        <h2>Krav for at få dagpenge</h2>
        <ul>
          <li>Du skal have været medlem af en a-kasse i mindst {d.aKasseMedlemskabMdr} måneder.</li>
          <li>
            Som fuldtidsforsikret skal du have haft en indkomst på mindst {kr(d.indkomstkrav)} inden for de seneste{" "}
            {d.indkomstkravAar} år. Kravet {retning(d.indkomstkrav, gd.indkomstkrav)} fra {kr(gd.indkomstkrav)} i{" "}
            {FORRIGE_AAR}.
          </li>
          <li>Du skal være tilmeldt som jobsøgende og stå til rådighed for arbejdsmarkedet.</li>
          <li>
            Som nyuddannet skal din uddannelse have varet mindst {d.dimittendUddannelseMdr} måneder, og du skal melde
            dig ind i a-kassen senest {d.dimittendTilmeldingDage} dage efter, at du er færdig.
          </li>
        </ul>
        <p>
          Dagpengeperioden er {tal(periodeAar)} år inden for {d.indkomstkravAar} år. Bliver du fyret, betaler din
          arbejdsgiver de første ledighedsdage som godtgørelse (G-dage) på højst {kr(d.gaDag)} pr. dag.
        </p>

        <h2>Typiske fejl</h2>
        <ul>
          <li>
            <strong>At regne med lønnen efter skat.</strong> Satsen er før skat, og der trækkes almindelig skat af
            dagpengene.
          </li>
          <li>
            <strong>At forvente {pct(d.dagpengeProcent)} af lønnen.</strong> Loftet gør, at de fleste med fuldtidsjob
            får den højeste sats, som ligger under {pct(d.dagpengeProcent)} af deres løn.
          </li>
          <li>
            <strong>At glemme at melde sig ledig første dag.</strong> Dagpengene regnes først fra den dag, du er
            tilmeldt som jobsøgende.
          </li>
          <li>
            <strong>At bruge {FORRIGE_AAR}-satsen i budgettet.</strong> Fra {AARSSKIFTE} er den højeste sats{" "}
            {kr(d.fuldtid)}.
          </li>
        </ul>
      </Artikel2027>

      <NaesteSkridt
        href="/dagpenge"
        aar={BLOG_AAR}
        handling="Beregn dine dagpenge"
        beskrivelse={`Skriv din løn og din forsikring, og se din dagpengesats før og efter skat med ${BLOG_AAR}-satserne.`}
      />
      <RelateredeIndlaeg slug={SLUG} />
    </BlogSide>
  );
}
