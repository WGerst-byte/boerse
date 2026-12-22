import { Skeleton } from "@/components/ui/skeleton";

/** Ladezustand für die Suspense-Grenze der Suchseite. */
export function SearchSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      aria-busy="true"
      aria-label="Suche wird geladen"
      data-testid="search-loading"
    >
      <Skeleton className="h-[240px] w-full rounded-xl sm:h-[252px]" />

      <div className="mt-5 flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-11 w-24 rounded-full" />
        ))}
      </div>

      <div className="mt-8">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-8 w-64 max-w-full" />
        <Skeleton className="mt-2 h-4 w-full max-w-xl" />
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-28 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}
