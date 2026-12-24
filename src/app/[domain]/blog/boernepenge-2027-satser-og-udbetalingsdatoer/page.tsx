import type { Metadata } from "next";
import Link from "next/link";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { Artikel2027, BlogSide, type FaqPunkt, KortSvar, RelateredeIndlaeg, RulleTabel } from "@/components/blog/Artikel2027";
import { blog2027Metadata } from "@/components/blog/blog-2027-metadata";
import {
  AARSSKIFTE,
  BLOG_AAR,
  datoTekst,
  EKSEMPLER,
  FORRIGE_AAR,
  forskelKr,
  GAMLE,
  kr,
  NYE,
  pct,
  retning,
  ugedagOgDato,
} from "@/lib/blog-2027";
import {
  aarligBelob,
  beregnAftrapning,
  boerneSatserFor,
  maanedligOmregnet,
  udbetalingsdatoerAar,
} from "@/lib/borneungeydelse";

const SLUG = "boernepenge-2027-satser-og-udbetalingsdatoer";

export async function generateMetadata(): Promise<Metadata> {
  return blog2027Metadata(SLUG);
}

const nye = boerneSatserFor(BLOG_AAR);
const gamle = boerneSatserFor(FORRIGE_AAR);
const [smaa, mellem, , unge] = nye;
const [smaaGl] = gamle;

const kvartaler = udbetalingsdatoerAar(BLOG_AAR, "kvartal");
const maaneder = udbetalingsdatoerAar(BLOG_AAR, "maaned");
const flyttede = maaneder.filter((u) => u.forskudt);

const ydelse = NYE.boerneydelse;
const hoejIndkomst = EKSEMPLER.boernepenge.hoejIndkomst;
const nedsaettelse = beregnAftrapning(hoejIndkomst, BLOG_AAR);
const nedsaettelseFoer = beregnAftrapning(hoejIndkomst, FORRIGE_AAR);

const tilskud = [
  { navn: "Ordinært børnetilskud, pr. barn", ny: NYE.barnetilskud.ordinaert, gl: GAMLE.barnetilskud.ordinaert },
  { navn: "Ekstra børnetilskud, pr. familie", ny: NYE.barnetilskud.ekstra, gl: GAMLE.barnetilskud.ekstra },
  { navn: "Børnetilskud ved flerbørnsfødsel, pr. barn", ny: NYE.barnetilskud.flerboern, gl: GAMLE.barnetilskud.flerboern },
];

const dagTekst = (d: Date) => ugedagOgDato(d, false);

const faq: FaqPunkt[] = [
  {
    question: `Hvor meget er børnepengene i ${BLOG_AAR}?`,
    answer: `Børne- og ungeydelsen er ${nye.map((s) => `${kr(s.hel)} pr. ${s.intervalNavn} for ${s.alder}`).join(", ")}. Beløbene er skattefri og gælder fra ${AARSSKIFTE}.`,
  },
  {
    question: `Hvornår udbetales børnepenge i ${BLOG_AAR}?`,
    answer: `Børneydelsen kommer ${kvartaler.map((u) => datoTekst(u.betalingsdato, false)).join(", ")}. Ungeydelsen kommer hver måned.`,
  },
  {
    question: `Stiger børnepengene i ${BLOG_AAR}?`,
    answer: `For et barn på ${smaa.alder} ${retning(smaa.hel, smaaGl.hel)} kvartalsbeløbet fra ${kr(smaaGl.hel)} til ${kr(smaa.hel)}, altså ${forskelKr(smaa.hel, smaaGl.hel)} pr. kvartal.`,
  },
  {
    question: "Hvad er børnepenge omregnet til pr. måned?",
    answer: `Et kvartal på ${kr(smaa.hel)} svarer til ${kr(maanedligOmregnet(smaa))} om måneden. Det er ikke en officiel sats, men årsbeløbet delt ud på årets måneder.`,
  },
  {
    question: `Hvornår bliver børnepengene nedsat i ${BLOG_AAR}?`,
    answer: `Er dit eget indtægtsgrundlag over ${kr(ydelse.aftrapningGraense)}, nedsættes ydelsen med ${pct(ydelse.aftrapningPct)} af beløbet over grænsen. Det er din egen indkomst, der tæller, også når I bor sammen.`,
  },
  {
    question: "Hvem får ungeydelsen?",
    answer: `Ungeydelsen på ${kr(unge.hel)} om måneden udbetales som udgangspunkt til forældrene, ligesom børneydelsen. Udbetaling Danmark kan vælge at udbetale den helt eller delvist til den unge selv.`,
  },
];

