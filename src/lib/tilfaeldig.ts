/**
 * Randomness for /lykkehjul, /plat-eller-krone, /terning and /lodtraekning.
 *
 * Every draw comes from a `RandomSource` that returns unsigned 32-bit
 * integers. In the browser that is `crypto.getRandomValues`; tests inject a
 * seeded generator so the statistical tests are deterministic.
 *
 * Integers in a range use rejection sampling: `x % n` alone favours the low
 * numbers whenever 2^32 is not a multiple of n (for n = 3, the value 0 would
 * win one draw in 4.294.967.296 more often than 2). Values at or above the
 * largest multiple of n are thrown away and drawn again, so every outcome has
 * exactly the same number of source values behind it.
 *
 * Nothing here runs during server rendering: the pages render a fixed
 * starting state, and a draw only happens when the user presses a button.
 */

/** Returns a uniformly distributed integer in [0, 2^32). */
export type RandomSource = () => number;

const TWO_32 = 2 ** 32;
const TWO_53 = 2 ** 53;

/** Facts and sources the page text quotes. */
export const TILFAELDIG_FAKTA = {
  verifiedAt: "2026-11-29",
  /** Bartoš et al. 2023: 350.757 hand-flipped coins. */
  moentStudie: {
    kast: 350_757,
    sammeSide: 0.508,
    plat: 0.5,
    label: "Bartoš m.fl. (2023): Fair coins tend to land on the same side they started, 350.757 kast",
    url: "https://arxiv.org/abs/2310.04153",
  },
  webCrypto: {
    label: "W3C Web Cryptography API: getRandomValues()",
    url: "https://www.w3.org/TR/WebCryptoAPI/#Crypto-method-getRandomValues",
  },
  mdnCrypto: {
    label: "MDN: Crypto.getRandomValues()",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues",
  },
  /** Limits that keep the tools fast and the URLs short. */
  maksNavne: 200,
  maksNavneLaengde: 60,
  maksTerninger: 6,
  maksTal: 100,
} as const;

/** The browser's cryptographic generator, read in batches. */
export function cryptoSource(): RandomSource {
  const buffer = new Uint32Array(64);
  let index = buffer.length;
  return () => {
    if (index >= buffer.length) {
      globalThis.crypto.getRandomValues(buffer);
      index = 0;
    }
    return buffer[index++];
  };
}

/**
 * A small seeded generator (SplitMix32) for tests and reproducible examples.
 * Not for real draws: anyone who knows the seed knows the result.
 */
export function seededSource(seed: number): RandomSource {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    let z = state;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return (z ^ (z >>> 16)) >>> 0;
  };
}

/**
 * The largest multiple of `range` that fits in the source's value space.
 * Source values below it map evenly onto the range; the rest are redrawn.
 */
export function rejectionLimit(range: number, space: number = TWO_32): number {
  return space - (space % range);
}

/**
 * A uniform integer from `min` to `max`, both included. Ranges up to 2^53
 * values are supported (two source draws are combined above 2^32).
 */
export function randomInt(min: number, max: number, source: RandomSource): number {
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max)) {
    throw new RangeError("min og max skal være hele tal");
  }
  if (min > max) throw new RangeError("min skal være mindre end eller lig med max");
  const range = max - min + 1;
  if (!Number.isSafeInteger(range) || range > TWO_53) throw new RangeError("Intervallet er for stort");
  if (range === 1) return min;

  if (range <= TWO_32) {
    const limit = rejectionLimit(range, TWO_32);
    for (;;) {
      const x = source();
      if (x < limit) return min + (x % range);
    }
  }

  const limit = rejectionLimit(range, TWO_53);
  for (;;) {
    // 21 high bits and 32 low bits: a uniform integer in [0, 2^53).
    const x = (source() & 0x1fffff) * TWO_32 + source();
    if (x < limit) return min + (x % range);
  }
}

export type CoinSide = "plat" | "krone";

export function flipCoin(source: RandomSource): CoinSide {
  return randomInt(0, 1, source) === 0 ? "plat" : "krone";
}

export function rollDice(count: number, source: RandomSource, sides = 6): number[] {
  if (!Number.isInteger(count) || count < 1 || count > TILFAELDIG_FAKTA.maksTerninger) {
    throw new RangeError(`Vælg 1 til ${TILFAELDIG_FAKTA.maksTerninger} terninger`);
  }
  return Array.from({ length: count }, () => randomInt(1, sides, source));
}

/** Fisher-Yates: every order equally likely. Returns a new array. */
export function shuffle<T>(items: readonly T[], source: RandomSource): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i, source);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Draw `count` different entries, in the order they were drawn. A partial
 * Fisher-Yates: the first winner is uniform over everyone, the second over
 * everyone left, and so on.
 */
