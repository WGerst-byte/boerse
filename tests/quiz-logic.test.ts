import test from "node:test";
import assert from "node:assert/strict";

import {
  evaluateQuiz,
  getQuizCategoryInfo,
  getQuizFeedback,
} from "@/components/quiz/quiz-logic";
import { quizQuestions } from "@/lib/content";

const KATEGORIEN = [
  "Börse Basics",
  "Aktien",
  "ETFs",
  "Fonds",
  "Risiko & Diversifikation",
];

function richtigeAntworten(): number[] {
  return quizQuestions.map((frage) => frage.korrekt);
}

function falscheAntworten(): number[] {
  return quizQuestions.map(
    (frage) => (frage.korrekt + 1) % frage.optionen.length,
  );
}

test("Quiz-Kategorien: 5 Gebiete mit je 4 Fragen in Datenreihenfolge", () => {
  const info = getQuizCategoryInfo(quizQuestions);
  assert.deepEqual(
    info.map((eintrag) => eintrag.kategorie),
    KATEGORIEN,
  );
  assert.ok(info.every((eintrag) => eintrag.anzahl === 4));
  assert.equal(
    info.reduce((summe, eintrag) => summe + eintrag.anzahl, 0),
    20,
  );
});

test("Perfektes Ergebnis: 20/20, 100 %, Glückwunsch, keine Review-Einträge", () => {
  const auswertung = evaluateQuiz(quizQuestions, richtigeAntworten());

  assert.equal(auswertung.score, 20);
  assert.equal(auswertung.total, 20);
  assert.equal(auswertung.percent, 100);
  assert.equal(auswertung.perfekt, true);
  assert.equal(auswertung.falsch, 0);
  assert.equal(auswertung.offen, 0);
  assert.equal(auswertung.falscheAntworten.length, 0);
  assert.equal(auswertung.kategorien.length, 5);
  assert.ok(
    auswertung.kategorien.every(
      (eintrag) =>
        eintrag.richtig === 4 &&
        eintrag.gesamt === 4 &&
        eintrag.percent === 100,
    ),
  );
  assert.match(auswertung.feedback.titel, /Perfekt/);
  assert.match(auswertung.feedback.titel, /Glückwunsch/);
  assert.ok(auswertung.feedback.text.includes("alle 20 Fragen"));
});

test("Alles falsch: 0/20 und jede Frage im Review mit beiden Antworten", () => {
  const antworten = falscheAntworten();
  const auswertung = evaluateQuiz(quizQuestions, antworten);

  assert.equal(auswertung.score, 0);
  assert.equal(auswertung.percent, 0);
  assert.equal(auswertung.perfekt, false);
  assert.equal(auswertung.falscheAntworten.length, 20);
  assert.ok(
    auswertung.kategorien.every(
      (eintrag) => eintrag.richtig === 0 && eintrag.gesamt === 4,
    ),
  );

  quizQuestions.forEach((frage, index) => {
    const review = auswertung.falscheAntworten[index];
    assert.equal(review.frageNummer, index + 1);
    assert.equal(review.frage, frage.frage);
    assert.equal(review.kategorie, frage.kategorie);
    assert.equal(review.deineAntwortIndex, antworten[index]);
    assert.equal(review.deineAntwort, frage.optionen[antworten[index]]);
    assert.equal(review.richtigeAntwortIndex, frage.korrekt);
    assert.equal(review.richtigeAntwort, frage.optionen[frage.korrekt]);
    assert.equal(review.erklaerung, frage.erklaerung);
  });
});

test("Gemischt: 10/20, Kategorien einzeln, Review nur für falsche Fragen", () => {
  // Fragen 1–10 richtig, 11–20 falsch.
  const antworten = quizQuestions.map((frage, index) =>
    index < 10
      ? frage.korrekt
      : (frage.korrekt + 1) % frage.optionen.length,
  );
  const auswertung = evaluateQuiz(quizQuestions, antworten);

  assert.equal(auswertung.score, 10);
  assert.equal(auswertung.percent, 50);
  assert.equal(auswertung.perfekt, false);
  assert.equal(auswertung.falsch, 10);
  assert.equal(auswertung.falscheAntworten.length, 10);
  assert.deepEqual(
    auswertung.falscheAntworten.map((eintrag) => eintrag.frageNummer),
    [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
  );
  assert.deepEqual(
    auswertung.kategorien.map((eintrag) => [
      eintrag.kategorie,
      eintrag.richtig,
      eintrag.gesamt,
    ]),
    [
      ["Börse Basics", 4, 4],
      ["Aktien", 4, 4],
      ["ETFs", 2, 4],
      ["Fonds", 0, 4],
      ["Risiko & Diversifikation", 0, 4],
    ],
  );
  assert.ok(auswertung.feedback.text.includes("10 von 20"));
});

test("Unbeantwortete oder ungültige Antworten zählen als nicht richtig", () => {
  const antworten: (number | null)[] = quizQuestions.map(() => null);
  antworten[0] = quizQuestions[0].korrekt;
  antworten[1] = 99; // ungültiger Optionsindex

  const auswertung = evaluateQuiz(quizQuestions, antworten);
  assert.equal(auswertung.score, 1);
  assert.equal(auswertung.offen, 19);
  assert.equal(auswertung.falscheAntworten.length, 19);
  assert.equal(auswertung.falscheAntworten[0].frageNummer, 2);
  assert.equal(auswertung.falscheAntworten[0].deineAntwort, null);
  assert.equal(auswertung.falscheAntworten[0].deineAntwortIndex, null);
  assert.equal(
    auswertung.falscheAntworten[0].richtigeAntwort,
    quizQuestions[1].optionen[quizQuestions[1].korrekt],
  );
});

test("Rückmeldung nach Prozentbändern", () => {
  assert.match(getQuizFeedback(20, 20).titel, /Perfekt/);
  assert.equal(getQuizFeedback(16, 20).titel, "Sehr stark!");
  assert.equal(getQuizFeedback(15, 20).titel, "Gut gemacht!");
  assert.equal(getQuizFeedback(12, 20).titel, "Gut gemacht!");
  assert.equal(getQuizFeedback(8, 20).titel, "Schon ganz ordentlich!");
  assert.equal(getQuizFeedback(7, 20).titel, "Guter Anfang – bleib dran!");
  assert.equal(getQuizFeedback(0, 20).titel, "Guter Anfang – bleib dran!");
});

test("Auswertung verändert die Fragen nicht und kommt mit leeren Listen klar", () => {
  const vorher = JSON.stringify(quizQuestions);
  evaluateQuiz(quizQuestions, richtigeAntworten());
  evaluateQuiz(quizQuestions, falscheAntworten());
  assert.equal(JSON.stringify(quizQuestions), vorher);

  const leer = evaluateQuiz([], []);
  assert.equal(leer.score, 0);
  assert.equal(leer.total, 0);
  assert.equal(leer.percent, 0);
  assert.equal(leer.perfekt, false);
  assert.deepEqual(leer.kategorien, []);
  assert.deepEqual(leer.falscheAntworten, []);
  assert.equal(getQuizCategoryInfo([]).length, 0);
});
