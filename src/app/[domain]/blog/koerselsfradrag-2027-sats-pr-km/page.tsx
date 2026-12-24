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
  forskelOere,
  GAMLE,
  koerselEksempel,
  kr,
  krOere,
  NYE,
  pct,
  retning,
  tal,
  talOere,
} from "@/lib/blog-2027";

const SLUG = "koerselsfradrag-2027-sats-pr-km";

export async function generateMetadata(): Promise<Metadata> {
  return blog2027Metadata(SLUG);
}

const s = NYE.skat;
const g = GAMLE.skat;
const km = (n: number) => `${tal(n)} km`;
const prKm = krOere;

const { kmPerDag, langKmPerDag, arbejdsdage, indkomst } = EKSEMPLER.koersel;
const hoejIndkomst = EKSEMPLER.skat.bruttoloen;

const kort = koerselEksempel(kmPerDag, hoejIndkomst, BLOG_AAR);
const kortFoer = koerselEksempel(kmPerDag, hoejIndkomst, FORRIGE_AAR);
const lang = koerselEksempel(langKmPerDag, hoejIndkomst, BLOG_AAR);
const lav = koerselEksempel(kmPerDag, indkomst, BLOG_AAR);
const lavFoer = koerselEksempel(kmPerDag, indkomst, FORRIGE_AAR);

const lavStrækning = s.koerselHoejGraense - s.koerselBundgraense;

const faq: FaqPunkt[] = [
  {
    question: `Hvad er kørselsfradraget i ${BLOG_AAR}?`,
    answer: `Kørselsfradraget er ${prKm(s.koerselSatsLav)} pr. km for den daglige kørsel mellem ${km(s.koerselBundgraense)} og ${km(s.koerselHoejGraense)}, og ${prKm(s.koerselSatsHoej)} pr. km derover. I ${FORRIGE_AAR} var satserne ${prKm(g.koerselSatsLav)} og ${prKm(g.koerselSatsHoej)}.`,
  },
  {
    question: `Hvorfor falder kørselsfradraget i ${BLOG_AAR}?`,
    answer: `Satsen var midlertidigt forhøjet i ${FORRIGE_AAR}. Forhøjelsen udløber ved årsskiftet, så satsen ${retning(s.koerselSatsLav, g.koerselSatsLav)} til ${prKm(s.koerselSatsLav)} pr. km fra ${AARSSKIFTE}.`,
  },
  {
    question: "Hvornår får man kørselsfradrag?",
    answer: `Du får fradrag, når din daglige tur frem og tilbage mellem hjem og arbejde er over ${km(s.koerselBundgraense)}. De første ${km(s.koerselBundgraense)} hver dag giver ikke fradrag.`,
  },
  {
    question: `Hvad er satsen i yderkommuner i ${BLOG_AAR}?`,
    answer: `Bor du i en yderkommune eller på en af de småøer, der er med i ordningen, er satsen ${prKm(s.koerselYderkommuneSats)} pr. km for al kørsel over ${km(s.koerselBundgraense)}.`,
  },
  {
    question: `Hvad er det ekstra fradrag ved lav indkomst i ${BLOG_AAR}?`,
    answer: `Er din indkomst før AM-bidrag under ${kr(s.koerselEkstraAftrapningFra)}, får du ${pct(s.koerselEkstraPct)} af dit kørselsfradrag oveni, dog højst ${kr(s.koerselEkstraFradragMax)}. Tillægget trappes ned, så det er væk ved ${kr(s.koerselEkstraIndkomstGraense)}.`,
  },
  {
    question: "Hvad er kørselsfradraget værd i kroner?",
    answer: `Kørselsfradraget er et ligningsmæssigt fradrag, så det sparer dig skat svarende til kommuneskatten og kirkeskatten. Med en gennemsnitlig kommuneskat på ${pct(s.kommuneskatSnit)} er hver krone i fradrag cirka ${talOere(s.kommuneskatSnit)} kr. værd.`,
  },
];

