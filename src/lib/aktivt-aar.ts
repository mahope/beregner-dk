import { VIST_SATS_AAR } from "./satser";

/**
 * Year shown in titles, FAQ and schema on the rate pages. It switches to the
 * next year on 1 December once that year's rate file exists (2027 from
 * 1/12-2026), because searches for next year's rates start then. Pages that
 * print rates next to this year read them with `satserFor(AKTIVT_AAR)`.
 *
 * The date comes from `SATS_DATO` (build date, see `next.config.ts`).
 */
export const AKTIVT_AAR: number = VIST_SATS_AAR;
