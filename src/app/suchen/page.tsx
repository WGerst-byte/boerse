import type { Metadata } from "next";
import { Suspense } from "react";

import { SearchSkeleton } from "@/components/search/SearchSkeleton";
import { SearchView } from "@/components/search/SearchView";

export const metadata: Metadata = {
  title: "Suche",
  description:
    "Durchsuche alle Inhalte von Finanzpfad: ETFs, Lektionen, Lexikon-Begriffe und Quizfragen – mit Tippfehlertoleranz und Synonymen.",
};

interface SuchenPageProps {
  searchParams?: Record<string, string | string[] | undefined>;
}

function readInitialQuery(
  searchParams: SuchenPageProps["searchParams"],
): string {
  const raw = searchParams?.q;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === "string" ? value.slice(0, 200) : "";
}

export default function SuchenPage({ searchParams }: SuchenPageProps) {
  const initialQuery = readInitialQuery(searchParams);

  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchView initialQuery={initialQuery} />
    </Suspense>
  );
}
