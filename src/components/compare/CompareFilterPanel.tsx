"use client";

import { ChevronDown, Leaf, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  ANLAGEKLASSE_FILTERWERTE,
  ANLAGEKLASSE_LABELS,
  AUSSCHUETTUNG_FILTERWERTE,
  AUSSCHUETTUNG_FILTER_LABELS,
  REGION_GRUPPEN,
  REGION_GRUPPEN_LABELS,
  SORTIERUNGEN,
  SORTIERUNG_LABELS,
  TER_FILTER_OPTIONS,
  countActiveFilters,
  type EtfFilterState,
  type RegionFilter,
} from "@/lib/etfs";
import { cn } from "@/lib/utils";

interface CompareFilterPanelProps {
  filters: EtfFilterState;
  onChange: (patch: Partial<EtfFilterState>) => void;
  onReset: () => void;
}

interface FilterSelectProps {
  id: string;
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}

function FilterSelect({
  id,
  label,
  value,
  options,
  onChange,
  className,
}: FilterSelectProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <label
        htmlFor={id}
        className="flex min-h-[2rem] items-end text-xs font-semibold leading-4 text-muted-foreground"
      >
        {label}
      </label>
      <div className="relative mt-1.5">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded-lg border border-input bg-background pl-3 pr-8 text-sm text-foreground shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/**
 * Filter- und Sortierleiste für die ETF-Auswahl.
 * Auf 375 px: Suche und Anlageklasse volle Breite, Region volle Breite,
 * Ausschüttung und TER nebeneinander, Sortierung volle Breite.
 */
export function CompareFilterPanel({
  filters,
  onChange,
  onReset,
}: CompareFilterPanelProps) {
  const aktiveFilter = countActiveFilters(filters);

  const regionOptionen: readonly { value: RegionFilter; label: string }[] = [
    { value: "alle", label: "Alle Regionen" },
    ...REGION_GRUPPEN.map((gruppe) => ({
      value: gruppe,
      label: REGION_GRUPPEN_LABELS[gruppe],
    })),
  ];

  const terOptionen = TER_FILTER_OPTIONS.map((option) => ({
    value: option.wert === null ? "alle" : String(option.wert),
    label: option.label,
  }));

  const sortierOptionen = SORTIERUNGEN.map((sortierung) => ({
    value: sortierung,
    label: SORTIERUNG_LABELS[sortierung],
  }));

  return (
    <Card
      className="mt-6 p-4 shadow-sm sm:p-5"
      data-testid="compare-filters"
      aria-label="ETFs filtern und sortieren"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <SlidersHorizontal
            className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
          Filtern &amp; sortieren
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onReset}
          disabled={aktiveFilter === 0}
          className="shrink-0 text-muted-foreground hover:text-foreground"
        >
          <RotateCcw aria-hidden="true" />
          Filter zurücksetzen
        </Button>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-3 lg:grid-cols-4">
        <div className="col-span-2 lg:col-span-4">
          <label htmlFor="etf-suche" className="sr-only">
            ETFs durchsuchen
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="etf-suche"
              type="text"
              inputMode="search"
              value={filters.query}
              onChange={(event) => onChange({ query: event.target.value })}
              placeholder="Name, Anbieter, ISIN, WKN, Region"
              autoComplete="off"
              spellCheck={false}
              className="pl-9 pr-11"
            />
            {filters.query.length > 0 && (
              <button
                type="button"
                onClick={() => onChange({ query: "" })}
                aria-label="Suche leeren"
                title="Suche leeren"
                className="absolute right-0 top-0 inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <fieldset className="col-span-2 lg:col-span-4">
          <legend className="text-xs font-semibold text-muted-foreground">
            Anlageklasse
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {ANLAGEKLASSE_FILTERWERTE.map((wert) => {
              const aktiv = filters.anlageklasse === wert;
              return (
                <button
                  key={wert}
                  type="button"
                  aria-pressed={aktiv}
                  onClick={() => onChange({ anlageklasse: wert })}
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center rounded-lg border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                    aktiv
                      ? "border-primary bg-primary text-primary-foreground shadow-sm hover:bg-primary-700"
                      : "border-border bg-card text-foreground hover:bg-muted",
                  )}
                >
                  {ANLAGEKLASSE_LABELS[wert]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <FilterSelect
          id="filter-region"
          label="Region"
          value={filters.region}
          options={regionOptionen}
          onChange={(value) => onChange({ region: value as RegionFilter })}
          className="col-span-2 lg:col-span-1"
        />

        <FilterSelect
          id="filter-ausschuettung"
          label="Ausschüttung"
          value={filters.ausschuettung}
          options={AUSSCHUETTUNG_FILTERWERTE.map((wert) => ({
            value: wert,
            label: AUSSCHUETTUNG_FILTER_LABELS[wert],
          }))}
          onChange={(value) =>
            onChange({
              ausschuettung: value as EtfFilterState["ausschuettung"],
            })
          }
        />

        <FilterSelect
          id="filter-max-ter"
          label="Max. Kosten pro Jahr (TER)"
          value={filters.maxTer === null ? "alle" : String(filters.maxTer)}
          options={terOptionen}
          onChange={(value) =>
            onChange({ maxTer: value === "alle" ? null : Number(value) })
          }
        />

        <FilterSelect
          id="filter-sortierung"
          label="Sortierung"
          value={filters.sortierung}
          options={sortierOptionen}
          onChange={(value) =>
            onChange({ sortierung: value as EtfFilterState["sortierung"] })
          }
          className="col-span-2 lg:col-span-1"
        />

        <div className="col-span-2 flex min-h-11 items-center gap-0.5 lg:col-span-4">
          <Checkbox
            id="nur-nachhaltige-etfs"
            checked={filters.nurNachhaltig}
            onCheckedChange={(checked) =>
              onChange({ nurNachhaltig: checked === true })
            }
            aria-label="Nur nachhaltige ETFs anzeigen"
          />
          <label
            htmlFor="nur-nachhaltige-etfs"
            className="inline-flex min-h-11 cursor-pointer select-none items-center gap-1.5 pl-0.5 text-sm font-medium text-foreground"
          >
            <Leaf
              className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            Nur nachhaltige ETFs
          </label>
          <span className="hidden pl-2 text-xs text-muted-foreground md:inline">
            – berücksichtigen Nachhaltigkeitskriterien
          </span>
        </div>
      </div>
    </Card>
  );
}
