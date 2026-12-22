"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  RotateCcw,
  SearchX,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { EtfCard } from "@/components/cards/EtfCard";
import { CompareBoard } from "@/components/compare/CompareBoard";
import { CompareFilterPanel } from "@/components/compare/CompareFilterPanel";
import { CompareResultsTable } from "@/components/compare/CompareResultsTable";
import { CompareSelectionBar } from "@/components/compare/CompareSelectionBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { etfs } from "@/lib/content";
import {
  DEFAULT_ETF_FILTERS,
  MAX_COMPARE,
  MIN_COMPARE,
  buildCompareHref,
  filterEtfs,
  parseIdsParam,
  sortEtfs,
  type EtfFilterState,
} from "@/lib/etfs";
import type { Etf } from "@/lib/types";
import { cn } from "@/lib/utils";

function prefersReducedMotion() {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Scrollt ein Ziel unter den mobilen Sticky-Header (64 px) bzw. auf Desktop
 * mit etwas Abstand an den oberen Rand. Wird nach dem Zustandswechsel per
 * requestAnimationFrame aufgerufen, damit das Ziel bereits im DOM ist.
 */
function scrollToTarget(selector: string) {
  if (typeof window === "undefined") return;
  window.requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;
    const istDesktop = window.matchMedia("(min-width: 768px)").matches;
    const abstand = istDesktop ? 24 : 80;
    const ziel =
      window.scrollY + target.getBoundingClientRect().top - abstand;
    window.scrollTo({
      top: Math.max(0, ziel),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  });
}

function CompareHero() {
  return (
    <section
      aria-labelledby="vergleich-titel"
      data-testid="compare-hero"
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

      <div className="relative grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-center lg:gap-8">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            Vergleichen &amp; verstehen
          </span>
          <h1
            id="vergleich-titel"
            data-testid="compare-headline"
            className="mt-3 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl"
          >
            ETF-Vergleich
          </h1>
          <p className="mt-3 max-w-2xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Finde passende ETFs (börsengehandelte Indexfonds), stelle bis zu
            vier davon nebeneinander und vergleiche Kosten, Region, Risiko und
            historische Wertentwicklung – in einfacher Sprache.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant="secondary">
              <ArrowLeftRight aria-hidden="true" />
              2–4 ETFs gegenüberstellen
            </Badge>
            <Badge variant="secondary">
              <Sparkles aria-hidden="true" />
              15 Beispieldaten-ETFs
            </Badge>
          </div>

          <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            Beispieldaten, keine Anlageberatung. Renditen sind historisch und
            keine Prognose. Investitionen sind mit Risiken bis hin zum
            Totalverlust verbunden.
          </p>
        </div>

        <aside
          aria-label="So funktioniert der Vergleich"
          className="hidden rounded-xl border border-blue-100/80 bg-card/85 p-5 shadow-sm backdrop-blur-sm lg:block"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            In drei Schritten
          </p>
          <ol className="mt-3 space-y-3.5">
            {[
              {
                titel: "Filtern",
                text: "Suche nach Name, Anbieter, ISIN, WKN oder Region und grenze die Liste ein.",
              },
              {
                titel: "Auswählen",
                text: "Markiere 2 bis 4 ETFs – deine Auswahl bleibt auch beim Filtern erhalten.",
              },
              {
                titel: "Vergleichen",
                text: "Sieh dir bis zu 16 Kennzahlen nebeneinander an – mit Erklärung in Klartext.",
              },
            ].map((schritt, index) => (
              <li key={schritt.titel} className="flex gap-3">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {schritt.titel}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {schritt.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </section>
  );
}

function EmptyResultState({ onReset }: { onReset: () => void }) {
  return (
    <Card
      className="mt-4 flex flex-col items-center px-5 py-10 text-center shadow-sm sm:px-8 sm:py-12"
      data-testid="compare-empty"
    >
      <span
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
        aria-hidden="true"
      >
        <SearchX className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-balance text-lg font-semibold tracking-tight text-foreground">
        Keine ETFs zu deinen Filtern gefunden
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Versuche es mit weniger Filtern, einem anderen Suchbegriff oder einer
        anderen Region. Alle 15 Beispieldaten-ETFs stehen dir zur Auswahl.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={onReset}
        className="mt-5"
        data-testid="compare-empty-reset"
      >
        <RotateCcw aria-hidden="true" />
        Alle Filter zurücksetzen
      </Button>
    </Card>
  );
}

/**
 * Client-Ansicht des ETF-Vergleichs.
 *
 * URL- und Auswahl-Logik:
 *  - `?ids=a,b` (2–4 gültige IDs) öffnet die Vergleichsansicht direkt.
 *  - `?ids=a` (genau eine gültige ID) öffnet die Liste mit Vorauswahl.
 *  - "Jetzt vergleichen" schreibt die IDs per router.replace in die URL.
 *  - Entfernen in der Vergleichsansicht aktualisiert die URL; bleiben weniger
 *    als zwei ETFs übrig, geht es zurück zur Liste (mit Restauswahl).
 *  - "Auswahl ändern" / "Zurück zur Auswahl" leert die URL, behält aber
 *    Auswahl und Filter im Speicher, damit die Liste sofort weitergeht.
 *  - Interne URL-Schreibvorgänge werden über lastUrlKeyRef von externen
 *    Änderungen (z. B. Sidebar-Link auf /vergleichen) unterschieden.
 */
export function CompareView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawIds = searchParams.get("ids");
  const urlIds = useMemo(() => parseIdsParam(rawIds), [rawIds]);
  const urlKey = urlIds.join(",");

  const lastUrlKeyRef = useRef(urlKey);
  const [selectedIds, setSelectedIds] = useState<string[]>(urlIds);
  const [isComparing, setIsComparing] = useState<boolean>(
    urlIds.length >= MIN_COMPARE,
  );

  const [filters, setFilters] = useState<EtfFilterState>({
    ...DEFAULT_ETF_FILTERS,
  });

  // Externe URL-Änderungen (Sidebar-Link, Zurück/Vor, manuell geänderte
  // Query) übernehmen; eigene router.replace-Aufrufe werden ignoriert.
  useEffect(() => {
    if (urlKey === lastUrlKeyRef.current) return;
    lastUrlKeyRef.current = urlKey;
    setSelectedIds(urlIds);
    setIsComparing(urlIds.length >= MIN_COMPARE);
  }, [urlKey, urlIds]);

  // Deep-Link kanonisieren: unbekannte, doppelte oder überzählige IDs werden
  // per router.replace entfernt, damit die URL genau die Auswahl abbildet.
  useEffect(() => {
    if (rawIds !== null && rawIds !== urlKey) {
      router.replace(buildCompareHref(urlIds), { scroll: false });
    }
  }, [rawIds, urlIds, urlKey, router]);

  const visibleEtfs = useMemo(
    () => sortEtfs(filterEtfs(etfs, filters), filters.sortierung),
    [filters],
  );

  const selectedEtfs = useMemo(
    () =>
      selectedIds
        .map((id) => etfs.find((etf) => etf.id === id))
        .filter((etf): etf is Etf => Boolean(etf)),
    [selectedIds],
  );

  const canCompare =
    selectedEtfs.length >= MIN_COMPARE && selectedEtfs.length <= MAX_COMPARE;
  const maxErreicht = selectedIds.length >= MAX_COMPARE;

  function applyUrl(ids: readonly string[]) {
    const begrenzt = ids.slice(0, MAX_COMPARE);
    lastUrlKeyRef.current = begrenzt.join(",");
    router.replace(buildCompareHref(begrenzt), { scroll: false });
  }

  function toggleSelection(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((eintrag) => eintrag !== id);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, id];
    });
  }

  function removeFromListSelection(id: string) {
    setSelectedIds((prev) => prev.filter((eintrag) => eintrag !== id));
    // Nur wenn die Liste über einen Deep-Link mit einer einzelnen ID kam,
    // halten wir die URL sauber; sonst bleibt sie in der Listenansicht leer.
    if (urlIds.length > 0) applyUrl([]);
  }

  function handleStartCompare() {
    if (!canCompare) return;
    setIsComparing(true);
    applyUrl(selectedEtfs.map((etf) => etf.id));
    // Direkt zur Vergleichsansicht scrollen, statt oben im Hero zu landen.
    scrollToTarget('[data-testid="compare-board"]');
  }

  function handleEditSelection() {
    setIsComparing(false);
    applyUrl([]);
    // Die Liste soll sofort sichtbar sein; der Hero bleibt oben erreichbar.
    scrollToTarget("#ergebnisse");
  }

  function handleRemoveFromCompare(id: string) {
    const next = selectedIds.filter((eintrag) => eintrag !== id);
    setSelectedIds(next);
    applyUrl(next);
    if (next.length < MIN_COMPARE) {
      setIsComparing(false);
      scrollToTarget("#ergebnisse");
    }
  }

  function handleFilterChange(patch: Partial<EtfFilterState>) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function resetFilters() {
    setFilters({ ...DEFAULT_ETF_FILTERS });
  }

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8 lg:pt-8",
        isComparing ? "pb-10" : "pb-64 md:pb-40",
      )}
      data-testid="compare-view"
    >
      <CompareHero />

      {isComparing ? (
        <section aria-label="Vergleichsansicht" className="mt-6">
          <CompareBoard
            etfs={selectedEtfs}
            onRemove={handleRemoveFromCompare}
            onBack={handleEditSelection}
          />
        </section>
      ) : (
        <>
          <CompareFilterPanel
            filters={filters}
            onChange={handleFilterChange}
            onReset={resetFilters}
          />

          <section
            id="ergebnisse"
            aria-labelledby="ergebnisse-titel"
            className="mt-8 scroll-mt-24"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  Gefilterte Auswahl
                </p>
                <h2
                  id="ergebnisse-titel"
                  className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
                >
                  ETFs auswählen
                </h2>
              </div>
              <p
                role="status"
                aria-live="polite"
                data-testid="compare-result-count"
                className="text-sm text-muted-foreground"
              >
                <span className="font-semibold tabular-nums text-foreground">
                  {visibleEtfs.length}
                </span>{" "}
                von {etfs.length} ETFs
              </p>
            </div>

            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Wähle 2 bis 4 ETFs aus. Auf dem Smartphone markierst du sie auf
              den Karten, am Desktop setzt du das Häkchen in der Tabelle.
              Bereits ausgewählte ETFs bleiben in der Auswahl, auch wenn ein
              Filter sie gerade ausblendet.
            </p>

            {visibleEtfs.length === 0 ? (
              <EmptyResultState onReset={resetFilters} />
            ) : (
              <>
                <div
                  className="mt-4 grid gap-4 sm:grid-cols-2 md:hidden"
                  data-testid="etf-card-list"
                >
                  {visibleEtfs.map((etf) => {
                    const selected = selectedIds.includes(etf.id);
                    return (
                      <EtfCard
                        key={etf.id}
                        etf={etf}
                        selectable
                        selected={selected}
                        onSelect={toggleSelection}
                        disabled={maxErreicht && !selected}
                      />
                    );
                  })}
                </div>

                <div className="mt-4 hidden md:block">
                  <CompareResultsTable
                    etfs={visibleEtfs}
                    selectedIds={selectedIds}
                    onToggle={toggleSelection}
                  />
                </div>
              </>
            )}
          </section>

          <CompareSelectionBar
            selectedEtfs={selectedEtfs}
            onRemove={removeFromListSelection}
            onCompare={handleStartCompare}
          />
        </>
      )}
    </div>
  );
}
