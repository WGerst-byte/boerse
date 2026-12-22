import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CircleHelp,
  Clock,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";

import { getQuizCategoryIcon } from "@/components/quiz/quiz-icons";
import type { QuizCategoryInfo } from "@/components/quiz/quiz-logic";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

export interface QuizStartProps {
  bestScore: number | null;
  attempts: number;
  categories: readonly QuizCategoryInfo[];
  totalQuestions: number;
  onStart: () => void;
}

/**
 * Startansicht des Quiz: Einstieg, Bestwert, Kategorienübersicht und der
 * CTA „Quiz starten“. Der Bestwert kommt aus dem persistierten Fortschritt
 * und wird erst nach der Store-Hydration angezeigt (siehe QuizFlow).
 */
export function QuizStart({
  bestScore,
  attempts,
  categories,
  totalQuestions,
  onStart,
}: QuizStartProps) {
  const bestPercent =
    bestScore === null || totalQuestions === 0
      ? 0
      : Math.round((bestScore / totalQuestions) * 100);
  const versucheText =
    attempts === 1 ? "aus 1 Versuch" : `aus ${attempts} Versuchen`;
  const alleRichtig = bestScore !== null && bestScore === totalQuestions;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Hero */}
      <section
        aria-labelledby="quiz-titel"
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
              <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
              Teste dein Wissen
            </span>
            <h1
              id="quiz-titel"
              data-testid="quiz-headline"
              className="mt-4 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl"
            >
              Quiz
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              {totalQuestions} Fragen aus {categories.length} Themengebieten:
              Börse, Aktien, ETFs, Fonds und Risiko. Nach jeder Antwort siehst
              du sofort, ob sie richtig war, und bekommst eine kurze Erklärung.
            </p>

            <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />
                {totalQuestions} Fragen
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {categories.length} Kategorien
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                ca. 5 Minuten
              </span>
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                type="button"
                size="lg"
                onClick={onStart}
                data-testid="quiz-start"
              >
                <CircleHelp aria-hidden="true" />
                Quiz starten
                <ArrowRight aria-hidden="true" />
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/lernen">
                  <BookOpen aria-hidden="true" />
                  Zum Lernbereich
                </Link>
              </Button>
            </div>

            <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
              <ShieldCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              Kein Konto, kein Druck: Dein Bestwert wird nur lokal in deinem
              Browser gespeichert. Das Quiz ist eine Lernkontrolle und keine
              Prüfung.
            </p>
          </div>

          {/* Bestwert */}
          <div
            className="rounded-xl border border-border/70 bg-card/95 p-4 shadow-sm backdrop-blur-sm sm:p-5"
            data-testid="quiz-best"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
                Dein Bestwert
              </p>
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                aria-hidden="true"
              >
                <Trophy className="h-[18px] w-[18px]" />
              </span>
            </div>

            {bestScore !== null ? (
              <>
                <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
                  <span className="tabular-nums">{bestScore}</span>
                  <span className="text-base font-semibold text-muted-foreground">
                    {" "}
                    / {totalQuestions}
                  </span>
                </p>
                <Progress
                  value={bestPercent}
                  className="mt-3 h-2.5"
                  aria-label={`Bestwert: ${bestScore} von ${totalQuestions} Punkten`}
                  indicatorClassName={alleRichtig ? "bg-success" : undefined}
                />
                <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                  {alleRichtig ? "Alle Fragen richtig. " : ""}
                  {bestPercent} % · Bestwert {versucheText}.
                </p>
              </>
            ) : (
              <>
                <p className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                  Noch kein Quiz gespielt
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  Starte deinen ersten Versuch. Dein Bestwert erscheint danach
                  hier und auf dem Dashboard.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Kategorienübersicht */}
      <section aria-labelledby="quiz-themen-titel" className="mt-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
          {categories.length} Themengebiete
        </p>
        <h2
          id="quiz-themen-titel"
          className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
        >
          Das kommt im Quiz vor
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Aus jedem Themengebiet kommen {categories[0]?.anzahl ?? 4} Fragen. Die
          Fragen werden nicht verändert – ausgewertet werden nur deine
          Antworten.
        </p>

        <ul
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          data-testid="quiz-category-list"
        >
          {categories.map((info) => {
            const Icon = getQuizCategoryIcon(info.kategorie);
            return (
              <li
                key={info.kategorie}
                className="flex h-full items-center gap-3 rounded-xl border border-border/80 bg-card p-4 shadow-sm"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                  aria-hidden="true"
                >
                  <Icon className="h-[19px] w-[19px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-snug text-foreground">
                    {info.kategorie}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {info.anzahl} Fragen
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        So läuft es ab: Frage lesen, Antwort wählen, Erklärung lesen – dann
        weiter. Am Ende bekommst du eine Auswertung nach Themengebiet und kannst
        falsche Antworten in Ruhe nachlesen. Deine Antwort ist nach der Auswahl
        gesperrt.
      </p>
    </div>
  );
}