export default function Koerselsfradrag2027Page() {
  return (
    <BlogSide>
      <Artikel2027
        slug={SLUG}
        faq={faq}
        kilder={[
          { emne: `Satser for befordringsfradrag ${BLOG_AAR}`, url: NYE.skatKilder.befordring, verifiedAt: NYE.skatKilder.verifiedAt },
          { emne: "Beregn dit kørselsfradrag", url: NYE.skatKilder.koerselsfradrag, verifiedAt: NYE.skatKilder.verifiedAt },
          { emne: "Ekstra fradrag ved lav indkomst", url: NYE.skatKilder.ligningsloven, verifiedAt: NYE.skatKilder.verifiedAt },
        ]}
      >
        <KortSvar
          titel={`Kort svar: kørselsfradrag ${BLOG_AAR}`}
          intro={
            <p>
              Satsen {retning(s.koerselSatsLav, g.koerselSatsLav)} fra {prKm(g.koerselSatsLav)} til{" "}
              <strong>{prKm(s.koerselSatsLav)}</strong> pr. km fra {AARSSKIFTE}, fordi den midlertidige forhøjelse i{" "}
              {FORRIGE_AAR} udløber. Grænsen på {km(s.koerselBundgraense)} om dagen er den samme.
            </p>
          }
          raekker={[
            {
              navn: `Pr. km, ${km(s.koerselBundgraense)} til ${km(s.koerselHoejGraense)}`,
              gammel: prKm(g.koerselSatsLav),
              ny: prKm(s.koerselSatsLav),
              aendring: forskelOere(s.koerselSatsLav, g.koerselSatsLav),
            },
            {
              navn: `Pr. km over ${km(s.koerselHoejGraense)}`,
              gammel: prKm(g.koerselSatsHoej),
              ny: prKm(s.koerselSatsHoej),
              aendring: forskelOere(s.koerselSatsHoej, g.koerselSatsHoej),
            },
            {
              navn: "Pr. km i yderkommuner",
              gammel: prKm(g.koerselYderkommuneSats),
              ny: prKm(s.koerselYderkommuneSats),
              aendring: forskelOere(s.koerselYderkommuneSats, g.koerselYderkommuneSats),
            },
            {
              navn: "Ekstra fradrag ved lav indkomst, højst",
              gammel: kr(g.koerselEkstraFradragMax),
              ny: kr(s.koerselEkstraFradragMax),
              aendring: forskelKr(s.koerselEkstraFradragMax, g.koerselEkstraFradragMax),
            },
            {
              navn: "Storebælt, pr. tur i bil",
              gammel: kr(g.koerselBroStorebaelt),
              ny: kr(s.koerselBroStorebaelt),
              aendring: forskelKr(s.koerselBroStorebaelt, g.koerselBroStorebaelt),
            },
            {
              navn: "Øresund, pr. tur i bil",
              gammel: kr(g.koerselBroOeresund),
              ny: kr(s.koerselBroOeresund),
              aendring: forskelKr(s.koerselBroOeresund, g.koerselBroOeresund),
            },
          ]}
          beregner={{ href: "/befordringsfradrag", tekst: `Beregn dit kørselsfradrag med ${BLOG_AAR}-satserne` }}
        />

        <p className="lead">
          Kørselsfradraget {retning(s.koerselSatsLav, g.koerselSatsLav)} mærkbart i {BLOG_AAR}. Her er de nye satser,
          hvad faldet betyder i kroner for en almindelig pendler, og reglerne for yderkommuner og lav indkomst. Alle
          eksempler er regnet med vores <Link href="/befordringsfradrag">befordringsfradragsberegner</Link>.
        </p>

        <h2>Sådan regnes kørselsfradraget</h2>
        <p>
          Fradraget regnes af den korteste normale vej frem og tilbage mellem hjem og arbejde. De første{" "}
          {km(s.koerselBundgraense)} om dagen giver ikke fradrag. De næste {km(lavStrækning)} giver{" "}
          {prKm(s.koerselSatsLav)} pr. km, og alt over {km(s.koerselHoejGraense)} giver {prKm(s.koerselSatsHoej)} pr.
          km. Fradraget gælder kun de dage, du faktisk kører på arbejde, og det er lige meget, om du kører i bil, på
          cykel eller med tog.
        </p>

        <h2>Eksempel: {km(kmPerDag)} om dagen</h2>
        <p>
          Du kører {km(kmPerDag)} frem og tilbage og arbejder {arbejdsdage} dage om året. Det giver:
        </p>
        <RulleTabel label="Eksempel på kørselsfradrag">
            <thead>
              <tr>
                <th>Pr. år</th>
                <th>{FORRIGE_AAR}</th>
                <th>{BLOG_AAR}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Fradrag pr. dag</td>
                <td>{krOere(kortFoer.fradraegPerDag)}</td>
                <td>{krOere(kort.fradraegPerDag)}</td>
              </tr>
              <tr>
                <td>Fradrag pr. år</td>
                <td>{kr(kortFoer.fradraegPerAar)}</td>
                <td>{kr(kort.fradraegPerAar)}</td>
              </tr>
              <tr>
                <td>Skatteværdi med gennemsnitlig kommuneskat</td>
                <td>{kr(kortFoer.skattevaerdi)}</td>
                <td>{kr(kort.skattevaerdi)}</td>
              </tr>
            </tbody>
          </RulleTabel>
        <p>
          Fradraget {retning(kort.fradraegPerAar, kortFoer.fradraegPerAar)} med{" "}
          {kr(Math.abs(kort.fradraegPerAar - kortFoer.fradraegPerAar))}, og du betaler{" "}
          {kr(Math.abs(kort.skattevaerdi - kortFoer.skattevaerdi))} mere i skat om året for den samme kørsel.
        </p>

        <h2>Eksempel: lang pendling på {km(langKmPerDag)}</h2>
        <p>
          Kører du {km(langKmPerDag)} om dagen, giver de første {km(s.koerselBundgraense)} intet, kilometerne op til{" "}
          {km(s.koerselHoejGraense)} giver {prKm(s.koerselSatsLav)}, og resten giver {prKm(s.koerselSatsHoej)}.
          Fradraget bliver {krOere(lang.fradraegPerDag)} om dagen og <strong>{kr(lang.fradraegPerAar)}</strong> om
          året.
        </p>

        <h2>Ekstra fradrag ved lav indkomst</h2>
        <p>
          Er din indkomst før AM-bidrag under {kr(s.koerselEkstraAftrapningFra)}, får du {pct(s.koerselEkstraPct)}{" "}
          af kørselsfradraget oveni, højst {kr(s.koerselEkstraFradragMax)}. Over {kr(s.koerselEkstraAftrapningFra)}{" "}
          trappes tillægget ned, og ved {kr(s.koerselEkstraIndkomstGraense)} er det væk. Loftet{" "}
          {retning(s.koerselEkstraFradragMax, g.koerselEkstraFradragMax)} fra {kr(g.koerselEkstraFradragMax)} i{" "}
          {FORRIGE_AAR}.
        </p>
        <p>
          Med samme kørsel som i første eksempel og en indkomst på {kr(indkomst)} er det ekstra fradrag{" "}
          {kr(lav.ekstraFradragPerAar)} i {BLOG_AAR} mod {kr(lavFoer.ekstraFradragPerAar)} i {FORRIGE_AAR}.
        </p>

        <h2>Yderkommuner og broer</h2>
        <p>
          I yderkommunerne og på en række småøer er satsen {prKm(s.koerselYderkommuneSats)} pr. km for al kørsel over{" "}
          {km(s.koerselBundgraense)}. Krydser du Storebælt eller Øresund, får du et fast fradrag pr. tur:{" "}
          {kr(s.koerselBroStorebaelt)} over Storebælt og {kr(s.koerselBroOeresund)} over Øresund i bil, og{" "}
          {kr(s.koerselBroStorebaeltOff)} og {kr(s.koerselBroOeresundOff)} med offentlig transport.
        </p>

        <h2>Typiske fejl</h2>
        <ul>
          <li>
            <strong>At regne afstanden én vej.</strong> Grænsen på {km(s.koerselBundgraense)} er for hele turen frem og
            tilbage.
          </li>
          <li>
            <strong>At tælle hjemmearbejdsdage med.</strong> Fradraget gælder kun de dage, du faktisk kører.
          </li>
          <li>
            <strong>At glemme forskudsopgørelsen.</strong> Ret dit kørselsfradrag for {BLOG_AAR}, ellers kan den
            lavere sats give restskat.
          </li>
          <li>
            <strong>At tro, fradraget er beløbet, du sparer.</strong> Du sparer kun skatten af fradraget, cirka{" "}
            {pct(s.kommuneskatSnit)} med gennemsnitlig kommuneskat.
          </li>
        </ul>
      </Artikel2027>

      <NaesteSkridt
        href="/befordringsfradrag"
        aar={BLOG_AAR}
        handling="Beregn dit kørselsfradrag"
        beskrivelse={`Skriv din daglige kørsel og dine arbejdsdage, og se dit fradrag med ${BLOG_AAR}-satserne.`}
      />
      <RelateredeIndlaeg slug={SLUG} />
    </BlogSide>
  );
}
