import { KalenderSide, buildKalenderMetadata } from "@/components/kalender/KalenderSide";
import { kalenderStandardAar } from "@/lib/kalender";

/**
 * `/kalender` shows the current year, and the next one from 1 December
 * (Danish time). The year follows today's date, so the page uses ISR like the
 * other day pages: it goes stale after five minutes, and the next visit
 * rebuilds it in the background. Without traffic the old year can be served
 * for up to `expireTime` (two hours). Its canonical is the year page it shows.
 */
export const revalidate = 300;

export async function generateMetadata() {
  return buildKalenderMetadata(kalenderStandardAar(new Date()));
}

export default async function KalenderPage() {
  return KalenderSide({ aar: kalenderStandardAar(new Date()) });
}
