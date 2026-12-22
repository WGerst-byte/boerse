"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Bookmark,
  BookOpen,
  Info,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { EtfCard } from "@/components/cards/EtfCard";
import { useStoreHydrated } from "@/components/StoreHydrator";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getEtfById } from "@/lib/content";
import { MAX_COMPARE, MIN_COMPARE, buildCompareHref } from "@/lib/etfs";
import { useWatchlistStore } from "@/lib/store";
import type { Etf } from "@/lib/types";

function WatchlistSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      data-testid="watchlist-loading"
      aria-busy="true"
      aria-label="Watchlist wird geladen"
    >
      <Skeleton className="h-56 w-full rounded-xl sm:h-52" />
      <div className="mt-8 flex items-end justify-between gap-4">
        <div className="w-full max-w-md">
          <Skeleton className="h-7 w-52" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-3/4" />
        </div>
        <Skeleton className="hidden h-11 w-40 shrink-0 rounded-lg sm:block" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-80 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function WatchlistHero({ count }: { count: number }) {
  return (
    <section
      aria-labelledby="watchlist-titel"
      data-testid="watchlist-hero"
      className="relative overflow-hidden rounded-xl border border-blue-100/80 bg-gradient-to-br from-blue-50 via-card to-sky-50/70 p-5 shadow-card dark:border-blue-500/15 dark:from-blue-950/40 dark:via-card dark:to-slate-900 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10"
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            Dein Bereich
          </span>
          <h1
            id="watchlist-titel"
            data-testid="watchlist-headline"
            className="mt-3 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl"
          >
            Watchlist
          </h1>
          <p className="mt-3 max-w-2xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Deine gemerkten ETFs an einem Ort –{" "}
            <span className="font-medium text-foreground">
              lokal auf diesem Gerät gespeichert
            </span>
            , ohne Konto und ohne Sync. Merke dir Favoriten und vergleiche bis
            zu vier ETFs direkt nebeneinander.
          </p>
          <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            Beispieldaten, keine Anlageberatung. Deine Watchlist verlässt diesen
            Browser nicht.
          </p>
        </div>

        <div
          className="flex shrink-0 items-center gap-3 self-start rounded-xl border border-blue-200/70 bg-card/85 px-4 py-3 shadow-sm backdrop-blur-sm"
          data-testid="watchlist-count-tile"
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
            aria-hidden="true"
          >
            <Bookmark className="h-5 w-5" />
          </span>
          <div aria-live="polite">
            <p
              className="text-2xl font-bold leading-none tabular-nums text-foreground"
              data-testid="watchlist-count"
            >
              {count}
            </p>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {count === 1 ? "ETF gemerkt" : "ETFs gemerkt"}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function EmptyWatchlist() {
  return (
    <section aria-labelledby="watchlist-leer-titel" className="mt-8">
      <div
        className="relative overflow-hidden rounded-xl border border-dashed border-blue-200/80 bg-card px-5 py-10 text-center shadow-sm dark:border-blue-500/25 sm:px-8 sm:py-14"
        data-testid="watchlist-empty"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-100/50 blur-3xl dark:bg-blue-500/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-sky-100/50 blur-3xl dark:bg-sky-500/10"
        />

        <div className="relative mx-auto flex max-w-lg flex-col items-center">
          <span
            className="flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 text-blue-700 shadow-sm dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300"
            aria-hidden="true"
          >
            <Bookmark className="h-7 w-7" />
          </span>
          <h2
            id="watchlist-leer-titel"
            className="mt-5 text-balance text-xl font-bold tracking-tight text-foreground sm:text-2xl"
          >
            Noch ist deine Watchlist leer
          </h2>
          <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
            Merke dir ETFs mit dem Lesezeichen-Symbol – im ETF-Vergleich oder
            auf einer Detailseite. Deine Auswahl bleibt lokal auf diesem Gerät
            gespeichert und ist nach dem Neuladen wieder da.
          </p>
          <div className="mt-6 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Button asChild data-testid="watchlist-empty-cta">
              <Link href="/vergleichen">
                <BarChart3 aria-hidden="true" />
                ETFs entdecken
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/lernen">
                <BookOpen aria-hidden="true" />
                Mehr über ETFs lernen
              </Link>
            </Button>
          </div>
          <p className="mt-5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Ohne Konto, ohne Tracking – nur in deinem Browser.
          </p>
        </div>
      </div>
    </section>
  );
}

/**
 * Client-Ansicht der Watchlist.
 *
 * Die gemerkten IDs kommen ausschließlich aus dem persistierten
 * `useWatchlistStore` (localStorage). Vor der Hydration wird ein Skeleton
 * gezeigt; ungültige oder doppelte IDs werden nur für die Anzeige
 * herausgefiltert. Entfernen läuft über den geteilten WatchlistButton in
 * jeder EtfCard – der Store aktualisiert die Seite sofort und speichert
 * automatisch.
 */
export function WatchlistView() {
  const hydrated = useStoreHydrated();
  const ids = useWatchlistStore((state) => state.ids);
  const clear = useWatchlistStore((state) => state.clear);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!hydrated) {
    return <WatchlistSkeleton />;
  }

  // Reihenfolge des Merkens beibehalten, Duplikate und unbekannte IDs
  // ignorieren und nur gegen die 15 gültigen ETFs abgleichen.
  const gesehen = new Set<string>();
  const savedEtfs: Etf[] = [];
  for (const id of ids) {
    if (gesehen.has(id)) continue;
    gesehen.add(id);
    const etf = getEtfById(id);
    if (etf) savedEtfs.push(etf);
  }

  const count = savedEtfs.length;
  const vergleichbar = count >= MIN_COMPARE;
  const compareHref = buildCompareHref(
    savedEtfs.slice(0, MAX_COMPARE).map((etf) => etf.id),
  );

  function handleClearAll() {
    clear();
    setConfirmOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      data-testid="watchlist-view"
    >
      <WatchlistHero count={count} />

      {count === 0 ? (
        <EmptyWatchlist />
      ) : (
        <>
          <section
            aria-labelledby="gemerkte-etfs-titel"
            className="mt-8"
            data-testid="watchlist-filled"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  Deine Auswahl
                </p>
                <h2
                  id="gemerkte-etfs-titel"
                  className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
                >
                  {count === 1 ? "1 gemerkter ETF" : `${count} gemerkte ETFs`}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Mit dem Lesezeichen-Symbol auf einer Karte entfernst du einen
                  ETF wieder. Deine Änderungen werden sofort lokal auf diesem
                  Gerät gespeichert.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/vergleichen">
                    <BarChart3 aria-hidden="true" />
                    Weitere ETFs entdecken
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmOpen(true)}
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="watchlist-clear-trigger"
                >
                  <Trash2 aria-hidden="true" />
                  Alle entfernen
                </Button>
              </div>
            </div>

            {vergleichbar ? (
              <div
                className="mt-4 flex flex-col gap-4 rounded-xl border border-blue-100/80 bg-gradient-to-br from-blue-50/80 via-card to-card p-4 shadow-sm dark:border-blue-500/20 dark:from-blue-950/30 dark:via-card dark:to-card sm:flex-row sm:items-center sm:justify-between sm:p-5"
                data-testid="watchlist-compare-tip"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
                    aria-hidden="true"
                  >
                    <ArrowLeftRight className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      Im Vergleich ansehen
                    </p>
                    <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
                      {count > MAX_COMPARE
                        ? `Tipp: Wir nehmen die ersten ${MAX_COMPARE} deiner gemerkten ETFs in den Vergleich auf – so bleiben bis zu vier Spalten übersichtlich.`
                        : "Tipp: Bis zu vier ETFs kannst du direkt nebeneinander vergleichen – Kosten, Risiko und historische Rendite auf einen Blick."}
                    </p>
                  </div>
                </div>
                <Button
                  asChild
                  className="shrink-0 self-start sm:self-auto"
                  data-testid="watchlist-compare-cta"
                >
                  <Link href={compareHref}>
                    Im Vergleich ansehen
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            ) : (
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-muted/50 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                <Info
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  <span className="font-semibold text-foreground">Tipp:</span>{" "}
                  Merke dir mindestens zwei ETFs, dann kannst du sie im Vergleich
                  gegenüberstellen – bis zu vier sind möglich.
                </span>
              </p>
            )}

            <div
              className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
              data-testid="watchlist-grid"
            >
              {savedEtfs.map((etf) => (
                <EtfCard key={etf.id} etf={etf} />
              ))}
            </div>
          </section>

          <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
            <DialogContent data-testid="watchlist-clear-dialog">
              <DialogHeader>
                <DialogTitle>
                  Alle ETFs von der Watchlist entfernen?
                </DialogTitle>
                <DialogDescription>
                  Deine Watchlist enthält{" "}
                  {count === 1 ? "1 ETF" : `${count} ETFs`}. Alle gemerkten
                  Einträge werden von diesem Gerät entfernt. Du kannst ETFs
                  jederzeit wieder hinzufügen.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="outline">
                    Abbrechen
                  </Button>
                </DialogClose>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleClearAll}
                  data-testid="watchlist-clear-confirm"
                >
                  <Trash2 aria-hidden="true" />
                  Ja, alle entfernen
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
