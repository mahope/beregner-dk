import { notFound } from "next/navigation";
import { KalenderSide, buildKalenderMetadata } from "@/components/kalender/KalenderSide";
import { parseKalenderAar } from "@/lib/kalender";

interface PageProps {
  params: Promise<{ aar: string }>;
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
