import type { Metadata } from "next";
import Link from "next/link";
import { NaesteSkridt } from "@/components/BlogNaesteSkridt";
import { Artikel2027, BlogSide, type FaqPunkt, KortSvar, RelateredeIndlaeg } from "@/components/blog/Artikel2027";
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
import { ALDERSOPSPARING_2026, beregnAldersopsparing } from "@/lib/aldersopsparing";

const SLUG = "aldersopsparing-2027-satser-og-regler";

export async function generateMetadata(): Promise<Metadata> {
  return blog2027Metadata(SLUG);
}

const ny = NYE.aldersopsparing;
const gl = GAMLE.aldersopsparing;
const regler = ALDERSOPSPARING_2026;
const { aarTilFolkepension, taetPaaAar, forMeget, afkastPct } = EKSEMPLER.aldersopsparing;
const sidsteAarMedHoejtBeloeb = BLOG_AAR + regler.hoejtBeloebAar;

const fuld = beregnAldersopsparing({
  aarTilFolkepension,
  aarligIndbetaling: ny.grundbeloeb,
  antalAar: aarTilFolkepension,
  afkastPct,
  aar: BLOG_AAR,
});
const forMegetResultat = beregnAldersopsparing({
  aarTilFolkepension,
  aarligIndbetaling: forMeget,
  antalAar: aarTilFolkepension,
  afkastPct,
  aar: BLOG_AAR,
});
const taetPaa = beregnAldersopsparing({
  aarTilFolkepension: taetPaaAar,
  aarligIndbetaling: forMeget,
  antalAar: taetPaaAar,
  afkastPct,
  aar: BLOG_AAR,
});

const faq: FaqPunkt[] = [
  {
    question: `Hvor meget må man indbetale på aldersopsparing i ${BLOG_AAR}?`,
    answer: `Du kan indbetale ${kr(ny.grundbeloeb)} i ${BLOG_AAR}. Har du højst ${regler.hoejtBeloebAar} år til folkepensionsalderen, er grænsen ${kr(ny.hoejtBeloeb)}.`,
  },
  {
    question: `Hvornår gælder den høje grænse på ${kr(ny.hoejtBeloeb)}?`,
    answer: `Grænsen gælder, når du når folkepensionsalderen i ${sidsteAarMedHoejtBeloeb} eller tidligere. Reglen regnes i kalenderår, ikke ud fra din fødselsdag.`,
  },
  {
    question: "Hvad sker der, hvis jeg indbetaler for meget?",
    answer: `Det, der ligger over grænsen, får en afgift på ${pct(regler.afgiftOverGrundbeloeb)}, eller ${pct(regler.afgiftOverHoejtBeloeb)} hvis du er omfattet af den høje grænse. Kontakt pensionsselskabet, så det overskydende beløb kan flyttes til en anden pensionsordning, fx en ratepension.`,
  },
  {
    question: "Giver aldersopsparing fradrag?",
    answer: "Nej. Du får ikke fradrag, når du indbetaler, men til gengæld er udbetalingen skattefri.",
  },
  {
    question: "Hvor meget skat betaler man af afkastet?",
    answer: `Afkastet beskattes med ${pct(regler.palSats)} i PAL-skat hvert år. Pensionsselskabet trækker den selv.`,
  },
];