export function drawWinners<T>(items: readonly T[], count: number, source: RandomSource): T[] {
  if (!Number.isInteger(count) || count < 1) throw new RangeError("Vælg mindst én vinder");
  if (count > items.length) throw new RangeError("Der er ikke nok deltagere");
  const pool = [...items];
  for (let i = 0; i < count; i++) {
    const j = randomInt(i, pool.length - 1, source);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

/**
 * `count` random integers from `min` to `max`. With `unique`, no number
 * repeats (Floyd's algorithm: exactly `count` draws, every subset equally
 * likely), and the result is shuffled so the order is random too.
 */
export function drawNumbers(
  min: number,
  max: number,
  count: number,
  unique: boolean,
  source: RandomSource
): number[] {
  if (!Number.isInteger(count) || count < 1 || count > TILFAELDIG_FAKTA.maksTal) {
    throw new RangeError(`Vælg 1 til ${TILFAELDIG_FAKTA.maksTal} tal`);
  }
  if (!unique) return Array.from({ length: count }, () => randomInt(min, max, source));
  const range = max - min + 1;
  if (count > range) throw new RangeError("Intervallet har ikke så mange forskellige tal");
  const chosen = new Set<number>();
  for (let j = range - count; j < range; j++) {
    const t = randomInt(0, j, source);
    chosen.add(chosen.has(min + t) ? min + j : min + t);
  }
  return shuffle([...chosen], source);
}

/* ------------------------------------------------------------------ */
/* Exact probabilities for the page text                               */
/* ------------------------------------------------------------------ */

/**
 * Ways to roll each sum with `count` dice of `sides` sides, by convolution.
 * Index = sum. The total is sides^count.
 */
export function diceSumWays(count: number, sides = 6): number[] {
  let ways = [1];
  for (let d = 0; d < count; d++) {
    const next = new Array(ways.length + sides).fill(0);
    ways.forEach((w, sum) => {
      if (w === 0) return;
      for (let face = 1; face <= sides; face++) next[sum + face] += w;
    });
    ways = next;
  }
  return ways;
}

export interface DiceSumRow {
  sum: number;
  ways: number;
  probability: number;
}

export function diceSumTable(count: number, sides = 6): DiceSumRow[] {
  const ways = diceSumWays(count, sides);
  const total = sides ** count;
  const rows: DiceSumRow[] = [];
  for (let sum = count; sum <= count * sides; sum++) {
    rows.push({ sum, ways: ways[sum], probability: ways[sum] / total });
  }
  return rows;
}

/** The chance of `n` identical coin results in a row from a given flip on. */
export function sameSideStreakProbability(n: number): number {
  return 0.5 ** n;
}

/** The chance that at least one of `rolls` rolls of one die shows a given face. */
export function atLeastOneFaceProbability(rolls: number, sides = 6): number {
  return 1 - ((sides - 1) / sides) ** rolls;
}

/* ------------------------------------------------------------------ */
/* Names: parsing and sharing via the URL fragment                     */
/* ------------------------------------------------------------------ */

/**
 * One entry per line. A single pasted line with commas or semicolons
 * ("Anna, Bo, Carl") is split on those instead. Blank entries are dropped,
 * long ones are cut, and the list is capped.
 */
export function parseNames(text: string): string[] {
  const lines = text.split(/\r?\n/);
  const nonEmpty = lines.filter((line) => line.trim() !== "");
  const parts = nonEmpty.length === 1 && /[,;]/.test(nonEmpty[0]) ? nonEmpty[0].split(/[,;]/) : lines;
  return parts
    .map((part) => part.replace(/\s+/g, " ").trim().slice(0, TILFAELDIG_FAKTA.maksNavneLaengde))
    .filter((part) => part !== "")
    .slice(0, TILFAELDIG_FAKTA.maksNavne);
}

/**
 * The share link keeps the wheel's entries in the fragment (`#n=…`). A
 * fragment is not sent to the server or in the Referer header. Plausible's
 * script does read `location.href`, so an inline head script
 * (lykkehjul-fragment-privacy.ts) moves the fragment out of the address
 * before analytics loads, and sharing copies the link without putting it in
 * the address bar. So names never reach a request.
 */
export function encodeNamesFragment(names: readonly string[]): string {
  const params = new URLSearchParams();
  params.set("n", names.join("\n"));
  return `#${params.toString()}`;
}

export function decodeNamesFragment(hash: string): string[] | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!raw) return null;
  try {
    const value = new URLSearchParams(raw).get("n");
    if (value === null) return null;
    const names = parseNames(value);
    return names.length > 0 ? names : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Wheel geometry                                                      */
/* ------------------------------------------------------------------ */

/**
 * The pointer sits at the top (0°). Segment i spans [i·s, (i+1)·s) clockwise
 * from the top, with s = 360/n. Rotating the wheel clockwise by r degrees
 * puts the point at angle (360 - r mod 360) under the pointer.
 */
export function segmentAtPointer(rotation: number, count: number): number {
  const angle = (((360 - (rotation % 360)) % 360) + 360) % 360;
  return Math.min(count - 1, Math.floor(angle / (360 / count)));
}

/**
 * The next rotation that lands `winner` under the pointer, after at least
 * `turns` full turns from `current`. `offset` (0-1) is where in the segment
 * it stops; keep it away from the edges so no one argues about a line.
 */
export function rotationForWinner(
  current: number,
  winner: number,
  count: number,
  turns: number,
  offset: number
): number {
  const segment = 360 / count;
  const target = winner * segment + segment * (0.1 + 0.8 * offset);
  const wanted = (360 - target) % 360;
  const now = ((current % 360) + 360) % 360;
  return current + turns * 360 + ((wanted - now + 360) % 360);
}
