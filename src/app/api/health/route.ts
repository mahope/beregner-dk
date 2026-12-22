import { AARSTAL_OVERGANG, aarstalOvergang } from "@/lib/aarstal-overgang";
import { AKTIVT_SATS_AAR, VIST_SATS_AAR, satsAarFor, visningsAarFor } from "@/lib/satser";

export const dynamic = "force-dynamic";

/**
 * The rate year is fixed when the site is built (`SATS_DATO`, see
 * `next.config.ts`). `satser.foraeldet` turns true when the build is older
 * than a year switch (1 December for the shown year, 1 January for the rates
 * in force, 16 January for titles that name both years), so monitoring can ask
 * for a rebuild. The status stays "ok": the site still works, it only shows
 * last year's rates or titles.
 */
export function GET() {
  const nu = new Date();
  const forventetVist = visningsAarFor(nu);
  const forventetAktivt = satsAarFor("skat", nu);
  return Response.json({
    status: "ok",
    timestamp: nu.toISOString(),
    satser: {
      byggedato: process.env.SATS_DATO ?? null,
      vistAar: VIST_SATS_AAR,
      aktivtAar: AKTIVT_SATS_AAR,
      foraeldet:
        forventetVist !== VIST_SATS_AAR ||
        forventetAktivt !== AKTIVT_SATS_AAR ||
        aarstalOvergang(nu, forventetVist) !== AARSTAL_OVERGANG,
    },
  });
}
