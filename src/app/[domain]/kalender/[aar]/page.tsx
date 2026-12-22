import { notFound } from "next/navigation";
import { KalenderSide, buildKalenderMetadata } from "@/components/kalender/KalenderSide";
import { KALENDER_AAR, parseKalenderAar } from "@/lib/kalender";

interface PageProps {
  params: Promise<{ aar: string }>;
}

// The domain layout allows only prerendered params (`dynamicParams = false`),
// so every calendar year is listed. The page answers 404 off the Danish site.
export function generateStaticParams() {
  return KALENDER_AAR.map((aar) => ({ aar: String(aar) }));
}

export async function generateMetadata({ params }: PageProps) {
  const aar = parseKalenderAar((await params).aar);
  if (!aar) return { robots: { index: false, follow: false } };
  return buildKalenderMetadata(aar);
}

export default async function KalenderAarPage({ params }: PageProps) {
  const aar = parseKalenderAar((await params).aar);
  if (!aar) notFound();
  return KalenderSide({ aar });
}
