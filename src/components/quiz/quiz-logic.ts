import type { QuizQuestion } from "@/lib/types";

/**
 * Reine Auswertungslogik für das Quiz. Ohne React und ohne Store-Zugriff,
 * damit die Punktzahl, die Kategorie-Auswertung und das Review in Tests
 * unabhängig vom UI geprüft werden können.
 */

export interface QuizCategoryInfo {
  kategorie: string;
  anzahl: number;
}

/** Kategorien in der Reihenfolge, in der sie in den Fragen vorkommen. */
export function getQuizCategoryInfo(
  questions: readonly QuizQuestion[],
): QuizCategoryInfo[] {
  const zaehler = new Map<string, number>();
  for (const frage of questions) {
    zaehler.set(frage.kategorie, (zaehler.get(frage.kategorie) ?? 0) + 1);
  }
  return Array.from(zaehler, ([kategorie, anzahl]) => ({
    kategorie,
    anzahl,
  }));
}

export interface QuizCategoryResult {
  kategorie: string;
  richtig: number;
  gesamt: number;
  percent: number;
}

export interface QuizReviewItem {
  /** 1-basierte Position der Frage im ursprünglichen Quiz. */
  frageNummer: number;
  frage: string;
  kategorie: string;
  /** Text der gewählten Antwort; null, wenn die Frage offen blieb. */
  deineAntwort: string | null;
  deineAntwortIndex: number | null;
  richtigeAntwort: string;
  richtigeAntwortIndex: number;
  erklaerung: string;
}

export interface QuizFeedback {
  titel: string;
  text: string;
}

export interface QuizEvaluation {
  score: number;
  total: number;
  /** Gerundeter Anteil richtiger Antworten in Prozent (0 bis 100). */
  percent: number;
  richtig: number;
  falsch: number;
  /** Fragen ohne gültige Antwort (im normalen Ablauf immer 0). */
  offen: number;
  perfekt: boolean;
  kategorien: QuizCategoryResult[];
  /** Nur die nicht richtig beantworteten Fragen, in Quiz-Reihenfolge. */
  falscheAntworten: QuizReviewItem[];
  feedback: QuizFeedback;
}

function prozent(teil: number, gesamt: number): number {
  return gesamt === 0 ? 0 : Math.round((teil / gesamt) * 100);
}

/** Ermutigende Rückmeldung, abgestuft nach Anteil richtiger Antworten. */
export function getQuizFeedback(score: number, total: number): QuizFeedback {
  const anteil = prozent(score, total);

  if (total > 0 && score === total) {
    return {
      titel: "Perfekt – Glückwunsch!",
      text: `Du hast alle ${total} Fragen richtig beantwortet. Du kennst die wichtigsten Grundlagen rund um Börse, Aktien, ETFs, Fonds und Risiko.`,
    };
  }
  if (anteil >= 80) {
    return {
      titel: "Sehr stark!",
      text: `Du hast ${score} von ${total} Fragen richtig beantwortet. Nur wenige Themen musst du noch auffrischen.`,
    };
  }
  if (anteil >= 60) {
    return {
      titel: "Gut gemacht!",
      text: `Du hast ${score} von ${total} Fragen richtig beantwortet. Die Auswertung unten zeigt dir, wo du noch nachschauen kannst.`,
    };
  }
  if (anteil >= 40) {
    return {
      titel: "Schon ganz ordentlich!",
      text: `Du hast ${score} von ${total} Fragen richtig beantwortet. Einige Grundlagen sitzen schon. Schau dir die falschen Antworten unten an und wiederhole bei Bedarf die passenden Lektionen.`,
    };
  }
  return {
    titel: "Guter Anfang – bleib dran!",
    text: `Du hast ${score} von ${total} Fragen richtig beantwortet. Schau dir die Erklärungen unten an. Im Lernbereich kannst du die Themen in deinem Tempo wiederholen.`,
  };
}

/**
 * Wertet die Antworten aus.
 * `antworten[i]` ist der Index der gewählten Option für `questions[i]`
 * oder null, wenn die Frage nicht beantwortet wurde. Ungültige Indizes
 * werden wie offene Fragen behandelt. Die Fragen selbst bleiben unverändert.
 */
export function evaluateQuiz(
  questions: readonly QuizQuestion[],
  antworten: readonly (number | null | undefined)[],
): QuizEvaluation {
  const total = questions.length;
  let score = 0;
  let offen = 0;
  const kategorien = new Map<string, { richtig: number; gesamt: number }>();
  const falscheAntworten: QuizReviewItem[] = [];

  questions.forEach((frage, index) => {
    const werte = kategorien.get(frage.kategorie) ?? {
      richtig: 0,
      gesamt: 0,
    };
    werte.gesamt += 1;

    const antwort = antworten[index];
    const gueltig =
      typeof antwort === "number" &&
      Number.isInteger(antwort) &&
      antwort >= 0 &&
      antwort < frage.optionen.length;

    if (gueltig && antwort === frage.korrekt) {
      score += 1;
      werte.richtig += 1;
    } else {
      if (!gueltig) offen += 1;
      falscheAntworten.push({
        frageNummer: index + 1,
        frage: frage.frage,
        kategorie: frage.kategorie,
        deineAntwort: gueltig ? (frage.optionen[antwort] ?? null) : null,
        deineAntwortIndex: gueltig ? antwort : null,
        richtigeAntwort: frage.optionen[frage.korrekt] ?? "",
        richtigeAntwortIndex: frage.korrekt,
        erklaerung: frage.erklaerung,
      });
    }

    kategorien.set(frage.kategorie, werte);
  });

  const kategorienListe: QuizCategoryResult[] = Array.from(
    kategorien,
    ([kategorie, werte]) => ({
      kategorie,
      richtig: werte.richtig,
      gesamt: werte.gesamt,
      percent: prozent(werte.richtig, werte.gesamt),
    }),
  );

  return {
    score,
    total,
    percent: prozent(score, total),
    richtig: score,
    falsch: total - score,
    offen,
    perfekt: total > 0 && score === total,
    kategorien: kategorienListe,
    falscheAntworten,
    feedback: getQuizFeedback(score, total),
  };
}
