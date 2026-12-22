import Link from "next/link";
import { BookOpen, Library, Lightbulb, RotateCcw, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

interface SearchEmptyStateProps {
  query: string;
  /** Aktiver Filter (Anzeigename) oder null, wenn „Alle“ aktiv ist. */
  filterLabel: string | null;
  /** Treffer in anderen Bereichen (nur relevant, wenn ein Filter aktiv ist). */
  otherMatchCount: number;
  onReset: () => void;
  onShowAll?: () => void;
}

export function SearchEmptyState({
  query,
  filterLabel,
  otherMatchCount,
  onReset,
  onShowAll,
}: SearchEmptyStateProps) {
  return (
    <div
      className="rounded-xl border border-border/80 bg-card p-6 text-center shadow-sm sm:p-10"
      data-testid="search-empty"
    >
      <span
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
        aria-hidden="true"
      >
        <SearchX className="h-6 w-6" />
      </span>

      <h2 className="mx-auto mt-4 max-w-2xl break-words text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        Keine Treffer für „{query}“
      </h2>

      {filterLabel ? (
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {otherMatchCount > 0 ? (
            <>
              Im Bereich <span className="font-semibold text-foreground">{filterLabel}</span>{" "}
              gibt es dafür keine Treffer. In allen Bereichen gibt es{" "}
              <span className="font-semibold text-foreground">{otherMatchCount}</span>{" "}
              {otherMatchCount === 1 ? "Treffer" : "Treffer"}.
            </>
          ) : (
            <>
              Auch im Bereich {filterLabel} und in allen anderen Bereichen gibt
              es dafür keine Treffer. Vielleicht hilft dir einer dieser Tipps
              weiter:
            </>
          )}
        </p>
      ) : (
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Vielleicht hilft dir einer dieser Tipps weiter:
        </p>
      )}

      <div className="mx-auto mt-5 max-w-lg rounded-lg bg-muted/50 px-4 py-3.5 text-left">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          <Lightbulb
            className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
          Tipps für deine Suche
        </p>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-muted-foreground marker:text-blue-500">
          <li>
            Prüfe die Schreibweise – kleine Tippfehler sind erlaubt („ETV“
            findet trotzdem ETFs).
          </li>
          <li>Versuche einen kürzeren oder allgemeineren Begriff.</li>
          <li>
            Nutze ein Synonym, zum Beispiel „Börsenfonds“ für ETF oder
            „Geldentwertung“ für Inflation.
          </li>
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {filterLabel && otherMatchCount > 0 && onShowAll ? (
          <Button type="button" onClick={onShowAll} data-testid="search-show-all">
            Alle Treffer anzeigen
          </Button>
        ) : null}
        <Button
          type="button"
          variant={filterLabel && otherMatchCount > 0 ? "outline" : "default"}
          onClick={onReset}
          data-testid="search-reset"
        >
          <RotateCcw aria-hidden="true" />
          Suche zurücksetzen
        </Button>
        <Button asChild variant="outline">
          <Link href="/lernen">
            <BookOpen aria-hidden="true" />
            Zum Lernbereich
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/lexikon">
            <Library aria-hidden="true" />
            Zum Lexikon
          </Link>
        </Button>
      </div>
    </div>
  );
}
