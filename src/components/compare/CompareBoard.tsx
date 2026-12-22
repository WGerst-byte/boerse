"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  Info,
  Leaf,
  ShieldCheck,
  X,
} from "lucide-react";

import { WatchlistButton } from "@/components/WatchlistButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  COMPARE_DATA_NOTE,
  COMPARE_LEGEND,
  COMPARE_ROWS,
  isBondEtf,
  type CompareRow,
} from "@/lib/etfs";
import type { Etf } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CompareBoardProps {
  etfs: Etf[];
  onRemove: (id: string) => void;
  onBack: () => void;
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function CompareCellValue({ row, etf }: { row: CompareRow; etf: Etf }) {
  return <>{row.value(etf)}</>;
}

function MobileCompareCard({
  etf,
  onRemove,
}: {
  etf: Etf;
  onRemove: (id: string) => void;
}) {
  const istAnleihe = isBondEtf(etf);

  return (
    <article
      data-testid="compare-mobile-card"
      data-etf-id={etf.id}
      className="flex w-[47%] min-w-[156px] max-w-[240px] shrink-0 snap-start flex-col rounded-xl border border-border/80 bg-card p-3.5 shadow-card"
    >
      <div className="flex flex-wrap items-center gap-1">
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

      <h3 className="mt-2 text-sm font-semibold leading-snug tracking-tight text-foreground">
        <Link
          href={`/vergleichen/${etf.id}`}
          className={cn(
            "inline-flex min-h-11 items-start gap-1 rounded-lg transition-colors hover:text-blue-700 dark:hover:text-blue-300",
            FOCUS_RING,
          )}
        >
          <span className="min-w-0 break-words">{etf.name}</span>
          <ArrowUpRight
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </Link>
      </h3>

      <p className="break-words text-[11px] leading-relaxed text-muted-foreground">
        {etf.anbieter}
      </p>

      <div className="mt-1.5 flex items-center gap-0.5">
        <WatchlistButton etfId={etf.id} etfName={etf.name} />
        <button
          type="button"
          onClick={() => onRemove(etf.id)}
          aria-label={`${etf.name} aus dem Vergleich entfernen`}
          title="Aus dem Vergleich entfernen"
          data-testid={`compare-remove-mobile-${etf.id}`}
          className={cn(
            "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-300",
            FOCUS_RING,
          )}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <Link
        href={`/vergleichen/${etf.id}`}
        className={cn(
          "mt-0.5 inline-flex min-h-11 items-center gap-1 self-start rounded-lg text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200",
          FOCUS_RING,
        )}
      >
        Details
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>

      <dl className="mt-0.5 border-t border-border/60">
        {COMPARE_ROWS.map((row) => (
          <div key={row.key} className="border-b border-border/50 py-2 last:border-b-0">
            <dt className="text-[10px] font-medium leading-tight text-muted-foreground">
              {row.label}
            </dt>
            <dd className="mt-0.5 break-words text-xs font-semibold leading-snug text-foreground">
              <CompareCellValue row={row} etf={etf} />
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

/**
 * Vergleichsansicht: Desktop als echte Tabelle mit stehenbleibender
 * Kennzahlenspalte, mobil als horizontal wischbare Karten im Scroll-Snap.
 * Beide Darstellungen nutzen exakt dieselben 16 Kennzahlen aus COMPARE_ROWS.
 */
export function CompareBoard({ etfs, onRemove, onBack }: CompareBoardProps) {
  const tableMinWidth = 184 + etfs.length * 220;

  return (
    <div data-testid="compare-board" aria-labelledby="vergleich-ansicht-titel">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
            Direktvergleich
          </p>
          <h2
            id="vergleich-ansicht-titel"
            className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
          >
            {etfs.length} ETFs im Vergleich
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Dieselben Kennzahlen, direkt nebeneinander – so erkennst du
            Unterschiede leichter. Mit „Auswahl ändern“ kommst du zurück zur
            Liste; deine Filter bleiben erhalten.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBack}
          className="shrink-0 self-start"
          data-testid="compare-back"
        >
          <ArrowLeft aria-hidden="true" />
          Auswahl ändern
        </Button>
      </div>

      {/* Mobile: horizontal wischbare Karten */}
      <div className="md:hidden">
        <p className="mt-4 flex items-center gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
          <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Seitlich wischen, um alle {etfs.length} ETFs zu sehen.
        </p>
        <div
          role="region"
          aria-label={`ETF-Vergleich als Karten, seitlich wischbar, ${etfs.length} ETFs`}
          tabIndex={0}
          data-testid="compare-mobile-cards"
          className={cn(
            "no-scrollbar mt-2 flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-lg pb-2",
            FOCUS_RING,
          )}
        >
          {etfs.map((etf) => (
            <MobileCompareCard key={etf.id} etf={etf} onRemove={onRemove} />
          ))}
        </div>
      </div>

      {/* Desktop: echte Vergleichstabelle */}
      <div
        className="mt-5 hidden overflow-hidden rounded-xl border border-border/80 bg-card shadow-card md:block"
        data-testid="compare-table"
      >
        <div className="overflow-x-auto">
          <table
            className="w-full table-fixed border-separate border-spacing-0 text-left text-sm"
            style={{ minWidth: `${tableMinWidth}px` }}
          >
            <caption className="sr-only">
              Vergleich von {etfs.length} ETFs mit 16 Kennzahlen. Die erste
              Spalte bleibt beim seitlichen Scrollen stehen.
            </caption>
            <thead>
              <tr className="align-top">
                <th
                  scope="col"
                  className="sticky left-0 z-20 w-[184px] border-b border-r border-border bg-muted px-4 py-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground"
                >
                  Kennzahl
                </th>
                {etfs.map((etf) => {
                  const istAnleihe = isBondEtf(etf);
                  return (
                    <th
                      key={etf.id}
                      scope="col"
                      className="min-w-0 border-b border-border bg-muted/40 px-4 py-4 align-top font-normal"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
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
                      <Link
                        href={`/vergleichen/${etf.id}`}
                        className={cn(
                          "mt-2 flex min-h-11 items-start gap-1 rounded-lg text-left text-sm font-semibold leading-snug text-foreground transition-colors hover:text-blue-700 dark:hover:text-blue-300",
                          FOCUS_RING,
                        )}
                      >
                        <span className="min-w-0 break-words">{etf.name}</span>
                        <ArrowUpRight
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </Link>
                      <p className="break-words text-[11px] leading-relaxed text-muted-foreground">
                        {etf.anbieter}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-1 gap-y-0.5">
                        <WatchlistButton etfId={etf.id} etfName={etf.name} />
                        <button
                          type="button"
                          onClick={() => onRemove(etf.id)}
                          aria-label={`${etf.name} aus dem Vergleich entfernen`}
                          title="Aus dem Vergleich entfernen"
                          data-testid={`compare-remove-${etf.id}`}
                          className={cn(
                            "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-500/30 dark:hover:bg-red-500/10 dark:hover:text-red-300",
                            FOCUS_RING,
                          )}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <Link
                          href={`/vergleichen/${etf.id}`}
                          className={cn(
                            "inline-flex min-h-11 items-center gap-1 rounded-lg px-1.5 text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200",
                            FOCUS_RING,
                          )}
                        >
                          Details
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row, rowIndex) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 border-r border-border/60 bg-card px-4 py-3 align-top"
                  >
                    <span className="block text-[13px] font-semibold leading-snug text-foreground">
                      {row.label}
                    </span>
                    {row.hint && (
                      <span className="mt-1 block text-[11px] font-normal leading-snug text-muted-foreground">
                        {row.hint}
                      </span>
                    )}
                  </th>
                  {etfs.map((etf) => (
                    <td
                      key={etf.id}
                      data-compare-row={row.key}
                      data-etf-id={etf.id}
                      className={cn(
                        "break-words px-4 py-3 align-top text-[13px] leading-snug text-foreground",
                        rowIndex === COMPARE_ROWS.length - 1
                          ? undefined
                          : "border-b border-border/60",
                      )}
                    >
                      <CompareCellValue row={row} etf={etf} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legende: Erklärungen sichtbar, nicht hinter einem Aufklapper versteckt */}
      <section
        aria-labelledby="vergleich-legende"
        className="mt-6 rounded-xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
        data-testid="compare-legend"
      >
        <div className="flex items-start gap-2.5">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
          <div>
            <h3
              id="vergleich-legende"
              className="text-sm font-semibold text-foreground"
            >
              Kennzahlen einfach erklärt
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Damit du die Zahlen im Vergleich richtig einordnen kannst.
            </p>
          </div>
        </div>
        <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {COMPARE_LEGEND.map((eintrag) => (
            <div key={eintrag.begriff} className="min-w-0">
              <dt className="text-xs font-semibold text-foreground">
                {eintrag.begriff}
              </dt>
              <dd className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {eintrag.erklaerung}
              </dd>
            </div>
          ))}
        </dl>
        <p
          className="mt-4 border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground"
          data-testid="compare-abbreviations"
        >
          <span className="font-semibold text-foreground">
            Abkürzungen im Überblick:
          </span>{" "}
          ISIN = internationale Wertpapierkennnummer · WKN = deutsche
          Wertpapierkennnummer · UCITS = EU-weiter Standard für Investmentfonds
          · SRI = Socially Responsible Investment, also eine Auswahl nach
          sozialen und ökologischen Kriterien · (Acc) = thesaurierende
          Anteilsklasse · (DE) = in Deutschland aufgelegter Fonds.
        </p>
      </section>

      <div
        role="note"
        aria-label="Hinweis zu Beispieldaten"
        data-testid="compare-data-note"
        className="mt-4 flex items-start gap-2.5 rounded-lg bg-muted/50 px-3.5 py-3 text-[11px] leading-relaxed text-muted-foreground"
      >
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-semibold text-foreground">Hinweis:</span>{" "}
          {COMPARE_DATA_NOTE}
        </p>
      </div>

      <div className="mt-6 flex justify-center">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          data-testid="compare-back-bottom"
        >
          <ArrowLeft aria-hidden="true" />
          Zurück zur Auswahl
        </Button>
      </div>
    </div>
  );
}
