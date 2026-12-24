/**
 * Debt payoff simulation behind the calculator on `/gaeldsfri`.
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