export default function Aldersopsparing2027Page() {
  return (
    <BlogSide>
      <Artikel2027
        slug={SLUG}
        faq={faq}
        kilder={[{ emne: `Beløbsgrænser ${BLOG_AAR}`, url: ny.source, verifiedAt: ny.verifiedAt }]}
      >
        <KortSvar
          titel={`Kort svar: aldersopsparing ${BLOG_AAR}`}
          intro={
            <p>
              Fra {AARSSKIFTE} {retning(ny.grundbeloeb, gl.grundbeloeb)} grænsen til <strong>{kr(ny.grundbeloeb)}</strong>{" "}
              om året, og til {kr(ny.hoejtBeloeb)}, når du har højst {regler.hoejtBeloebAar} år til
              folkepensionsalderen.
            </p>
          }
          raekker={[
            { navn: "Grundbeløb, alle", gammel: kr(gl.grundbeloeb), ny: kr(ny.grundbeloeb), aendring: forskelKr(ny.grundbeloeb, gl.grundbeloeb) },
            {
              navn: `Højst ${regler.hoejtBeloebAar} år til folkepension`,
              gammel: kr(gl.hoejtBeloeb),
              ny: kr(ny.hoejtBeloeb),
              aendring: forskelKr(ny.hoejtBeloeb, gl.hoejtBeloeb),
            },
            {
              navn: "Ratepension med fradrag, højst",
              gammel: kr(GAMLE.skat.ratepensionMax),
              ny: kr(NYE.skat.ratepensionMax),
              aendring: forskelKr(NYE.skat.ratepensionMax, GAMLE.skat.ratepensionMax),
            },
          ]}
          beregner={{ href: "/aldersopsparing", tekst: `Beregn din aldersopsparing med ${BLOG_AAR}-grænserne` }}
        />

        <p className="lead">
          Aldersopsparingen er den pensionsform, hvor du ikke får fradrag nu, men heller ikke betaler skat, når pengene
          kommer ud. Her er grænserne for {BLOG_AAR}, hvad det koster at indbetale for meget, og tre eksempler regnet
          med vores <Link href="/aldersopsparing">aldersopsparingsberegner</Link>.
        </p>

        <h2>Beløbsgrænserne {BLOG_AAR}</h2>
        <p>
          Alle kan indbetale grundbeløbet på {kr(ny.grundbeloeb)}. Når du når folkepensionsalderen i{" "}
          {sidsteAarMedHoejtBeloeb} eller tidligere, kan du indbetale {kr(ny.hoejtBeloeb)} i stedet. Det giver plads til
          at flytte en større del af opsparingen over i den skattefri form i de sidste år før pension.
        </p>
        <p>
          Grænsen gælder alle dine aldersopsparinger tilsammen, også den del, din arbejdsgiver indbetaler. Tjek derfor
          din samlede indbetaling, hvis du både har en ordning gennem jobbet og en i banken.
        </p>

        <h2>Eksempel: fuld indbetaling i {aarTilFolkepension} år</h2>
        <p>
          Du har {aarTilFolkepension} år til folkepension og indbetaler grundbeløbet på {kr(ny.grundbeloeb)} hvert år.
          Med et afkast på {tal(afkastPct)} % om året før skat står der cirka <strong>{kr(fuld.saldo)}</strong> på kontoen, når du går på pension. Det er{" "}
          {kr(fuld.samletIndbetaling)} indbetalt og {kr(fuld.samletAfkastEfterSkat)} i afkast efter PAL-skat på{" "}
          {kr(fuld.samletPalSkat)}. Hele beløbet udbetales skattefrit.
        </p>

        <h2>Eksempel: {kr(forMeget)} om året er for meget</h2>
        <p>
          Indbetaler du {kr(forMeget)} med {aarTilFolkepension} år til folkepension, ligger {kr(forMegetResultat.overGraense)}{" "}
          over grænsen. Afgiften er {pct(regler.afgiftOverGrundbeloeb)}, altså {kr(forMegetResultat.afgift)} om året.
          Har du højst {regler.hoejtBeloebAar} år tilbage, er der plads til hele beløbet: med {taetPaaAar} år til
          folkepension er grænsen {kr(taetPaa.beloebsGraense)}, og afgiften er {kr(taetPaa.afgift)}.
        </p>

        <h2>Aldersopsparing eller ratepension</h2>
        <p>
          Ratepension giver fradrag nu, men udbetalingen beskattes. Aldersopsparing giver intet fradrag, men udbetalingen
          er skattefri. Forventer du en lavere skat som pensionist end i dag, er ratepension ofte bedst. Forventer du
          samme skat eller er tæt på pension, kan aldersopsparing være bedre, især fordi udbetalingen ikke sætter dit
          pensionstillæg ned. Du kan indbetale op til {kr(NYE.skat.ratepensionMax)} om året på en ratepension med
          fradrag. Se hvad det betyder for din samlede pension med <Link href="/pension">pensionsberegneren</Link>.
        </p>

        <h2>Typiske fejl</h2>
        <ul>
          <li>
            <strong>At glemme arbejdsgiverens indbetaling.</strong> Grænsen gælder alt, du sætter ind på
            aldersopsparing i året.
          </li>
          <li>
            <strong>At regne den høje grænse fra fødselsdagen.</strong> Den gælder fra kalenderåret{" "}
            {regler.hoejtBeloebAar} år før det år, du når folkepensionsalderen.
          </li>
          <li>
            <strong>At bruge grænsen fra {FORRIGE_AAR}.</strong> Satsen er {kr(ny.grundbeloeb)} i {BLOG_AAR}, ikke{" "}
            {kr(gl.grundbeloeb)}.
          </li>
          <li>
            <strong>At lade for meget stå.</strong> Kontakt pensionsselskabet, når du opdager det, så det
            overskydende beløb kan flyttes til en anden pensionsordning i stedet for at koste afgift.
          </li>
        </ul>
      </Artikel2027>

      <NaesteSkridt
        href="/aldersopsparing"
        aar={BLOG_AAR}
        handling="Beregn din aldersopsparing"
        beskrivelse={`Skriv din alder og din indbetaling, og se grænsen, afgiften og din saldo ved pension med ${BLOG_AAR}-satserne.`}
        sekundaer={{ href: "/pension", handling: "Se din samlede pension" }}
      />
      <RelateredeIndlaeg slug={SLUG} />
    </BlogSide>
  );
}
