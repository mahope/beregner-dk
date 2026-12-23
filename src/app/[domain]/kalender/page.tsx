import { KalenderSide, buildKalenderMetadata } from "@/components/kalender/KalenderSide";
import { kalenderStandardAar } from "@/lib/kalender";

/**
 * `/kalender` shows the current year, and the next one from 1 December
 * (Danish time). The year follows today's date, so the page is rebuilt in the
 * background at most five minutes after it goes stale (ISR), like the other
 * day pages; its canonical is the year page it shows.
 */
export const revalidate = 300;

export async function generateMetadata() {
  return buildKalenderMetadata(kalenderStandardAar(new Date()));
}

export default async function KalenderPage() {
  return KalenderSide({ aar: kalenderStandardAar(new Date()) });
}
