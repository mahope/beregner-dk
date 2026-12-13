export interface RabatResultat {
  besparelse: number;
  prisEfterRabat: number;
  besparelseProcent: number;
}

export function prisEfterRabat(originalPris: number, rabatProcent: number): RabatResultat | null {
  if (originalPris < 0 || rabatProcent < 0 || rabatProcent > 100) return null;

  const besparelse = originalPris * (rabatProcent / 100);
  const prisEfterRabat = originalPris - besparelse;

  return {
    besparelse,
    prisEfterRabat,
    besparelseProcent: rabatProcent,
  };
}

export function findRabatProcent(originalPris: number, prisEfter: number): RabatResultat | null {
  if (originalPris <= 0 || prisEfter < 0 || prisEfter > originalPris) return null;

  const rabatProcent = ((originalPris - prisEfter) / originalPris) * 100;

  return {
    besparelse: originalPris - prisEfter,
    prisEfterRabat: prisEfter,
    besparelseProcent: rabatProcent,
  };
}

/** Typical school-style discount problems (round numbers made up for the examples; no external source). */
export const RABAT_OPGAVER_PRIS: { vare: string; pris: number; procent: number }[] = [
  { vare: "Tablet", pris: 4250, procent: 65 },
  { vare: "Computer", pris: 8900, procent: 40 },
  { vare: "Cykel", pris: 3000, procent: 40 },
  { vare: "Komfur", pris: 3000, procent: 90 },
  { vare: "Bluse", pris: 200, procent: 20 },
  { vare: "Gryde", pris: 100, procent: 60 },
];

/** Problems where both prices are known and the discount percent is the answer. */
export const RABAT_OPGAVER_PROCENT: { vare: string; pris: number; efter: number }[] = [
  { vare: "Telefon", pris: 9000, efter: 9000 - 1125 },
  { vare: "To glas tomatsauce (tilbud)", pris: 40, efter: 35 },
];

/** Figures quoted in the FAQ and meta description, all computed from the two functions above. */
export const RABAT_FAQ = (() => {
  const tablet = prisEfterRabat(4250, 65)!;
  const telefon = findRabatProcent(9000, 9000 - 1125)!;
  const glas = findRabatProcent(40, 35)!;
  return {
    tabletPris: 4250,
    tabletEfter: tablet.prisEfterRabat,
    tabletSpar: tablet.besparelse,
    telefonPris: 9000,
    telefonNed: telefon.besparelse,
    telefonProcent: telefon.besparelseProcent,
    glasSpar: glas.besparelse,
    glasProcent: glas.besparelseProcent,
    glasStykpris: 35 / 2,
    procentAf400: 400 * 0.25,
    procentAf600: 600 * 0.15,
  };
})();