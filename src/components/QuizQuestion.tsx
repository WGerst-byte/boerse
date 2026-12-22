"use client";

import { useId } from "react";
import { CheckCircle2, Lightbulb, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

export interface QuizQuestionProps {
  frage: string;
  optionen: string[];
  /** Index der richtigen Antwort in optionen. */
  korrekt: number;
  erklaerung: string;
  /** Vom Parent verwaltete Auswahl; null bedeutet: noch nicht beantwortet. */
  ausgewaehlt: number | null;
  onSelect: (index: number) => void;
  /** Nur im großen Quiz: Nummer der aktuellen Frage (1-basiert). */
  frageNummer?: number;
  gesamt?: number;
  /** Nur im großen Quiz: Kategorie als Badge. */
  kategorie?: string;
  variante?: "mini" | "quiz";
}

const BUCHSTABEN = ["A", "B", "C", "D"] as const;

/**
 * Kontrollierte Quizfrage für Mini-Quiz und großes Quiz.
 *
 * Die Komponente hält selbst keinen Zustand: Der Parent bestimmt mit
 * `ausgewaehlt`, ob die Frage offen oder beantwortet ist. Nach der Auswahl
 * werden alle Optionen gesperrt, die richtige Antwort grün und eine falsche
 * Auswahl rot markiert. Die Erklärung erscheint in einer ruhigen Box und
 * wird über eine dauerhaft gemountete aria-live-Region angekündigt.
 */
export function QuizQuestion({
  frage,
  optionen,
  korrekt,
  erklaerung,
  ausgewaehlt,
  onSelect,
  frageNummer,
  gesamt,
  kategorie,
  variante = "quiz",
}: QuizQuestionProps) {
  const frageId = useId();
  const istMini = variante === "mini";
  const beantwortet = ausgewaehlt !== null;
  const istRichtig = beantwortet && ausgewaehlt === korrekt;
  const hatFortschritt =
    frageNummer !== undefined && gesamt !== undefined && gesamt > 0;
  const richtigeOption = optionen[korrekt] ?? "";
  const richtigeOptionMitSatzende = /[.!?]$/.test(richtigeOption.trim())
    ? richtigeOption.trim()
    : `${richtigeOption.trim()}.`;
  const richtigerBuchstabe =
    BUCHSTABEN[korrekt] ?? String(korrekt + 1);
  const zeigtKopf = !istMini && (hatFortschritt || Boolean(kategorie));
  // Mini-Quiz steht unter einer h3-Überschrift -> h4; großes Quiz -> h2.
  const FrageUeberschrift = istMini ? "h4" : "h2";

  return (
    <div
      role="group"
      aria-labelledby={frageId}
      data-testid="quiz-question"
      data-variant={variante}
    >
      {zeigtKopf ? (
        <div className="mb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {hatFortschritt ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
                Frage {frageNummer} von {gesamt}
              </p>
            ) : (
              <span />
            )}
            {kategorie ? <Badge variant="secondary">{kategorie}</Badge> : null}
          </div>
          {hatFortschritt ? (
            <Progress
              value={(frageNummer / gesamt) * 100}
              className="mt-2.5 h-2"
              aria-label={`Fortschritt im Quiz: Frage ${frageNummer} von ${gesamt}`}
            />
          ) : null}
        </div>
      ) : null}

      <FrageUeberschrift
        id={frageId}
        className={cn(
          "text-pretty font-semibold leading-snug tracking-tight text-foreground",
          istMini ? "text-[15px] sm:text-base" : "text-lg sm:text-xl",
        )}
      >
        {frage}
      </FrageUeberschrift>

      <div
        role="group"
        aria-label="Antwortmöglichkeiten"
        className={cn("mt-4", istMini ? "space-y-2" : "space-y-2.5 sm:mt-5")}
      >
        {optionen.map((option, index) => {
          const istKorrekt = index === korrekt;
          const istGewaehlt = ausgewaehlt === index;
          const zeigeRichtig = beantwortet && istKorrekt;
          const zeigeFalsch = beantwortet && istGewaehlt && !istKorrekt;
          const buchstabe = BUCHSTABEN[index] ?? String(index + 1);
          const zustandText = zeigeRichtig
            ? " – richtige Antwort"
            : zeigeFalsch
              ? " – deine Antwort, leider falsch"
              : "";

          return (
            <button
              key={`${index}-${option}`}
              type="button"
              disabled={beantwortet}
              onClick={() => {
                if (!beantwortet) onSelect(index);
              }}
              aria-label={`Antwort ${buchstabe}: ${option}${zustandText}`}
              data-testid={`quiz-option-${index}`}
              data-state={
                zeigeRichtig ? "correct" : zeigeFalsch ? "incorrect" : "idle"
              }
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default",
                istMini ? "min-h-11 px-3 py-2.5" : "min-h-11 px-3.5 py-3",
                !beantwortet &&
                  "border-border bg-card text-foreground hover:border-blue-300 hover:bg-accent/60 dark:hover:border-blue-500/40",
                zeigeRichtig &&
                  "border-success bg-emerald-50 text-foreground ring-1 ring-success/30 dark:bg-emerald-500/10 dark:ring-emerald-400/30",
                zeigeFalsch &&
                  "border-danger bg-red-50 text-foreground ring-1 ring-danger/30 dark:bg-red-500/10 dark:ring-red-400/30",
                beantwortet &&
                  !istKorrekt &&
                  !istGewaehlt &&
                  "border-border/70 bg-card/60 text-muted-foreground opacity-60",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold",
                  zeigeRichtig && "border-success/40 bg-success text-white",
                  zeigeFalsch && "border-danger/40 bg-danger text-white",
                  !beantwortet &&
                    "border-border bg-muted text-muted-foreground",
                  beantwortet &&
                    !istKorrekt &&
                    !istGewaehlt &&
                    "border-border/70 bg-muted text-muted-foreground",
                )}
              >
                {buchstabe}
              </span>

              <span
                className={cn(
                  "min-w-0 flex-1 leading-relaxed text-foreground",
                  istMini ? "text-[13px] sm:text-sm" : "text-sm",
                )}
              >
                {option}
              </span>

              {zeigeRichtig ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-success dark:text-emerald-400"
                  aria-hidden="true"
                />
              ) : null}
              {zeigeFalsch ? (
                <XCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-danger dark:text-red-400"
                  aria-hidden="true"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Die Live-Region bleibt immer gemountet, damit Screenreader die
          Erklärung nach der Auswahl zuverlässig ansagen. */}
      <div aria-live="polite" role="status" data-testid="quiz-feedback">
        {beantwortet ? (
          <div
            className={cn(
              "mt-4 rounded-xl border p-4 sm:p-5",
              istRichtig
                ? "border-emerald-200/80 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/[0.08]"
                : "border-red-200/80 bg-red-50/70 dark:border-red-500/25 dark:bg-red-500/[0.08]",
            )}
          >
            <div className="flex items-start gap-2.5">
              {istRichtig ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-success dark:text-emerald-400"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-danger dark:text-red-400"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0">
                <p
                  className={cn(
                    "text-sm font-semibold",
                    istRichtig
                      ? "text-emerald-900 dark:text-emerald-200"
                      : "text-red-900 dark:text-red-200",
                  )}
                >
                  {istRichtig ? "Richtig!" : "Leider nicht richtig."}
                </p>
                <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                  {istRichtig
                    ? "Du hast die richtige Antwort gewählt."
                    : richtigeOption
                      ? `Richtig wäre Antwort ${richtigerBuchstabe}: ${richtigeOptionMitSatzende}`
                      : "Sieh dir die Erklärung noch einmal an."}
                </p>
              </div>
            </div>

            <div className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-border/70 bg-card/80 p-3.5">
              <Lightbulb
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Erklärung
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-foreground sm:text-sm">
                  {erklaerung}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
