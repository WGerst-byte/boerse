"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";

import { LessonCard } from "@/components/cards/LessonCard";
import { getModuleIcon } from "@/components/learn/module-icons";
import {
  getLearnOverview,
  getLessonHref,
} from "@/components/learn/learn-logic";
import { useStoreHydrated } from "@/components/StoreHydrator";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { lessonModules } from "@/lib/content";
import { useProgressStore } from "@/lib/store";

function LearnOverviewSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      data-testid="learn-loading"
      aria-busy="true"
      aria-label="Lernbereich wird geladen"
    >
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-10 w-56 sm:h-12 sm:w-72" />
      <Skeleton className="mt-4 h-4 w-full max-w-xl" />
      <Skeleton className="mt-2 h-4 w-full max-w-lg" />
      <Skeleton className="mt-6 h-64 w-full rounded-xl sm:h-56" />
      <Skeleton className="mt-5 h-28 w-full rounded-xl" />
      <Skeleton className="mt-10 h-8 w-48" />
      <Skeleton className="mt-2 h-4 w-full max-w-xl" />
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-72 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

function FortschrittsHinweis({
  completedCount,
  totalCount,
}: {
  completedCount: number;
  totalCount: number;
}) {
  if (totalCount === 0) {
    return <>Die Lektionen werden gerade vorbereitet.</>;
  }
  if (completedCount === 0) {
    return <>Noch keine Lektion abgeschlossen. Starte einfach mit der ersten.</>;
  }
  if (completedCount === totalCount) {
    return (
      <>
        Alle {totalCount} Lektionen geschafft. Teste dein Wissen jetzt im Quiz.
      </>
    );
  }
  return (
    <>
      {completedCount} von {totalCount} Lektionen sind geschafft. Du kannst
      jederzeit pausieren und in deinem Tempo weitermachen.
    </>
  );
}

/**
 * Lernbereich-Übersicht: Gesamtfortschritt, nächste Lektion und die fünf
 * Modul-Karten. Liest den Fortschritt erst nach der Store-Hydration, damit
 * nach einem Reload kein falscher Zwischenstand aufblitzt.
 */
export function LearnOverview() {
  const hydrated = useStoreHydrated();
  const completedLessonIds = useProgressStore(
    (state) => state.completedLessonIds,
  );

  if (!hydrated) {
    return <LearnOverviewSkeleton />;
  }

  const overview = getLearnOverview(lessonModules, completedLessonIds);
  const nextLesson = overview.nextLesson;
  const allDone =
    overview.totalCount > 0 && overview.completedCount === overview.totalCount;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Hero mit Gesamtfortschritt */}
      <section
        aria-labelledby="lernbereich-titel"
        className="relative overflow-hidden rounded-xl border border-blue-100/80 bg-gradient-to-br from-blue-50 via-card to-sky-50/70 p-5 shadow-card dark:border-blue-500/15 dark:from-blue-950/40 dark:via-card dark:to-slate-900 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-500/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10"
        />

        <div className="relative grid gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-8">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              Dein Lernpfad
            </span>
            <h1
              id="lernbereich-titel"
              data-testid="learn-headline"
              className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl"
            >
              Lernbereich
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              Fünf Module, {overview.totalCount} kurze Lektionen: Lerne in
              einfacher Sprache, wie Börse, Aktien, ETFs, Fonds und Risiko
              zusammenhängen. Du bestimmst dein Tempo.
            </p>
            <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                {lessonModules.length} Module
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                {overview.totalCount} Lektionen
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                ca. {overview.totalMinutes} Min. Lesezeit
              </span>
            </p>
          </div>

          <div
            className="rounded-xl border border-border/70 bg-card/95 p-4 shadow-sm backdrop-blur-sm sm:p-5"
            data-testid="learn-progress"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                Gesamtfortschritt
              </p>
              <span className="text-sm font-bold tabular-nums text-foreground">
                {overview.percent} %
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
              {overview.completedCount} von {overview.totalCount} Lektionen
            </p>
            <Progress
              value={overview.percent}
              className="mt-3 h-2.5"
              aria-label={`Gesamtfortschritt: ${overview.completedCount} von ${overview.totalCount} Lektionen`}
              indicatorClassName={allDone ? "bg-success" : undefined}
            />
            <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
              <FortschrittsHinweis
                completedCount={overview.completedCount}
                totalCount={overview.totalCount}
              />
            </p>
            <Button asChild className="mt-4 w-full sm:w-auto">
              <Link href={overview.ctaHref} data-testid="learn-cta">
                {allDone ? (
                  <Trophy aria-hidden="true" />
                ) : (
                  <BookOpen aria-hidden="true" />
                )}
                {overview.ctaLabel}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Nächste Lektion bzw. Abschluss-Hinweis */}
      {nextLesson ? (
        <section aria-labelledby="weiterlernen-titel" className="mt-5">
          <h2 id="weiterlernen-titel" className="sr-only">
            Weiterlernen
          </h2>
          <Card className="overflow-hidden" data-testid="learn-next">
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex min-w-0 items-start gap-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                  aria-hidden="true"
                >
                  <Sparkles className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400">
                    Als Nächstes · {nextLesson.modulTitel}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold leading-snug tracking-tight text-foreground">
                    {nextLesson.titel}
                  </h3>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span>
                      Lektion {nextLesson.position} von {nextLesson.gesamt}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {nextLesson.dauerMin} Min. Lesezeit
                    </span>
                  </p>
                </div>
              </div>
              <Button
                asChild
                variant="outline"
                className="shrink-0 self-start sm:self-auto"
              >
                <Link
                  href={getLessonHref(nextLesson.modulId, nextLesson.id)}
                  data-testid="learn-next-link"
                >
                  {overview.cta === "start"
                    ? "Erste Lektion öffnen"
                    : "Lektion öffnen"}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>
        </section>
      ) : allDone ? (
        <section aria-labelledby="alles-geschafft-titel" className="mt-5">
          <Card
            className="overflow-hidden border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06]"
            data-testid="learn-complete"
          >
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                  aria-hidden="true"
                >
                  <Trophy className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="alles-geschafft-titel"
                    className="text-lg font-semibold leading-snug tracking-tight text-foreground"
                  >
                    Alle {overview.totalCount} Lektionen geschafft.
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    Stark! Prüfe dein Wissen im Quiz oder wiederhole einzelne
                    Lektionen in deinem Tempo.
                  </p>
                </div>
              </div>
              <Button asChild className="shrink-0 self-start sm:self-auto">
                <Link href="/quiz">
                  Quiz starten
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>
        </section>
      ) : null}

      {/* Modul-Karten */}
      <section aria-labelledby="module-titel" className="mt-10">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
            {lessonModules.length} Module
          </p>
          <h2
            id="module-titel"
            className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
          >
            Deine Module
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Jedes Modul besteht aus kurzen Lektionen mit Merksatz, Mini-Quiz und
            den wichtigsten Begriffen. Du kannst in beliebiger Reihenfolge lesen
            und jederzeit pausieren.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {lessonModules.map((modul) => (
            <LessonCard
              key={modul.id}
              modul={modul}
              completedLessonIds={completedLessonIds}
              icon={getModuleIcon(modul.id)}
            />
          ))}
        </div>
      </section>

      <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck
          className="mt-0.5 h-4 w-4 shrink-0"
          aria-hidden="true"
        />
        Dein Lernfortschritt wird nur lokal in deinem Browser gespeichert – ohne
        Konto und ohne Übertragung an Dritte. Die Inhalte dienen der Bildung und
        sind keine Anlageberatung.
      </p>
    </div>
  );
}
