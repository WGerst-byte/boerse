import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Library,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";

import { getQuizCategoryIcon } from "@/components/quiz/quiz-icons";
import type { QuizEvaluation } from "@/components/quiz/quiz-logic";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export interface QuizResultProps {
  auswertung: QuizEvaluation;
  bestScore: number | null;
  neuerBestwert: boolean;
  onRestart: () => void;
  onBackToStart: () => void;
}

/**
 * Ergebnisansicht: Punktzahl, Rückmeldung, Auswertung pro Themengebiet und
 * Review der nicht richtig beantworteten Fragen. Die Ergebnisdaten sind
 * bereits im QuizFlow berechnet und gespeichert worden.
 */
export function QuizResult({
  auswertung,
  bestScore,
  neuerBestwert,
  onRestart,
  onBackToStart,
}: QuizResultProps) {
  const {
    score,
    total,
    percent,
    kategorien,
    falscheAntworten,
    feedback,
    perfekt,
  } = auswertung;
  const bestand = Math.max(bestScore ?? 0, score, 0);
  const bestPercent = total === 0 ? 0 : Math.round((bestand / total) * 100);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToStart}
          className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Zur Startansicht
        </button>
        {neuerBestwert ? (
          <Badge variant="success">
            <Sparkles aria-hidden="true" />
            Neuer Bestwert
          </Badge>
        ) : (
          <Badge variant="secondary">
            Bestwert: {bestand} / {total}
          </Badge>
        )}
      </div>

      <header className="mt-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
          Quiz
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Dein Ergebnis
        </h1>
      </header>

      {/* Zusammenfassung */}
      <Card
        className={cn(
          "mt-4 overflow-hidden",
          perfekt && "border-emerald-200/80 dark:border-emerald-500/25",
        )}
        data-testid="quiz-result"
      >
        <div
          className={cn(
            "p-5 sm:p-7",
            perfekt && "bg-emerald-50/50 dark:bg-emerald-500/[0.06]",
          )}
        >
          <div className="grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
            <div className="flex items-center gap-4">
              <span
                className={cn(
                  "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl",
                  perfekt
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
                )}
                aria-hidden="true"
              >
                {perfekt ? (
                  <Trophy className="h-8 w-8" />
                ) : (
                  <Target className="h-8 w-8" />
                )}
              </span>
              <div>
                <p className="text-4xl font-bold leading-none tracking-tight text-foreground">
                  <span className="tabular-nums">{score}</span>
                  <span className="text-lg font-semibold text-muted-foreground">
                    {" "}
                    / {total}
                  </span>
                </p>
                <p className="mt-2 text-sm font-medium text-muted-foreground">
                  Punkte · {percent} %
                </p>
              </div>
            </div>

            <div className="min-w-0">
              <h2 className="text-balance text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {feedback.titel}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {feedback.text}
              </p>
              <Progress
                value={percent}
                className="mt-4 h-2.5"
                aria-label={`Ergebnis: ${score} von ${total} Punkten`}
                indicatorClassName={perfekt ? "bg-success" : undefined}
              />
              <p className="mt-2 text-xs text-muted-foreground">
                {score} von {total} Fragen richtig beantwortet
                {falscheAntworten.length > 0
                  ? ` · ${falscheAntworten.length} zum Nachlesen`
                  : ""}
                .
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Auswertung nach Kategorie */}
      <section aria-labelledby="kategorien-titel" className="mt-8">
        <h2
          id="kategorien-titel"
          className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          Auswertung nach Themengebiet
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          So viele Fragen hast du in jedem Bereich richtig beantwortet.
        </p>

        <ul
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
          data-testid="quiz-category-results"
        >
          {kategorien.map((info) => {
            const Icon = getQuizCategoryIcon(info.kategorie);
            const allesRichtig = info.richtig === info.gesamt;
            return (
              <li
                key={info.kategorie}
                className="rounded-xl border border-border/80 bg-card p-4 shadow-sm"
                data-testid="quiz-category-result"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                      aria-hidden="true"
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <h3 className="text-sm font-semibold leading-snug text-foreground">
                      {info.kategorie}
                    </h3>
                  </div>
                  <span
                    className="shrink-0 text-sm font-bold tabular-nums text-foreground"
                    aria-hidden="true"
                  >
                    {info.richtig} / {info.gesamt}
                  </span>
                </div>
                <Progress
                  value={info.percent}
                  className="mt-3"
                  aria-label={`${info.kategorie}: ${info.richtig} von ${info.gesamt} richtig`}
                  indicatorClassName={allesRichtig ? "bg-success" : undefined}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  {allesRichtig
                    ? `${info.richtig} von ${info.gesamt} richtig – alle Fragen geschafft.`
                    : `${info.richtig} von ${info.gesamt} richtig.`}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Review der falschen Antworten */}
      <section aria-labelledby="review-titel" className="mt-8">
        <h2
          id="review-titel"
          className="text-xl font-bold tracking-tight text-foreground sm:text-2xl"
        >
          {perfekt ? "Alles richtig – stark!" : "Zum Nachlesen"}
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {perfekt
            ? "Du hast jede Frage richtig beantwortet. Es gibt nichts zu wiederholen – du kannst dich gern noch einmal prüfen."
            : `${falscheAntworten.length} ${
                falscheAntworten.length === 1 ? "Frage hast" : "Fragen hast"
              } du nicht richtig beantwortet. Hier siehst du deine Antwort, die richtige Antwort und die Erklärung.`}
        </p>

        {falscheAntworten.length > 0 ? (
          <div className="mt-4 space-y-4">
            {falscheAntworten.map((eintrag) => (
              <article
                key={eintrag.frageNummer}
                className="rounded-xl border border-border/80 bg-card p-4 shadow-card sm:p-5"
                data-testid="quiz-review-item"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{eintrag.kategorie}</Badge>
                  <span className="text-xs text-muted-foreground">
                    Frage {eintrag.frageNummer} von {total}
                  </span>
                </div>
                <h3 className="mt-2.5 text-pretty text-base font-semibold leading-snug tracking-tight text-foreground">
                  {eintrag.frage}
                </h3>

                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-red-200/80 bg-red-50/70 p-3 dark:border-red-500/25 dark:bg-red-500/[0.08]">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-red-800 dark:text-red-200">
                      <XCircle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      Deine Antwort
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                      {eintrag.deineAntwort ?? "Nicht beantwortet"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 p-3 dark:border-emerald-500/25 dark:bg-emerald-500/[0.08]">
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                      <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      Richtige Antwort
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                      {eintrag.richtigeAntwort}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-border/70 bg-muted/40 p-3.5">
                  <Lightbulb
                    className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <p className="min-w-0 text-[13px] leading-relaxed text-foreground">
                    <span className="font-semibold">Erklärung: </span>
                    {eintrag.erklaerung}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200/70 bg-emerald-50/60 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/[0.06] sm:p-5">
            <Sparkles
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <p className="text-sm leading-relaxed text-foreground">
              Perfekt: {total} von {total} Fragen richtig. Du kannst dein Wissen
              jetzt im Lernbereich vertiefen oder das Quiz noch einmal spielen.
            </p>
          </div>
        )}
      </section>

      {/* Aktionen */}
      <div className="mt-8 flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:flex-wrap sm:items-center">
        <Button
          type="button"
          size="lg"
          onClick={onRestart}
          data-testid="quiz-restart"
        >
          <RotateCcw aria-hidden="true" />
          Nochmal versuchen
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/lernen">
            <BookOpen aria-hidden="true" />
            Zum Lernbereich
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/lexikon">
            <Library aria-hidden="true" />
            Zum Lexikon
          </Link>
        </Button>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <Trophy className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Dein Bestwert: {bestand} von {total} Punkten ({bestPercent} %). Er bleibt
        lokal in deinem Browser gespeichert – auch wenn du das Quiz erneut
        startest.
      </p>
    </div>
  );
}
