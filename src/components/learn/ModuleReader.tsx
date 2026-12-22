"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock,
  Library,
  Lightbulb,
  Undo2,
} from "lucide-react";

import { QuizQuestion } from "@/components/QuizQuestion";
import { useStoreHydrated } from "@/components/StoreHydrator";
import {
  getLessonHref,
  getLessonIndex,
  getModuleProgress,
  resolveActiveLessonId,
} from "@/components/learn/learn-logic";
import { getModuleIcon } from "@/components/learn/module-icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { getGlossaryEntry, getLessonModule } from "@/lib/content";
import { useProgressStore } from "@/lib/store";
import type { GlossaryEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface ModuleReaderProps {
  moduleId: string;
  /** Aus `?lektion=` validierte Lektions-ID; sonst erste offene Lektion. */
  initialLessonId?: string;
}

function ModuleReaderSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      data-testid="lesson-loading"
      aria-busy="true"
      aria-label="Lektion wird geladen"
    >
      <Skeleton className="h-11 w-48" />
      <div className="mt-4 flex items-start gap-4">
        <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="mt-2 h-8 w-64 max-w-full" />
          <Skeleton className="mt-3 h-4 w-full max-w-xl" />
          <Skeleton className="mt-2 h-4 w-full max-w-md" />
        </div>
      </div>
      <Skeleton className="mt-5 h-4 w-full max-w-xl" />
      <Skeleton className="mt-0 h-2 w-full max-w-xl rounded-full" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-[520px] w-full rounded-xl" />
      </div>
    </div>
  );
}

/**
 * Leseansicht eines Moduls.
 *
 * - Wartet auf die Store-Hydration und pinnt dann die Startlektion fest,
 *   damit ein Klick auf „Als gelernt markieren“ nicht plötzlich zur nächsten
 *   Lektion springt.
 * - Die aktive Lektion wird über `?lektion=<id>` in der URL gehalten
 *   (replaceState), damit Deep-Links und Reload funktionieren.
 */
