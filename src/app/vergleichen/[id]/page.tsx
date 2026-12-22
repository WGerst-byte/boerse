import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EtfDetailView } from "@/components/compare/EtfDetailView";
import { etfs, getEtfById } from "@/lib/content";

interface EtfDetailPageProps {
  params: { id: string };
}

/** Alle 15 ETF-Detailseiten werden statisch vorgerendert. */
export function generateStaticParams() {
  return etfs.map((etf) => ({ id: etf.id }));
}

/** Unbekannte IDs sollen 404 liefern statt dynamisch gerendert zu werden. */
export const dynamicParams = false;

export function generateMetadata({ params }: EtfDetailPageProps): Metadata {
  const etf = getEtfById(params.id);
  if (!etf) {
    return {
      title: "ETF nicht gefunden",
      description: "Dieser ETF ist in den Beispieldaten von Finanzpfad nicht vorhanden.",
    };
  }

  return {
    title: `${etf.name} – ETF-Details`,
    description: `${etf.beschreibung} Alle Kennzahlen sind illustrative Beispieldaten, keine Anlageberatung und keine Prognose.`,
  };
}

export default function EtfDetailPage({ params }: EtfDetailPageProps) {
  const etf = getEtfById(params.id);
  if (!etf) notFound();

  return <EtfDetailView etf={etf} />;
}
