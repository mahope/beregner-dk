import { KalenderSide, buildKalenderMetadata } from "@/components/kalender/KalenderSide";
import { kalenderStandardAar } from "@/lib/kalender";

/**
 * `/kalender` shows the current year, and the next one from 1 December
 * (Danish time). The year is read per request, so the page must not be
 * frozen at build time; its canonical is the year page it shows.
 */
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return buildKalenderMetadata(kalenderStandardAar(new Date()));
}

export default async function KalenderPage() {
  return KalenderSide({ aar: kalenderStandardAar(new Date()) });
}
