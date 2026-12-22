"use client";

import { ArrowRight, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MAX_COMPARE, MIN_COMPARE, getShortEtfName } from "@/lib/etfs";
import type { Etf } from "@/lib/types";

interface CompareSelectionBarProps {
  selectedEtfs: Etf[];
  onRemove: (id: string) => void;
  onCompare: () => void;
}

/**
 * Hinweis zur Auswahl. Wird sowohl in der Leiste als auch als Hilfetext
 * verwendet; bei vier ausgewählten ETFs erklärt er, warum die fünfte
 * Checkbox gesperrt ist.
 */
export function getSelectionHint(count: number): string {
  if (count < MIN_COMPARE) return "Wähle 2 bis 4 ETFs aus";
  if (count >= MAX_COMPARE) {
    return "Maximal 4 ETFs – entferne einen, um einen anderen zu wählen.";
  }
  const frei = MAX_COMPARE - count;
  return `Noch ${frei} ${frei === 1 ? "ETF" : "ETFs"} möglich – bis zu 4.`;
}

/**
 * Fixe Auswahlleiste: auf dem Smartphone oberhalb der Bottom-Nav, auf dem
 * Desktop am unteren Rand. Die Seite reserviert unten ausreichend Platz,
 * damit die Leiste keine Karten dauerhaft verdeckt.
 */
export function CompareSelectionBar({
  selectedEtfs,
  onRemove,
  onCompare,
}: CompareSelectionBarProps) {
  const count = selectedEtfs.length;
  const hint = getSelectionHint(count);
  const canCompare = count >= MIN_COMPARE && count <= MAX_COMPARE;

  return (
    <div
      data-testid="compare-selection-bar"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom)+0.5rem)] z-30 px-3 sm:px-6 md:bottom-5 md:left-64 md:px-8"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-6xl rounded-xl border border-border/80 bg-card/95 p-3 shadow-lift backdrop-blur-md">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 md:justify-start">
              <p className="shrink-0 text-xs font-semibold text-foreground">
                Auswahl{" "}
                <span
                  className="ml-0.5 tabular-nums text-blue-700 dark:text-blue-300"
                  data-testid="compare-selection-count"
                >
                  {count} / {MAX_COMPARE}
                </span>
              </p>
              <p
                className="text-right text-[11px] leading-snug text-muted-foreground md:hidden"
                aria-live="polite"
                data-testid="compare-selection-hint-mobile"
              >
                {hint}
              </p>
            </div>

            {count > 0 && (
              <ul
                className="no-scrollbar mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5"
                aria-label="Ausgewählte ETFs"
              >
                {selectedEtfs.map((etf) => {
                  const kurz = getShortEtfName(etf.name);
                  return (
                    <li key={etf.id} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => onRemove(etf.id)}
                        aria-label={`${etf.name} aus der Auswahl entfernen`}
                        title={`${etf.name} entfernen`}
                        data-testid={`compare-chip-${etf.id}`}
                        className="inline-flex min-h-11 max-w-[220px] items-center gap-1 rounded-full border border-blue-200 bg-blue-50 py-1 pl-3 pr-1.5 text-xs font-medium text-blue-800 transition-colors hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200 dark:hover:bg-blue-500/20"
                      >
                        <span className="truncate">{kurz}</span>
                        <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <p
              className="hidden text-[11px] leading-snug text-muted-foreground md:block"
              aria-live="polite"
              data-testid="compare-selection-hint"
            >
              {hint}
            </p>
          </div>

          <Button
            type="button"
            onClick={onCompare}
            disabled={!canCompare}
            className="w-full shrink-0 md:w-auto"
            data-testid="compare-cta"
          >
            Jetzt vergleichen
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
