"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Leaf, Sparkles } from "lucide-react";

import { WatchlistButton } from "@/components/WatchlistButton";
import { Badge } from "@/components/ui/badge";
import type { Recommendation } from "@/lib/types";
import { cn, formatProzent } from "@/lib/utils";

interface RecommendationCardProps {
  recommendation: Recommendation;
  rank: number;
}

/**
 * Empfehlungskarte fürs Dashboard: Rang, ein Satz Begründung, Kennzahlen,
 * Detail-Link und Watchlist-Button. Die Karte ist keine Kaufaufforderung.
 */
export function RecommendationCard({
  recommendation,
  rank,
}: RecommendationCardProps) {
  const { etf, grund } = recommendation;
  const featured = rank === 1;
  const istAnleihe = etf.sektor === "Anleihen";

  return (
    <article
      data-testid="recommendation-card"
      data-etf-id={etf.id}
      data-rank={rank}
      className={cn(
        "flex h-full flex-col rounded-xl border bg-card p-5 shadow-card transition-shadow hover:shadow-lift sm:p-6",
        featured
          ? "border-blue-200/80 bg-gradient-to-br from-blue-50/80 via-card to-card dark:border-blue-500/25 dark:from-blue-950/30 dark:via-card dark:to-card lg:col-span-2"
          : "border-border/80",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex min-h-6 items-center rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]",
              featured
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
            )}
          >
            {featured ? "Stärkste Übereinstimmung" : `Platz ${rank}`}
          </span>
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

      <h3
        className={cn(
          "mt-3 font-semibold leading-snug tracking-tight text-foreground",
          featured ? "text-xl sm:text-2xl" : "text-lg",
        )}
      >
        <Link
          href={`/vergleichen/${etf.id}`}
          className="group/link inline-flex min-h-11 items-start gap-1.5 rounded-lg transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:text-blue-300"
        >
          <span>{etf.name}</span>
          <ArrowUpRight
            className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </h3>

      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
        {etf.anbieter} · {etf.region} · {etf.sektor} · Fondsvolumen in{" "}
        {etf.waehrung}
      </p>

      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-blue-100/80 bg-blue-50/70 p-3.5 dark:border-blue-500/20 dark:bg-blue-500/[0.08]">
        <Sparkles
          className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
          aria-hidden="true"
        />
        <p
          className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-200"
          data-testid="recommendation-reason"
        >
          <span className="font-semibold text-foreground">Warum er passt: </span>
          {grund}
        </p>
      </div>

      <dl className="mt-4 grid grid-cols-3 overflow-hidden rounded-lg border border-border/60 bg-background/60">
        <div className="min-w-0 px-3 py-3">
          <dt className="text-[10px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            Kosten / Jahr
          </dt>
          <dd className="mt-1 text-[15px] font-semibold tabular-nums text-foreground">
            {formatProzent(etf.ter, 2)}
          </dd>
        </div>
        <div className="min-w-0 border-l border-border/60 px-3 py-3">
          <dt className="text-[10px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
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
        <div className="min-w-0 border-l border-border/60 px-3 py-3">
          <dt className="text-[10px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
            Risiko
          </dt>
          <dd className="mt-1 text-[15px] font-semibold tabular-nums text-foreground">
            {etf.risiko} / 5
          </dd>
          <dd className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
            Skala 1–5
          </dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        <p className="text-[11px] text-muted-foreground">
          Beispieldaten · keine Kaufempfehlung
        </p>
        <Link
          href={`/vergleichen/${etf.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-blue-300 dark:hover:text-blue-200"
        >
          Details ansehen
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

