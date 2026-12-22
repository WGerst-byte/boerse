import { Suspense } from "react";
import type { Metadata } from "next";

import { CompareView } from "@/components/compare/CompareView";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "ETF-Vergleich",
  description:
    "Vergleiche bis zu vier ETFs nebeneinander: Kosten, Region, Risiko, historische Wertentwicklung und mehr – in einfacher Sprache, mit illustrativen Beispieldaten.",
};

function CompareLoading() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8"
      data-testid="compare-loading"
      aria-busy="true"
      aria-label="ETF-Vergleich wird geladen"
    >
      <Skeleton className="h-56 w-full rounded-xl sm:h-52" />
      <Skeleton className="mt-6 h-72 w-full rounded-xl" />
      <div className="mt-8">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="mt-3 h-4 w-full max-w-xl" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<CompareLoading />}>
      <CompareView />
    </Suspense>
  );
}
