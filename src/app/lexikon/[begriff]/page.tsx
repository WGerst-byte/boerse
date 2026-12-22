import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GlossaryDetailView } from "@/components/lexikon/GlossaryDetailView";
import { getGlossaryNeighbors } from "@/components/lexikon/lexikon-logic";
import {
  getGlossaryEntry,
  getRelatedGlossary,
  glossaryEntries,
} from "@/lib/content";

interface BegriffPageProps {
  params: { begriff: string };
}

export function generateStaticParams() {
  return glossaryEntries.map((entry) => ({ begriff: entry.slug }));
}

export function generateMetadata({
  params,
}: BegriffPageProps): Metadata {
  const entry = getGlossaryEntry(params.begriff);
  if (!entry) {
    return { title: "Begriff nicht gefunden" };
  }
  return {
    title: `${entry.begriff} – Finanzlexikon`,
    description: `${entry.kurz} Einfach erklärt im Finanzlexikon von Finanzpfad.`,
  };
}

export default function BegriffPage({ params }: BegriffPageProps) {
  const entry = getGlossaryEntry(params.begriff);
  if (!entry) {
    notFound();
  }

  const { previous, next } = getGlossaryNeighbors(
    glossaryEntries,
    entry.slug,
  );
  const related = getRelatedGlossary(entry);

  return (
    <GlossaryDetailView
      entry={entry}
      related={related}
      previous={previous}
      next={next}
    />
  );
}
