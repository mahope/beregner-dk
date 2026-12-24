import { ContentSection } from "@/components/shell/CalculatorShell";
import type { NextCalculation, SourceLink } from "@/components/shell/CalculatorShell";
import { rejectionLimit, TILFAELDIG_FAKTA } from "@/lib/tilfaeldig";

const n = (value: number) => value.toLocaleString("da-DK");
const SPACE = 2 ** 32;

/**
 * "Sådan virker tilfældigheden", shared by every random page. The numbers
 * are computed from the same `rejectionLimit` the draws use.
 */
export function TilfaeldighedForklaring({ outcomes, noun }: { outcomes: number; noun: string }) {
  const thrownAway = SPACE - rejectionLimit(outcomes);
  return (
    <ContentSection title="Sådan virker tilfældigheden">
      <p>
        Trækningen sker i din browser med <code>crypto.getRandomValues</code>, den samme generator, som bruges til
        krypteringsnøgler. Den giver tilfældige heltal mellem 0 og {n(SPACE - 1)}. Siden bruger ikke{" "}
        <code>Math.random</code>, som ikke er lavet til sikkerhed og kan forudsiges ud fra tidligere tal.
      </p>
      <p>
        Et heltal skal ned på {n(outcomes)} {noun}. Det simple trick med rest ved division giver en lille skævhed, når{" "}
        {n(SPACE)} ikke går op i {n(outcomes)}: de laveste udfald får én værdi mere end de andre.{" "}
        {thrownAway === 0
          ? `Her går det op, så ingen værdier kasseres.`
          : `Her kasseres derfor de sidste ${n(thrownAway)} værdier og trækkes om, så hvert udfald har præcis ${n(rejectionLimit(outcomes) / outcomes)} værdier bag sig.`}{" "}
        Metoden hedder rejection sampling.
      </p>
      <p>
        Resultatet bliver trukket, før animationen starter. Animationen viser bare udfaldet, og den springes over, hvis du
        har slået bevægelse fra i styresystemet.
      </p>
    </ContentSection>
  );
}

export const TILFAELDIG_SOURCES: SourceLink[] = [
  { label: TILFAELDIG_FAKTA.webCrypto.label, url: TILFAELDIG_FAKTA.webCrypto.url },
  { label: TILFAELDIG_FAKTA.mdnCrypto.label, url: TILFAELDIG_FAKTA.mdnCrypto.url },
];

export const TILFAELDIG_TOOLS: NextCalculation[] = [
  { href: "/lykkehjul", title: "Lykkehjul", description: "Lav dit eget hjul med navne eller valg, og drej" },
  { href: "/plat-eller-krone", title: "Plat eller krone", description: "Kast en mønt med præcis 50/50-chance" },
  { href: "/terning", title: "Terning", description: "Slå med 1 til 6 terninger og se summen" },
  { href: "/lodtraekning", title: "Lodtrækning", description: "Træk vindere blandt navne" },
  { href: "/lodtraekning#tal", title: "Tilfældigt tal", description: "Et eller flere tal i et interval, fx 1 til 100" },
];

/** The three other tools, for "Næste beregning" on each tool page. */
export function otherTools(current: string): NextCalculation[] {
  return TILFAELDIG_TOOLS.filter((t) => !t.href.startsWith(current) && t.href !== "/lodtraekning#tal").slice(0, 3);
}
