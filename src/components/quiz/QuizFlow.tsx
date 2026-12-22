"use client";

import { useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";

import { QuizQuestion } from "@/components/QuizQuestion";
import { useStoreHydrated } from "@/components/StoreHydrator";
import { QuizResult } from "@/components/quiz/QuizResult";
import { QuizStart } from "@/components/quiz/QuizStart";
import {
  evaluateQuiz,
  getQuizCategoryInfo,
  type QuizEvaluation,
} from "@/components/quiz/quiz-logic";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { quizQuestions } from "@/lib/content";
import { useProgressStore } from "@/lib/store";

type QuizPhase = "start" | "frage" | "ergebnis";

interface ErgebnisState {
  auswertung: QuizEvaluation;
  neuerBestwert: boolean;
}

const QUIZ_LENGTH = quizQuestions.length;
const QUIZ_CATEGORIES = getQuizCategoryInfo(quizQuestions);

function QuizSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      data-testid="quiz-loading"
      aria-busy="true"
      aria-label="Quiz wird geladen"
    >
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-10 w-32 sm:h-12" />
      <Skeleton className="mt-4 h-4 w-full max-w-xl" />
      <Skeleton className="mt-2 h-4 w-full max-w-lg" />
      <Skeleton className="mt-6 h-64 w-full rounded-xl" />
      <Skeleton className="mt-6 h-8 w-56" />
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

/**
 * Zustandsmaschine des Quiz: Start → 20 Fragen → Ergebnis.
 *
 * - `recordQuizResult` wird ausschließlich beim Abschluss der letzten Frage
 *   aufgerufen und mit einer Ref gegen doppelte Aufrufe abgesichert.
 * - Ein Abbruch verwirft nur den laufenden Versuch; Bestwert und Anzahl der
 *   Versuche bleiben unverändert.
 * - Nach einem Reload startet das Quiz wieder in der Startansicht; der
 *   Bestwert kommt dann aus dem persistierten Fortschritt.
 */
export function QuizFlow() {
  const hydrated = useStoreHydrated();
  const bestScore = useProgressStore((state) => state.quizBestScore);
  const attempts = useProgressStore((state) => state.quizAttempts);
  const recordQuizResult = useProgressStore(
    (state) => state.recordQuizResult,
  );

  const [phase, setPhase] = useState<QuizPhase>("start");
  const [frageIndex, setFrageIndex] = useState(0);
  const [antworten, setAntworten] = useState<(number | null)[]>(() =>
    quizQuestions.map(() => null),
  );
  const [ergebnis, setErgebnis] = useState<ErgebnisState | null>(null);
  const [abbruchOffen, setAbbruchOffen] = useState(false);
  const abgeschlossenRef = useRef(false);
  const spielRef = useRef<HTMLDivElement | null>(null);

  const aktuelleFrage = quizQuestions[frageIndex];
  const aktuelleAntwort =
    aktuelleFrage !== undefined ? (antworten[frageIndex] ?? null) : null;
  const istLetzteFrage = frageIndex === QUIZ_LENGTH - 1;

  function scrollZumSpiel() {
    window.requestAnimationFrame(() => {
      const reduzierteBewegung = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      spielRef.current?.scrollIntoView({
        behavior: reduzierteBewegung ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  function starteQuiz() {
    abgeschlossenRef.current = false;
    setAntworten(quizQuestions.map(() => null));
    setFrageIndex(0);
    setErgebnis(null);
    setAbbruchOffen(false);
    setPhase("frage");
    scrollZumSpiel();
  }

  function handleSelect(index: number) {
    if (phase !== "frage" || aktuelleAntwort !== null) return;
    setAntworten((bisher) => {
      if (bisher[frageIndex] !== null) return bisher;
      const neu = [...bisher];
      neu[frageIndex] = index;
      return neu;
    });
  }

  function handleNext() {
    if (phase !== "frage" || aktuelleAntwort === null) return;

    if (frageIndex < QUIZ_LENGTH - 1) {
      setFrageIndex(frageIndex + 1);
      scrollZumSpiel();
      return;
    }

    // Letzte Frage: Ergebnis einmalig berechnen und speichern.
    if (abgeschlossenRef.current) return;
    abgeschlossenRef.current = true;

    const auswertung = evaluateQuiz(quizQuestions, antworten);
    const bisherigerBestwert = useProgressStore.getState().quizBestScore;
    const neuerBestwert =
      bisherigerBestwert === null || auswertung.score > bisherigerBestwert;

    recordQuizResult(auswertung.score, QUIZ_LENGTH);
    setErgebnis({ auswertung, neuerBestwert });
    setPhase("ergebnis");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function setzeZurueck() {
    abgeschlossenRef.current = false;
    setAbbruchOffen(false);
    setAntworten(quizQuestions.map(() => null));
    setFrageIndex(0);
    setErgebnis(null);
  }

  function bestaetigeAbbruch() {
    setzeZurueck();
    setPhase("start");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function zurueckZurStartansicht() {
    setzeZurueck();
    setPhase("start");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  if (!hydrated) {
    return <QuizSkeleton />;
  }

  if (phase === "frage" && aktuelleFrage) {
    return (
      <>
        <div
          ref={spielRef}
          className="mx-auto w-full max-w-3xl scroll-mt-24 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          <header className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Quiz
            </h1>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAbbruchOffen(true)}
              className="-mr-2 shrink-0 text-muted-foreground hover:text-foreground"
              data-testid="quiz-cancel"
            >
              <X aria-hidden="true" />
              Abbrechen
            </Button>
          </header>

          <Card className="mt-4 p-5 shadow-card sm:p-7">
            <QuizQuestion
              frage={aktuelleFrage.frage}
              optionen={aktuelleFrage.optionen}
              korrekt={aktuelleFrage.korrekt}
              erklaerung={aktuelleFrage.erklaerung}
              ausgewaehlt={aktuelleAntwort}
              onSelect={handleSelect}
              frageNummer={frageIndex + 1}
              gesamt={QUIZ_LENGTH}
              kategorie={aktuelleFrage.kategorie}
              variante="quiz"
            />

            <div className="mt-5 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                {aktuelleAntwort === null
                  ? "Wähle eine Antwort. Danach bekommst du sofort die Erklärung – ändern kannst du deine Auswahl nicht mehr."
                  : istLetzteFrage
                    ? "Du hast alle Fragen beantwortet. Klicke auf „Ergebnis ansehen“, um deine Auswertung zu sehen."
                    : "Deine Antwort ist gespeichert. Lies die Erklärung und gehe dann zur nächsten Frage."}
              </p>
              {aktuelleAntwort !== null ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  data-testid="quiz-next"
                  className="w-full shrink-0 sm:w-auto"
                >
                  {istLetzteFrage ? "Ergebnis ansehen" : "Nächste Frage"}
                  <ArrowRight aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          </Card>

          <p className="mt-4 text-center text-xs text-muted-foreground">
            Nimm dir Zeit – es gibt kein Zeitlimit.
          </p>
        </div>

        <Dialog open={abbruchOffen} onOpenChange={setAbbruchOffen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Quiz abbrechen?</DialogTitle>
              <DialogDescription>
                Dein laufender Versuch wird nicht gespeichert. Dein Bestwert
                bleibt erhalten. Du kannst jederzeit ein neues Quiz starten.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAbbruchOffen(false)}
              >
                Weiter quizzen
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={bestaetigeAbbruch}
              >
                Quiz abbrechen
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  if (phase === "ergebnis" && ergebnis) {
    return (
      <QuizResult
        auswertung={ergebnis.auswertung}
        bestScore={bestScore}
        neuerBestwert={ergebnis.neuerBestwert}
        onRestart={starteQuiz}
        onBackToStart={zurueckZurStartansicht}
      />
    );
  }

  return (
    <QuizStart
      bestScore={bestScore}
      attempts={attempts}
      categories={QUIZ_CATEGORIES}
      totalQuestions={QUIZ_LENGTH}
      onStart={starteQuiz}
    />
  );
}
