"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Leaf } from "lucide-react";

import { WatchlistButton } from "@/components/WatchlistButton";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { Etf } from "@/lib/types";
import { cn, formatProzent } from "@/lib/utils";

export interface EtfCardProps {
  etf: Etf;
  /** Zeigt eine Vergleichs-Checkbox mit 44 × 44 px Hit-Area. */
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (id: string) => void;
  /** Sperrt die Checkbox, z. B. wenn bereits vier ETFs ausgewählt sind. */
  disabled?: boolean;
  className?: string;
}

/**
 * Wiederverwendbare ETF-Karte für die mobile Vergleichsliste und die Watchlist.
 * Die Karte selbst ist nicht klickbar: Name, Details, Watchlist und die
 * optionale Vergleichs-Checkbox sind getrennte, mindestens 44 px hohe Ziele.
 */
export function EtfCard({
  etf,
  selectable = false,
  selected = false,
  onSelect,
  disabled = false,
  className,
}: EtfCardProps) {
  const istAnleihe = etf.sektor === "Anleihen";
  const checkboxId = `etf-card-compare-${etf.id}`;
  const auswahlAktiv = selectable && Boolean(onSelect);
  const zusatzSektor =
    etf.sektor !== "Breit gestreut" && etf.sektor !== "Anleihen"
      ? ` · ${etf.sektor}`
      : "";

  return (
    <article
      data-testid="etf-card"
      data-etf-id={etf.id}
      data-selected={selectable ? (selected ? "true" : "false") : undefined}
      aria-label={`${etf.name} – ${istAnleihe ? "Anleihen-ETF" : "Aktien-ETF"}`}
      className={cn(
        "flex h-full flex-col rounded-xl border bg-card p-4 shadow-card transition-[border-color,box-shadow,background-color] sm:p-5",
        selected && selectable
          ? "border-blue-500 bg-blue-50/40 ring-1 ring-blue-500/25 dark:border-blue-400 dark:bg-blue-500/[0.07] dark:ring-blue-400/25"
          : "border-border/80 hover:border-blue-200 hover:shadow-lift dark:hover:border-blue-500/30",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5 pt-1">
          <Badge variant={istAnleihe ? "secondary" : "default"}>
            {istAnleihe ? "Anleihen-ETF" : "Aktien-ETF"}
          </Badge>
          {etf.nachhaltig && (
            <Badge variant="success">
              <Leaf aria-hidden="true" />
              Nachhaltig
            </Badge>
          )}
        </div>
        <WatchlistButton etfId={etf.id} etfName={etf.name} />
      </div>

      <h3 className="mt-2 text-base font-semibold leading-snug tracking-tight text-foreground sm:text-lg">
        <Link
          href={`/vergleichen/${etf.id}`}
          className="group/link inline-flex min-h-11 items-start gap-1.5 rounded-lg transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:text-blue-300"
        >
          <span className="min-w-0 break-words">{etf.name}</span>
          <ArrowUpRight
            className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </h3>

      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
        {etf.anbieter} · {etf.region}
        {zusatzSektor}
      </p>
      <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
        ISIN {etf.isin}
      </p>

      <dl className="mt-3 grid grid-cols-3 overflow-hidden rounded-lg border border-border/60 bg-background/60">
        <div className="min-w-0 px-2.5 py-2.5 sm:px-3">
          <dt className="min-h-[26px] text-[10px] font-medium leading-tight text-muted-foreground">
            Kosten pro Jahr (TER)
          </dt>
          <dd className="mt-1 text-[15px] font-semibold tabular-nums text-foreground">
            {formatProzent(etf.ter, 2)}
          </dd>
        </div>
        <div className="min-w-0 border-l border-border/60 px-2.5 py-2.5 sm:px-3">
          <dt className="min-h-[26px] text-[10px] font-medium leading-tight text-muted-foreground">
            Rendite 5 Jahre
          </dt>
          <dd className="mt-1 text-[15px] font-semibold tabular-nums text-foreground">
            {etf.rendite_5j_pa > 0 ? "+" : ""}
            {formatProzent(etf.rendite_5j_pa, 1)}
          </dd>
          <dd className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
            Ø pro Jahr, historisch
          </dd>
        </div>
        <div className="min-w-0 border-l border-border/60 px-2.5 py-2.5 sm:px-3">
          <dt className="min-h-[26px] text-[10px] font-medium leading-tight text-muted-foreground">
            Risiko (1–5)
          </dt>
          <dd className="mt-1 text-[15px] font-semibold tabular-nums text-foreground">
            {etf.risiko} / 5
          </dd>
          <dd className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
            1 = niedrig, 5 = hoch
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 pt-2.5">
        {auswahlAktiv ? (
          <div className="flex min-h-11 min-w-0 items-center">
            <Checkbox
              id={checkboxId}
              checked={selected}
              onCheckedChange={() => onSelect?.(etf.id)}
              disabled={disabled}
              aria-label={`${etf.name} zum Vergleich auswählen`}
            />
            <label
              htmlFor={checkboxId}
              className={cn(
                "cursor-pointer select-none pl-0.5 pr-1 text-xs font-semibold transition-colors",
                disabled
                  ? "cursor-not-allowed text-muted-foreground/70"
                  : selected
                    ? "text-blue-700 dark:text-blue-300"
                    : "text-foreground",
              )}
            >
              {selected ? "Ausgewählt" : "Vergleichen"}
            </label>
          </div>
        ) : (
          <span className="text-[10px] leading-tight text-muted-foreground">
            Beispieldaten · keine Empfehlung
          </span>
        )}

        <Link
          href={`/vergleichen/${etf.id}`}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-1.5 text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-blue-300 dark:hover:text-blue-200"
        >
          Details
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