export function ModuleReader({
  moduleId,
  initialLessonId,
}: ModuleReaderProps) {
  const hydrated = useStoreHydrated();
  const completedLessonIds = useProgressStore(
    (state) => state.completedLessonIds,
  );
  const toggleLessonComplete = useProgressStore(
    (state) => state.toggleLessonComplete,
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    initialLessonId ?? null,
  );
  const [miniSelected, setMiniSelected] = useState<number | null>(null);
  const articleRef = useRef<HTMLElement | null>(null);
  const modul = getLessonModule(moduleId);

  // Sobald der Fortschritt geladen ist, wird die Startlektion festgehalten:
  // gültige URL-Lektion, sonst erste offene, sonst die erste Lektion.
  useEffect(() => {
    if (!hydrated || selectedLessonId !== null) return;
    const start = resolveActiveLessonId(
      modul,
      initialLessonId,
      completedLessonIds,
    );
    if (start) setSelectedLessonId(start);
  }, [hydrated, selectedLessonId, modul, initialLessonId, completedLessonIds]);

  if (!hydrated) {
    return <ModuleReaderSkeleton />;
  }

  if (!modul) {
    return null;
  }

  const activeLessonId = resolveActiveLessonId(
    modul,
    selectedLessonId,
    completedLessonIds,
  );
  const activeLesson =
    activeLessonId !== null
      ? (modul.lektionen.find((lektion) => lektion.id === activeLessonId) ??
        null)
      : null;

  if (!activeLesson) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {modul.titel}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          In diesem Modul sind noch keine Lektionen hinterlegt.
        </p>
        <Button asChild className="mt-4">
          <Link href="/lernen">Zur Modulübersicht</Link>
        </Button>
      </div>
    );
  }

  const ModuleIcon = getModuleIcon(modul.id);
  const aktiveLektionsId = activeLesson.id;
  const activeIndex = getLessonIndex(modul, activeLesson.id);
  const activeNumber = activeIndex + 1;
  const totalInModule = modul.lektionen.length;
  const istGelernt = completedLessonIds.includes(activeLesson.id);
  const naechsteLektion =
    activeIndex >= 0 ? (modul.lektionen[activeIndex + 1] ?? null) : null;
  const moduleProgress = getModuleProgress(modul, completedLessonIds);
  const absaetze = activeLesson.text
    .split(/\n{2,}/)
    .map((absatz) => absatz.trim())
    .filter((absatz) => absatz.length > 0);
  const begriffe = activeLesson.begriffe
    .map((slug) => getGlossaryEntry(slug))
    .filter((eintrag): eintrag is GlossaryEntry => Boolean(eintrag));

  function syncLessonUrl(lessonId: string) {
    const url = new URL(window.location.href);
    url.searchParams.set("lektion", lessonId);
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }

  function handleSelectLesson(lessonId: string) {
    if (lessonId === activeLessonId) return;
    setSelectedLessonId(lessonId);
    setMiniSelected(null);
    syncLessonUrl(lessonId);

    window.requestAnimationFrame(() => {
      const reduzierteBewegung = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      articleRef.current?.scrollIntoView({
        behavior: reduzierteBewegung ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  function handleLessonLinkClick(
    event: MouseEvent<HTMLAnchorElement>,
    lessonId: string,
  ) {
    // Neue Tabs/Fenster dürfen den normalen Link verwenden.
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    handleSelectLesson(lessonId);
  }

  function handleToggleComplete() {
    // Aktive Lektion festhalten, bevor sich der Fortschritt ändert.
    setSelectedLessonId(aktiveLektionsId);
    // Auch nach einem Reload soll dieselbe Lektion geöffnet bleiben.
    syncLessonUrl(aktiveLektionsId);
    toggleLessonComplete(aktiveLektionsId);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Breadcrumb */}
      <nav aria-label="Brotkrümelnavigation">
        <ol className="flex flex-wrap items-center gap-x-1 text-sm">
          <li>
            <Link
              href="/lernen"
              className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Lernbereich
            </Link>
          </li>
          <li
            aria-hidden="true"
            className="flex items-center text-muted-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </li>
          <li
            aria-current="page"
            className="flex min-h-11 items-center px-1 font-medium text-foreground"
          >
            {modul.titel}
          </li>
        </ol>
      </nav>

      {/* Modul-Header */}
      <header className="mt-4">
        <div className="flex items-start gap-4">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
            aria-hidden="true"
          >
            <ModuleIcon className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Modul
            </p>
            <h1 className="mt-1 text-balance text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
              {modul.titel}
            </h1>
            <p className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
              {modul.beschreibung}
            </p>
          </div>
        </div>

        <div className="mt-5 max-w-2xl" data-testid="module-progress">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
            <span className="font-medium text-foreground">
              {moduleProgress.completedCount} von {moduleProgress.totalCount}{" "}
              Lektionen gelernt
            </span>
            <span className="tabular-nums text-muted-foreground">
              {moduleProgress.percent} %
            </span>
          </div>
          <Progress
            value={moduleProgress.percent}
            className="mt-2"
            aria-label={`Fortschritt im Modul ${modul.titel}: ${moduleProgress.completedCount} von ${moduleProgress.totalCount} Lektionen`}
            indicatorClassName={
              moduleProgress.status === "abgeschlossen"
                ? "bg-success"
                : undefined
            }
          />
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
        {/* Lektionsnavigation */}
        <aside aria-label="Lektionsnavigation" className="lg:sticky lg:top-6">
          <nav
            aria-label="Lektionen in diesem Modul"
            className="rounded-xl border border-border/80 bg-card p-2 shadow-sm"
            data-testid="lesson-nav"
          >
            <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Lektionen
            </p>
            <ol className="space-y-1">
              {modul.lektionen.map((lektion, index) => {
                const istAktiv = lektion.id === activeLesson.id;
                const istErledigt = completedLessonIds.includes(lektion.id);
                return (
                  <li key={lektion.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectLesson(lektion.id)}
                      aria-current={istAktiv ? "step" : undefined}
                      data-lesson-id={lektion.id}
                      className={cn(
                        "flex min-h-11 w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        istAktiv
                          ? "bg-accent text-accent-foreground ring-1 ring-inset ring-blue-200 dark:bg-blue-500/10 dark:text-blue-100 dark:ring-blue-500/30"
                          : "text-foreground hover:bg-muted/60",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                          istErledigt
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                            : istAktiv
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground",
                        )}
                      >
                        {istErledigt ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block text-sm leading-snug",
                            istAktiv ? "font-semibold" : "font-medium",
                          )}
                        >
                          {lektion.titel}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {lektion.dauer_min} Min.
                          </span>
                          {istErledigt ? (
                            <span className="font-medium text-emerald-700 dark:text-emerald-300">
                              · Gelernt
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        </aside>

        {/* Aktive Lektion */}
        <article
          ref={articleRef}
          aria-labelledby="lektion-titel"
          className="min-w-0 scroll-mt-24 rounded-xl border border-border/80 bg-card p-5 shadow-card sm:p-7"
        >
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
              Lektion {activeNumber} von {totalInModule}
            </p>
            {istGelernt ? (
              <Badge variant="success">
                <CheckCircle2 aria-hidden="true" />
                Gelernt
              </Badge>
            ) : null}
          </div>
          <h2
            id="lektion-titel"
            className="mt-2 text-balance text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-[28px]"
          >
            {activeLesson.titel}
          </h2>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {activeLesson.dauer_min} Min. Lesezeit
          </p>

          <div
            className="mt-5 space-y-4 text-[15px] leading-7 text-foreground sm:text-base sm:leading-8"
            data-testid="lesson-text"
          >
            {absaetze.map((absatz, index) => (
              <p key={index}>{absatz}</p>
            ))}
          </div>

          {/* Merksatz */}
          <aside
            aria-label="Merksatz"
            data-testid="lesson-merksatz"
            className="mt-6 flex items-start gap-3 rounded-xl border border-blue-200/70 bg-blue-50/70 p-4 dark:border-blue-500/20 dark:bg-blue-500/[0.08] sm:p-5"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
              aria-hidden="true"
            >
              <Lightbulb className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300">
                Merksatz
              </p>
              <p className="mt-1 text-[15px] font-medium leading-relaxed text-foreground">
                {activeLesson.merksatz}
              </p>
            </div>
          </aside>

          {/* Mini-Quiz */}
          <section
            aria-labelledby="mini-quiz-titel"
            data-testid="lesson-mini-quiz"
            className="mt-6 rounded-xl border border-border/80 bg-muted/40 p-4 sm:p-5"
          >
            <div className="flex items-center gap-2">
              <CircleHelp
                className="h-[18px] w-[18px] shrink-0 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              <h3
                id="mini-quiz-titel"
                className="text-base font-semibold tracking-tight text-foreground"
              >
                Mini-Quiz
              </h3>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Eine Frage zum Prüfen: Wähle eine Antwort und lies danach die
              Erklärung.
            </p>
            <div className="mt-4">
              <QuizQuestion
                frage={activeLesson.mini_quiz.frage}
                optionen={activeLesson.mini_quiz.optionen}
                korrekt={activeLesson.mini_quiz.korrekt}
                erklaerung={activeLesson.mini_quiz.erklaerung}
                ausgewaehlt={miniSelected}
                onSelect={setMiniSelected}
                variante="mini"
              />
            </div>
          </section>

          {/* Wichtige Begriffe */}
          {begriffe.length > 0 ? (
            <section
              aria-labelledby="begriffe-titel"
              data-testid="lesson-terms"
              className="mt-6 rounded-xl border border-border/80 bg-muted/40 p-4 sm:p-5"
            >
              <div className="flex items-center gap-2">
                <Library
                  className="h-[18px] w-[18px] shrink-0 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
                <h3
                  id="begriffe-titel"
                  className="text-base font-semibold tracking-tight text-foreground"
                >
                  Wichtige Begriffe
                </h3>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Diese Begriffe kommen in der Lektion vor. Öffne einen Begriff
                für die ausführliche Erklärung im Finanzlexikon.
              </p>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {begriffe.map((eintrag) => (
                  <li key={eintrag.slug} className="h-full">
                    <Link
                      href={`/lexikon/${eintrag.slug}`}
                      className="group flex h-full min-h-11 flex-col gap-1 rounded-lg border border-border/80 bg-card p-3.5 transition-colors hover:border-blue-200 hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:border-blue-500/30"
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-sm font-semibold leading-snug text-foreground">
                          {eintrag.begriff}
                        </span>
                        <ArrowUpRight
                          className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-300"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="text-xs leading-relaxed text-muted-foreground">
                        {eintrag.kurz}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Abschluss und Navigation */}
          <div className="mt-6 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant={istGelernt ? "outline" : "default"}
              aria-pressed={istGelernt}
              onClick={handleToggleComplete}
              className="w-full sm:w-auto"
              data-testid="lesson-toggle"
            >
              {istGelernt ? (
                <Undo2 aria-hidden="true" />
              ) : (
                <CheckCircle2 aria-hidden="true" />
              )}
              {istGelernt
                ? "Als ungelernt markieren"
                : "Lektion als gelernt markieren"}
            </Button>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {naechsteLektion ? (
                <>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    <Link href="/lernen">Zur Modulübersicht</Link>
                  </Button>
                  <Button asChild className="w-full sm:w-auto">
                    <Link
                      href={getLessonHref(modul.id, naechsteLektion.id)}
                      onClick={(event) =>
                        handleLessonLinkClick(event, naechsteLektion.id)
                      }
                    >
                      Nächste Lektion
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                </>
              ) : (
                <Button asChild className="w-full sm:w-auto">
                  <Link href="/lernen">
                    Zur Modulübersicht
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
