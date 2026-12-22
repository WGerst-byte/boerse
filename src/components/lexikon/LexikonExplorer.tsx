"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Info,
  Library,
  RotateCcw,
  Search,
  SearchX,
  X,
} from "lucide-react";

import { GlossaryCard } from "@/components/lexikon/GlossaryCard";
import {
  ALLE_KATEGORIEN,
  filterGlossaryEntries,
  getGlossaryResultLabel,
} from "@/components/lexikon/lexikon-logic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { GlossaryEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface LexikonExplorerProps {
  entries: readonly GlossaryEntry[];
  categories: readonly string[];
}

const SUCHFELD_ID = "lexikon-suche";
const FOKUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Durchsuchbare und nach Kategorie filterbare Lexikon-Liste.
 * Die Suche läuft vollständig lokal im Browser – ohne Anfrage an einen Server.
 */
export function LexikonExplorer({
  entries,
  categories,
}: LexikonExplorerProps) {
  const [suche, setSuche] = useState("");
  const [kategorie, setKategorie] = useState<string>(ALLE_KATEGORIEN);

  const kategorieOptionen = useMemo(
    () => [ALLE_KATEGORIEN, ...categories],
    [categories],
  );

  const gefiltert = useMemo(
    () => filterGlossaryEntries(entries, suche, kategorie),
    [entries, suche, kategorie],
  );

  const filterAktiv =
    suche.trim().length > 0 || kategorie !== ALLE_KATEGORIEN;
  const ergebnisText = getGlossaryResultLabel({
    anzahl: gefiltert.length,
    gesamt: entries.length,
    suche,
    kategorie,
  });
  const suchbegriff = suche.trim();

  function filterZuruecksetzen() {
    setSuche("");
    setKategorie(ALLE_KATEGORIEN);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
          <Library className="h-3.5 w-3.5" aria-hidden="true" />
          Wissen von A bis Z
        </span>
        <h1 className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl">
          Finanzlexikon
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">
          {entries.length} Begriffe rund um Börse, Aktien, ETFs, Fonds und Risiko
          – in einfacher Sprache erklärt, mit einem Alltagsbeispiel und einem
          Hinweis auf typische Missverständnisse.
        </p>
      </header>

      {/* Suche und Kategoriefilter */}
      <section
        aria-label="Begriffe durchsuchen und filtern"
        className="mt-6 rounded-xl border border-border/80 bg-card p-4 shadow-card sm:p-5"
      >
        <div className="max-w-2xl">
          <Label
            htmlFor={SUCHFELD_ID}
            className="text-xs font-semibold text-foreground"
          >
            Begriff suchen
          </Label>
          <div className="relative mt-2">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={SUCHFELD_ID}
              type="search"
              value={suche}
              onChange={(event) => setSuche(event.target.value)}
              placeholder="Zum Beispiel: ETF, Zinseszins oder Risiko"
              autoComplete="off"
              spellCheck={false}
              className="pl-9 pr-12 [&::-webkit-search-cancel-button]:hidden"
            />
            {suche.length > 0 ? (
              <button
                type="button"
                onClick={() => setSuche("")}
                aria-label="Suche löschen"
                className={cn(
                  "absolute right-0.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  FOKUS,
                )}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            Gesucht wird in Begriff, Kurzerklärung, Langtext und Beispiel.
          </p>
        </div>

        <div
          role="group"
          aria-label="Nach Kategorie filtern"
          className="mt-4 flex flex-wrap gap-2"
        >
          {kategorieOptionen.map((option) => {
            const istAktiv = kategorie === option;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={istAktiv}
                onClick={() => setKategorie(option)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors",
                  istAktiv
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-foreground hover:border-blue-300 hover:bg-accent/60 dark:hover:border-blue-500/40",
                  FOKUS,
                )}
              >
                {istAktiv ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : null}
                {option}
              </button>
            );
          })}
        </div>
      </section>

      {/* Anzahl und Zurücksetzen */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p
          className="text-sm font-medium text-foreground"
          aria-live="polite"
          data-testid="lexikon-count"
        >
          {ergebnisText}
        </p>
        {filterAktiv ? (
          <button
            type="button"
            onClick={filterZuruecksetzen}
            className={cn(
              "inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200",
              FOKUS,
            )}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Suche und Filter zurücksetzen
          </button>
        ) : null}
      </div>

      {gefiltert.length > 0 ? (
        <ul
          className="mt-4 grid gap-4 sm:grid-cols-2"
          data-testid="lexikon-list"
        >
          {gefiltert.map((entry) => (
            <li key={entry.slug} className="h-full">
              <GlossaryCard entry={entry} />
            </li>
          ))}
        </ul>
      ) : (
        <div
          className="mt-4 rounded-xl border border-dashed border-border bg-card/60 px-5 py-12 text-center"
          data-testid="lexikon-empty"
        >
          <span
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground"
            aria-hidden="true"
          >
            <SearchX className="h-5 w-5" />
          </span>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
            Keine Begriffe gefunden
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            {suchbegriff.length > 0
              ? `Für „${suchbegriff}“ gibt es mit den gewählten Filtern keinen passenden Begriff. Prüfe die Schreibweise oder setze Suche und Filter zurück.`
              : "In dieser Kategorie gibt es keinen passenden Begriff. Setze den Filter zurück, um alle Begriffe zu sehen."}
          </p>
          <Button type="button" onClick={filterZuruecksetzen} className="mt-5">
            <RotateCcw aria-hidden="true" />
            Suche und Filter zurücksetzen
          </Button>
        </div>
      )}

      <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Die Einträge erklären Fachbegriffe allgemein und sind keine
        Anlageberatung. Alle Angaben dienen der Finanzbildung.
      </p>
    </div>
  );
}
