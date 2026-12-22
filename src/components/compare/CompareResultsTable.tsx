"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Leaf } from "lucide-react";

import { WatchlistButton } from "@/components/WatchlistButton";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { MAX_COMPARE } from "@/lib/etfs";
import type { Etf } from "@/lib/types";
import { cn, formatProzent } from "@/lib/utils";

interface CompareResultsTableProps {
  etfs: Etf[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Desktop-Tabelle der ETF-Auswahl. Zeilen sind bewusst NICHT als Ganzes
 * klickbar: Vergleichs-Checkbox, Namenslink, Watchlist und Details sind
 * getrennte Bedienelemente. Feste Spaltenbreiten halten die Fondsnamen
 * lesbar; der Container scrollt horizontal, statt die Seite zu sprengen.
 */
export function CompareResultsTable({
  etfs,
  selectedIds,
  onToggle,
}: CompareResultsTableProps) {
  const maxErreicht = selectedIds.length >= MAX_COMPARE;

  return (
    <div
      className="hidden overflow-hidden rounded-xl border border-border/80 bg-card shadow-card md:block"
      data-testid="etf-table"
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[958px] table-fixed border-collapse text-left text-sm">
          <caption className="sr-only">
            Gefilterte ETFs mit Kosten, historischer Rendite, Risiko,
            Nachhaltigkeit, Vergleichsauswahl, Watchlist und Details
          </caption>
          <colgroup>
            <col className="w-[126px]" />
            <col className="w-[224px]" />
            <col className="w-[120px]" />
            <col className="w-[88px]" />
            <col className="w-[102px]" />
            <col className="w-[78px]" />
            <col className="w-[80px]" />
            <col className="w-[52px]" />
            <col className="w-[88px]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border bg-muted/50 align-bottom text-[11px] font-semibold text-muted-foreground">
              <th scope="col" className="px-2 py-3">
                Vergleich
              </th>
              <th scope="col" className="px-2.5 py-3">
                ETF &amp; Anbieter
              </th>
              <th scope="col" className="px-2.5 py-3">
                Region
              </th>
              <th scope="col" className="px-2.5 py-3 text-right">
                Kosten pro Jahr
                <span className="block pt-0.5 text-[10px] font-normal leading-tight">
                  (TER)
                </span>
              </th>
              <th scope="col" className="px-2.5 py-3 text-right">
                Rendite 5J
                <span className="block pt-0.5 text-[10px] font-normal leading-tight">
                  Ø pro Jahr, historisch
                </span>
              </th>
              <th scope="col" className="px-2.5 py-3 text-right">
                Risiko
                <span className="block pt-0.5 text-[10px] font-normal leading-tight">
                  Skala 1–5
                </span>
              </th>
              <th scope="col" className="px-2.5 py-3 text-center">
                Nachhaltig
              </th>
              <th scope="col" className="px-1 py-3 text-center">
                Merken
              </th>
              <th scope="col" className="px-2 py-3 text-right">
                Details
              </th>
            </tr>
          </thead>
          <tbody>
            {etfs.map((etf) => {
              const selected = selectedIds.includes(etf.id);
              const disabled = maxErreicht && !selected;
              const istAnleihe = etf.sektor === "Anleihen";
              const checkboxId = `compare-row-${etf.id}`;

              return (
                <tr
                  key={etf.id}
                  data-testid="etf-table-row"
                  data-etf-id={etf.id}
                  data-selected={selected ? "true" : "false"}
                  className={cn(
                    "border-b border-border/60 transition-colors last:border-b-0",
                    selected
                      ? "bg-blue-50/50 dark:bg-blue-500/[0.06]"
                      : "hover:bg-muted/30",
                  )}
                >
                  <td className="px-1.5 py-2 align-middle">
                    <div
                      className="flex min-h-11 items-center"
                      title={
                        disabled
                          ? "Maximal 4 ETFs vergleichen – entferne zuerst einen."
                          : undefined
                      }
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={selected}
                        disabled={disabled}
                        onCheckedChange={() => onToggle(etf.id)}
                        aria-label={`${etf.name} zum Vergleich auswählen`}
                      />
                      <label
                        htmlFor={checkboxId}
                        className={cn(
                          "cursor-pointer select-none whitespace-nowrap pl-0.5 text-[11px] font-semibold transition-colors",
                          disabled
                            ? "cursor-not-allowed text-muted-foreground/60"
                            : selected
                              ? "text-blue-700 dark:text-blue-300"
                              : "text-foreground",
                        )}
                      >
                        {selected ? "Ausgewählt" : "Vergleichen"}
                      </label>
                    </div>
                  </td>
                  <td className="px-2.5 py-3 align-middle">
                    <Link
                      href={`/vergleichen/${etf.id}`}
                      className={cn(
                        "group/link inline-flex min-h-11 items-start gap-1 rounded-lg font-semibold leading-snug text-foreground transition-colors hover:text-blue-700 dark:hover:text-blue-300",
                        FOCUS_RING,
                      )}
                    >
                      <span className="min-w-0 break-words">{etf.name}</span>
                      <ArrowUpRight
                        className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                    <p className="mt-0.5 break-words text-xs leading-relaxed text-muted-foreground">
                      {etf.anbieter} · {etf.isin}
                    </p>
                  </td>
                  <td className="break-words px-2.5 py-3 align-middle text-xs leading-snug text-muted-foreground">
                    {etf.region}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-right align-middle font-semibold tabular-nums text-foreground">
                    {formatProzent(etf.ter, 2)}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-right align-middle font-semibold tabular-nums text-foreground">
                    {etf.rendite_5j_pa > 0 ? "+" : ""}
                    {formatProzent(etf.rendite_5j_pa, 1)}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-right align-middle font-semibold tabular-nums text-foreground">
                    {etf.risiko} / 5
                  </td>
                  <td className="px-2.5 py-3 text-center align-middle">
                    {etf.nachhaltig ? (
                      <Badge variant="success">
                        <Leaf aria-hidden="true" />
                        Ja
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">Nein</span>
                    )}
                  </td>
                  <td className="px-1 py-2 text-center align-middle">
                    <div className="flex justify-center">
                      <WatchlistButton etfId={etf.id} etfName={etf.name} />
                    </div>
                  </td>
                  <td className="px-2 py-3 text-right align-middle">
                    <Link
                      href={`/vergleichen/${etf.id}`}
                      className={cn(
                        "inline-flex min-h-11 items-center justify-end gap-1 whitespace-nowrap rounded-lg text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200",
                        FOCUS_RING,
                      )}
                    >
                      Details
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