export default function Boernepenge2027Page() {
  return (
    <BlogSide>
      <Artikel2027
        slug={SLUG}
        faq={faq}
        kilder={[
          { emne: `Børne- og ungeydelse ${BLOG_AAR}`, url: ydelse.source, verifiedAt: ydelse.verifiedAt },
          { emne: `Børnetilskud ${BLOG_AAR}`, url: NYE.barnetilskud.source, verifiedAt: NYE.barnetilskud.verifiedAt },
        ]}
      >
        <KortSvar
          titel={`Kort svar: børnepenge ${BLOG_AAR}`}
          intro={
            <p>
              Satserne gælder fra {AARSSKIFTE} og er skattefri. Hver forælder får halvdelen, når I har fælles
              forældremyndighed.
            </p>
          }
          raekker={nye.map((s, i) => ({
            navn: `${s.alder}, pr. ${s.intervalNavn}`,
            gammel: kr(gamle[i].hel),
            ny: kr(s.hel),
            aendring: forskelKr(s.hel, gamle[i].hel),
          }))}
          beregner={{ href: "/boernepenge", tekst: `Beregn jeres børnepenge med ${BLOG_AAR}-satserne` }}
        />

        <p className="lead">
          Børne- og ungeydelsen, i daglig tale børnepenge, stiger igen i {BLOG_AAR}. Her er satserne, alle
          udbetalingsdatoer for året, reglerne for aftrapning ved høj indkomst og tilskuddene til enlige. Tallene er
          de samme, som vores <Link href="/boernepenge">børnepengeberegner</Link> regner med.
        </p>

        <h2>Satser for børne- og ungeydelse {BLOG_AAR}</h2>
        <RulleTabel label={`Børnepenge ${BLOG_AAR}`}>
            <thead>
              <tr>
                <th>Alder</th>
                <th>Pr. udbetaling</th>
                <th>Halvdelen</th>
                <th>Omregnet pr. måned</th>
                <th>Pr. år</th>
              </tr>
            </thead>
            <tbody>
              {nye.map((s) => (
                <tr key={s.alder}>
                  <td>{s.alder}</td>
                  <td>
                    {kr(s.hel)} pr. {s.intervalNavn}
                  </td>
                  <td>{kr(s.halv)}</td>
                  <td>{kr(maanedligOmregnet(s))}</td>
                  <td>{kr(aarligBelob(s))}</td>
                </tr>
              ))}
            </tbody>
          </RulleTabel>
        <p>
          Satsen skifter i kvartalet efter, at barnet har haft fødselsdag og er rykket op i en ny aldersgruppe, ikke
          på selve fødselsdagen. Fra den unge rykker op i den ældste gruppe, kommer pengene hver måned.
        </p>

        <h2>Udbetalingsdatoer {BLOG_AAR}</h2>
        <p>
          Børneydelsen udbetales kvartalsvis forud. Falder udbetalingsdagen på en weekend eller en helligdag, kommer
          pengene hverdagen før.
        </p>
        <RulleTabel label={`Udbetalingsdatoer ${BLOG_AAR}`}>
            <thead>
              <tr>
                <th>Kvartal</th>
                <th>Pengene står på kontoen</th>
              </tr>
            </thead>
            <tbody>
              {kvartaler.map((u) => (
                <tr key={u.maaned}>
                  <td>{datoTekst(u.dato, false)}</td>
                  <td>
                    {dagTekst(u.betalingsdato)}
                    {u.forskudt ? " (flyttet frem)" : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </RulleTabel>
        <p>
          Ungeydelsen udbetales hver måned, som udgangspunkt til forældrene.{" "}
          {flyttede.length
            ? `I ${BLOG_AAR} flyttes ${flyttede.length} af årets udbetalinger frem, fordi dagen er en weekend eller helligdag: ${flyttede
                .map((u) => `${datoTekst(u.dato, false)} bliver ${dagTekst(u.betalingsdato)}`)
                .join(", ")}.`
            : `I ${BLOG_AAR} flyttes ingen af årets udbetalinger.`}
        </p>

        <h2>Eksempel: to børn i samme familie</h2>
        <p>
          Har I ét barn på {smaa.alder} og ét på {mellem.alder}, lægges satserne sammen barn for barn:{" "}
          {kr(smaa.hel)} plus {kr(mellem.hel)} giver <strong>{kr(smaa.hel + mellem.hel)}</strong> pr. kvartal, eller{" "}
          {kr(aarligBelob(smaa) + aarligBelob(mellem))} om året. Bor I hver for sig med fælles forældremyndighed, får
          hver af jer halvdelen: {kr(smaa.halv + mellem.halv)} pr. kvartal.
        </p>

        <h2>Aftrapning ved høj indkomst</h2>
        <p>
          Er dit eget indtægtsgrundlag over {kr(ydelse.aftrapningGraense)} i {BLOG_AAR}, nedsættes ydelsen med{" "}
          {pct(ydelse.aftrapningPct)} af beløbet over grænsen. Grænsen {ydelse.aftrapningGraense > GAMLE.boerneydelse.aftrapningGraense ? "stiger" : "er uændret"}{" "}
          fra {kr(GAMLE.boerneydelse.aftrapningGraense)} i {FORRIGE_AAR}.
        </p>
        <p>
          Tjener du {kr(hoejIndkomst)}, er nedsættelsen <strong>{kr(nedsaettelse)}</strong> om året. Med samme indkomst
          i {FORRIGE_AAR} var den {kr(nedsaettelseFoer)}, fordi grænsen var lavere.
        </p>

        <h2>Børnetilskud til enlige {BLOG_AAR}</h2>
        <p>
          Er du enlig forsørger, kan du søge om børnetilskud oven i børnepengene. Beløbene er pr. kvartal.
        </p>
        <RulleTabel label={`Børnetilskud ${BLOG_AAR}`}>
            <thead>
              <tr>
                <th>Tilskud</th>
                <th>{FORRIGE_AAR}</th>
                <th>{BLOG_AAR}</th>
              </tr>
            </thead>
            <tbody>
              {tilskud.map((t) => (
                <tr key={t.navn}>
                  <td>{t.navn}</td>
                  <td>{kr(t.gl)}</td>
                  <td>{kr(t.ny)}</td>
                </tr>
              ))}
            </tbody>
          </RulleTabel>

        <h2>Typiske fejl</h2>
        <ul>
          <li>
            <strong>At regne ungeydelsen som et kvartal.</strong> Den ældste aldersgruppe får pengene hver måned, så
            beløbet i tabellen er pr. måned, ikke pr. kvartal.
          </li>
          <li>
            <strong>At regne med husstandens indkomst.</strong> Aftrapningen bruger kun din egen indkomst.
          </li>
          <li>
            <strong>At vente pengene på den nominelle dato.</strong> Falder den på en weekend eller helligdag, kommer
            pengene hverdagen før.
          </li>
          <li>
            <strong>At forveksle børnepenge og børnebidrag.</strong> Børnebidrag betales mellem forældre, der ikke bor
            sammen, og det regner du med <Link href="/boernebidrag">børnebidragsberegneren</Link>.
          </li>
        </ul>
      </Artikel2027>

      <NaesteSkridt
        href="/boernepenge"
        aar={BLOG_AAR}
        handling="Beregn jeres børnepenge"
        beskrivelse={`Skriv børnenes alder og din indkomst, og se jeres børne- og ungeydelse med ${BLOG_AAR}-satserne.`}
        sekundaer={{ href: "/boernebidrag", handling: "Beregn børnebidrag" }}
      />
      <RelateredeIndlaeg slug={SLUG} />
    </BlogSide>
  );
}
