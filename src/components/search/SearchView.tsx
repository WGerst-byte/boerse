"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  CircleHelp,
  GraduationCap,
  Layers,
  Library,
  Lightbulb,
  Search,
  type LucideIcon,
} from "lucide-react";

import { SearchBar } from "@/components/SearchBar";
import { SearchEmptyState } from "@/components/search/SearchEmptyState";
import { SearchResultCard } from "@/components/search/SearchResultCard";
import {
  SEARCH_TYPE_ORDER,
  getQueryTerms,
  getSearchItems,
  getSearchStats,
  getSearchSuggestions,
  getSynonymHint,
  searchContent,
  type SearchFilter,
} from "@/lib/search";
import { cn } from "@/lib/utils";

const INITIAL_VISIBLE_RESULTS = 24;
const LOAD_MORE_STEP = 24;

interface FilterMeta {
  /** Anzeige im Filter-Chip. */
  label: string;
  /** Anzeige in Zählern und Überschriften. */
  overviewLabel: string;
  overviewTitle: string;
  description: string;
  icon: LucideIcon;
}

const FILTER_META: Record<SearchFilter, FilterMeta> = {
  alle: {
    label: "Alle",
    overviewLabel: "Inhalte",
    overviewTitle: "",
    description: "",
    icon: Layers,
  },
  etf: {
    label: "ETFs",
    overviewLabel: "ETFs",
    overviewTitle: "ETFs im Überblick",
    description:
      "Beispiel-ETFs von weltweit gestreut bis Anleihen – mit Kosten, Risiko und Beschreibung.",
    icon: BarChart3,
  },
  lektion: {
    label: "Lernen",
    overviewLabel: "Lektionen",
    overviewTitle: "Lektionen im Überblick",
    description:
      "Schritt für Schritt: von den Grundlagen bis zur persönlichen Anlagestrategie.",
    icon: GraduationCap,
  },
  lexikon: {
    label: "Lexikon",
    overviewLabel: "Lexikon-Begriffe",
    overviewTitle: "Lexikon im Überblick",
    description:
      "Begriffe kurz und verständlich erklärt – von Aktie bis Zinseszins.",
    icon: Library,
  },
  quiz: {
    label: "Quiz",
    overviewLabel: "Quizfragen",
    overviewTitle: "Quizfragen im Überblick",
    description: "Teste dein Wissen zu Börse, Aktien, ETFs, Fonds und Risiko.",
    icon: CircleHelp,
  },
};

const FILTER_ORDER: readonly SearchFilter[] = [
  "alle",
  "etf",
  "lektion",
  "lexikon",
  "quiz",
];

export interface SearchViewProps {
  /** Initialwert aus dem Server-Query-Parameter `?q=`. */
  initialQuery: string;
}

/**
 * Client-Suchansicht: hält Query und Filter im State, aktualisiert die
 * Ergebnisse live (ohne Navigation) und hält den `q`-Parameter per
 * history.replaceState synchron, damit Reload und Teilen funktionieren.
 */
