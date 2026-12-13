/**
 * Debt payoff simulation shared by the calculator and the worked example on
 * `/gaeldsfri`, so a number printed in the text can never contradict the tool.
 *
 * Each month: interest (rate / 12) is added, every debt gets its minimum
 * payment, and the extra amount goes to the debts in the order given by
 * `sortFn` (avalanche: highest rate first, snowball: smallest balance first).
 */
export interface AfviklingPost {
  gaeld: number;
  /** Monthly rate as a fraction (annual percent / 100 / 12). */
  rente: number;
  minAfdrag: number;
}

export interface AfviklingResultat {
  maaneder: number;
  totalRente: number;
  samletBetalt: number;
}

export function simulerAfvikling(
  poster: AfviklingPost[],
  ekstra: number,
  sortFn: (a: AfviklingPost, b: AfviklingPost) => number,
): AfviklingResultat {
  const samletGaeld = poster.reduce((s, p) => s + p.gaeld, 0);
  const balancer = poster.map((p) => ({ ...p, balance: p.gaeld }));
  let totalRente = 0;
  let maaneder = 0;
  const maxMaaneder = 600;

  while (balancer.some((b) => b.balance > 0) && maaneder < maxMaaneder) {
    maaneder++;

    for (const b of balancer) {
      if (b.balance > 0) {
        const renteBeloeb = b.balance * b.rente;
        b.balance += renteBeloeb;
        totalRente += renteBeloeb;
      }
    }

    for (const b of balancer) {
      if (b.balance > 0) {
        b.balance -= Math.min(b.balance, b.minAfdrag);
      }
    }

    let restEkstra = ekstra;
    const sorteret = balancer.filter((b) => b.balance > 0).sort(sortFn);
    for (const b of sorteret) {
      if (restEkstra <= 0 || b.balance <= 0) continue;
      const betaling = Math.min(b.balance, restEkstra);
      b.balance -= betaling;
      restEkstra -= betaling;
    }
  }

  return {
    maaneder,
    totalRente: Math.round(totalRente),
    samletBetalt: Math.round(samletGaeld + totalRente),
  };
}

export const lavineRaekkefoelge = (a: AfviklingPost, b: AfviklingPost) => b.rente - a.rente;
export const sneboldRaekkefoelge = (a: AfviklingPost, b: AfviklingPost) => a.gaeld - b.gaeld;

/** Annual percent to the monthly fraction the simulation expects. */
export const maanedligRente = (aarsProcent: number) => aarsProcent / 100 / 12;

/**
 * Worked example shown on the page and quoted in the FAQ. The inputs are
 * made-up round figures (no external source); every output is computed by
 * `simulerAfvikling`, the same function the calculator uses.
 */
export const GAELDSFRI_EKSEMPEL = (() => {
  const poster = [
    { navn: "Kreditkort", gaeld: 20000, aarsrente: 20, minAfdrag: 500 },
    { navn: "Forbrugslån", gaeld: 8000, aarsrente: 8, minAfdrag: 300 },
  ];
  const ekstra = 1000;
  const regn = poster.map((p) => ({
    gaeld: p.gaeld,
    rente: maanedligRente(p.aarsrente),
    minAfdrag: p.minAfdrag,
  }));
  return {
    poster,
    ekstra,
    lavine: simulerAfvikling(regn, ekstra, lavineRaekkefoelge),
    snebold: simulerAfvikling(regn, ekstra, sneboldRaekkefoelge),
    udenEkstra: simulerAfvikling(regn, 0, () => 0),
  };
})();