export function SearchView({ initialQuery }: SearchViewProps) {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<SearchFilter>("alle");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_RESULTS);

  // Wird die Seite über einen Link mit neuem ?q= aufgerufen, den Zustand
  // übernehmen. Eigene Tipp-Eingaben ändern `initialQuery` nicht.
  useEffect(() => {
    setQuery(initialQuery);
    setFilter("alle");
    setVisibleCount(INITIAL_VISIBLE_RESULTS);
  }, [initialQuery]);

  const stats = useMemo(() => getSearchStats(), []);
  const suggestions = useMemo(() => getSearchSuggestions(), []);

  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;
  const queryTerms = useMemo(
    () => (hasQuery ? getQueryTerms(trimmedQuery) : []),
    [hasQuery, trimmedQuery],
  );
  // Anfragen, die nur aus Füllwörtern bestehen (z. B. „was ist“), werden noch
  // nicht als Suche gewertet: Statt einer leeren Trefferliste bleibt der
  // Startzustand sichtbar, bis ein inhaltstragender Begriff dazukommt.
  const hasSearchQuery = hasQuery && queryTerms.length > 0;

  const allResults = useMemo(
    () => (hasSearchQuery ? searchContent(trimmedQuery) : []),
    [hasSearchQuery, trimmedQuery],
  );

  // Zähler für die Filter-Chips: ohne Query die Gesamtzahlen, mit Query die
  // Treffer je Bereich. Da der Typfilter nur filtert (nicht neu bewertet),
  // genügt ein einziger Suchlauf für alle Zähler.
  const counts = useMemo<Record<SearchFilter, number>>(() => {
    if (!hasSearchQuery) {
      return {
        alle: stats.total,
        etf: stats.etf,
        lektion: stats.lektion,
        lexikon: stats.lexikon,
        quiz: stats.quiz,
      };
    }
    const next: Record<SearchFilter, number> = {
      alle: allResults.length,
      etf: 0,
      lektion: 0,
      lexikon: 0,
      quiz: 0,
    };
    for (const result of allResults) next[result.item.type] += 1;
    return next;
  }, [allResults, hasSearchQuery, stats]);

  const results = useMemo(
    () =>
      filter === "alle"
        ? allResults
        : allResults.filter((result) => result.item.type === filter),
    [allResults, filter],
  );

  const overviewItems = useMemo(
    () =>
      !hasSearchQuery && filter !== "alle" ? getSearchItems(filter) : [],
    [filter, hasSearchQuery],
  );

  const synonymHint = useMemo(
    () => (hasSearchQuery ? getSynonymHint(trimmedQuery) : null),
    [hasSearchQuery, trimmedQuery],
  );

  const highlightTerms = queryTerms;

  const visibleResults = results.slice(0, visibleCount);

  /** Hält `?q=` in der Adressleiste aktuell – ohne Navigation oder Reload. */
  function syncUrl(nextQuery: string) {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const trimmed = nextQuery.trim();
    if (trimmed) params.set("q", trimmed);
    else params.delete("q");
    const search = params.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", nextUrl);
  }

  function handleQueryChange(next: string) {
    setQuery(next);
    setVisibleCount(INITIAL_VISIBLE_RESULTS);
    syncUrl(next);
  }

  function handleSubmit(next: string) {
    setQuery(next);
    setVisibleCount(INITIAL_VISIBLE_RESULTS);
    syncUrl(next);
  }

  function handleFilterChange(next: SearchFilter) {
    setFilter(next);
    setVisibleCount(INITIAL_VISIBLE_RESULTS);
  }

  function applySuggestion(term: string) {
    setFilter("alle");
    setQuery(term);
    setVisibleCount(INITIAL_VISIBLE_RESULTS);
    syncUrl(term);
  }

  function resetSearch() {
    setFilter("alle");
    setQuery("");
    setVisibleCount(INITIAL_VISIBLE_RESULTS);
    syncUrl("");
  }

  const isStartState = !hasSearchQuery && filter === "alle";
  const isOverview = !hasSearchQuery && filter !== "alle";
  const activeFilterLabel = filter === "alle" ? null : FILTER_META[filter].overviewLabel;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Hero mit Suchfeld */}
      <section
        aria-labelledby="suche-titel"
        data-testid="search-hero"
        className="relative overflow-hidden rounded-xl border border-blue-100/80 bg-gradient-to-br from-blue-50 via-card to-sky-50/70 p-5 shadow-card dark:border-blue-500/15 dark:from-blue-950/40 dark:via-card dark:to-slate-900 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-500/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10"
        />

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            Alles durchsuchen
          </span>
          <h1
            id="suche-titel"
            data-testid="search-headline"
            className="mt-4 text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl"
          >
            Suche
          </h1>
          <p className="mt-3 max-w-2xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Finde schnell, was du suchst: ETFs, Lektionen, Lexikon-Begriffe und
            Quizfragen – an einem Ort, in einfacher Sprache.
          </p>

          <div className="mt-5 max-w-3xl">
            <SearchBar
              value={query}
              onChange={handleQueryChange}
              onSubmit={handleSubmit}
              size="lg"
              autoFocus={initialQuery.trim().length === 0}
              placeholder="ETF, Risiko, Sparplan …"
              ariaLabel="Alle Inhalte durchsuchen"
            />
          </div>

          <p className="mt-3 flex max-w-3xl items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <Lightbulb
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400"
              aria-hidden="true"
            />
            <span>
              Tipp: Kleine Tippfehler sind erlaubt – „ETV“ findet trotzdem
              ETFs. Auch Synonyme wie „Börsenfonds“ werden automatisch
              mitgesucht.
            </span>
          </p>
        </div>
      </section>

      {/* Filter-Chips */}
      <div
        role="group"
        aria-label="Nach Inhaltstyp filtern"
        data-testid="search-filters"
        className="mt-5 flex flex-wrap gap-2"
      >
        {FILTER_ORDER.map((value) => {
          const meta = FILTER_META[value];
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => handleFilterChange(value)}
              data-testid={`search-filter-${value}`}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-sm hover:bg-primary-700"
                  : "border-border bg-card text-foreground shadow-sm hover:border-blue-300 hover:bg-muted/60 dark:hover:border-blue-500/40",
              )}
            >
              {meta.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums",
                  active
                    ? "bg-white/20 text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {counts[value]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Live-Region für Screenreader */}
      {hasSearchQuery && (
        <p className="sr-only" role="status" aria-live="polite">
          {results.length === 0
            ? `Keine Treffer für ${trimmedQuery}${activeFilterLabel ? ` im Bereich ${activeFilterLabel}` : ""}.`
            : `${results.length} Treffer für ${trimmedQuery}${activeFilterLabel ? ` im Bereich ${activeFilterLabel}` : ""}.`}
        </p>
      )}

      {/* Startzustand ohne Query und ohne Filter */}
      {isStartState && (
        <section
          aria-labelledby="start-titel"
          data-testid="search-start"
          className="mt-8"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
            Stöbern
          </p>
          <h2
            id="start-titel"
            className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
          >
            Was möchtest du heute lernen?
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Gib oben einen Begriff ein – oder starte mit einem der beliebten
            Themen.
          </p>

          <div className="mt-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Beliebte Suchbegriffe
            </h3>
            <div
              className="mt-3 flex flex-wrap gap-2"
              data-testid="search-suggestions"
            >
              {suggestions.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => applySuggestion(term)}
                  data-testid="search-suggestion"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:border-blue-300 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:border-blue-500/40"
                >
                  <Search
                    className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Was du durchsuchen kannst
              </h3>
              <p className="text-xs tabular-nums text-muted-foreground">
                Insgesamt {stats.total} Inhalte
              </p>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              Die Suche berücksichtigt {stats.etf} ETFs, {stats.lektion}{" "}
              Lektionen, {stats.lexikon} Lexikon-Begriffe und {stats.quiz}{" "}
              Quizfragen. Wähle einen Bereich, um dich umzusehen.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SEARCH_TYPE_ORDER.map((type) => {
                const meta = FILTER_META[type];
                const Icon = meta.icon;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleFilterChange(type)}
                    data-testid={`search-type-card-${type}`}
                    className="group flex h-full min-h-11 w-full flex-col items-start rounded-xl border border-border/80 bg-card p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:border-blue-500/30 sm:p-5"
                  >
                    <span className="flex w-full items-start justify-between gap-3">
                      <span
                        className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:group-hover:bg-blue-500/20"
                        aria-hidden="true"
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-300"
                        aria-hidden="true"
                      />
                    </span>
                    <span className="mt-4 flex flex-wrap items-baseline gap-x-2">
                      <span className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
                        {counts[type]}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {meta.overviewLabel}
                      </span>
                    </span>
                    <span className="mt-1.5 block text-[13px] leading-relaxed text-muted-foreground">
                      {meta.description}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Typ-Übersicht ohne Query (Filter aktiv) */}
      {isOverview && (
        <section
          aria-labelledby="ueberblick-titel"
          data-testid="search-type-overview"
          className="mt-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                Überblick
              </p>
              <h2
                id="ueberblick-titel"
                className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
              >
                {FILTER_META[filter].overviewTitle}
              </h2>
            </div>
            <p className="text-sm tabular-nums text-muted-foreground">
              <span className="font-semibold text-foreground">
                {overviewItems.length}
              </span>{" "}
              {overviewItems.length === 1 ? "Eintrag" : "Einträge"}
            </p>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {FILTER_META[filter].description} Nutze das Suchfeld oben, um
            innerhalb des Bereichs zu suchen.
          </p>

          <ul
            className="mt-5 grid gap-3 lg:grid-cols-2"
            data-testid="search-overview-list"
          >
            {overviewItems.map((item) => (
              <li key={item.id} className="min-w-0">
                <SearchResultCard item={item} className="h-full" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Trefferliste */}
      {hasSearchQuery && results.length > 0 && (
        <section
          aria-labelledby="ergebnisse-titel"
          data-testid="search-results"
          className="mt-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                Ergebnisse
              </p>
              <h2
                id="ergebnisse-titel"
                data-testid="search-result-heading"
                className="mt-1.5 break-words text-2xl font-bold tracking-tight sm:text-[28px]"
              >
                {results.length} Treffer für „{trimmedQuery}“
                {filter !== "alle" ? ` (${FILTER_META[filter].overviewLabel})` : ""}
              </h2>
            </div>
            <p className="text-xs text-muted-foreground">
              Sortiert nach Relevanz
            </p>
          </div>

          {synonymHint && (
            <div
              data-testid="search-synonym-hint"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-blue-200/70 bg-blue-50/70 px-3.5 py-3 text-[13px] leading-relaxed text-foreground dark:border-blue-500/20 dark:bg-blue-500/10"
            >
              <Lightbulb
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-300"
                aria-hidden="true"
              />
              <p className="min-w-0 break-words">
                Synonym erkannt:{" "}
                <span className="font-semibold">„{synonymHint.original}“</span>{" "}
                wird als{" "}
                <span className="font-semibold">„{synonymHint.kanonisch}“</span>{" "}
                gesucht.
              </p>
            </div>
          )}

          <ul
            className="mt-5 grid gap-3 lg:grid-cols-2"
            data-testid="search-result-list"
          >
            {visibleResults.map((result) => (
              <li key={result.item.id} className="min-w-0">
                <SearchResultCard
                  item={result.item}
                  terms={highlightTerms}
                  className="h-full"
                />
              </li>
            ))}
          </ul>

          {results.length > visibleResults.length && (
            <div className="mt-5 flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((current) => current + LOAD_MORE_STEP)
                }
                data-testid="search-show-more"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Mehr anzeigen ({results.length - visibleResults.length} weitere)
              </button>
              <p className="text-xs tabular-nums text-muted-foreground">
                {visibleResults.length} von {results.length} Treffern werden
                angezeigt.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Empty State */}
      {hasSearchQuery && results.length === 0 && (
        <div className="mt-8">
          <SearchEmptyState
            query={trimmedQuery}
            filterLabel={activeFilterLabel}
            otherMatchCount={filter === "alle" ? 0 : allResults.length}
            onReset={resetSearch}
            onShowAll={
              filter === "alle" ? undefined : () => handleFilterChange("alle")
            }
          />
        </div>
      )}
    </div>
  );
}
