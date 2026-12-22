import test from "node:test";
import assert from "node:assert/strict";

import {
  etfs,
  getGlossaryEntry,
  getRelatedGlossary,
  glossaryEntries,
  lessonModules,
  lessons,
  quizQuestions,
  stocks,
} from "@/lib/content";
import type { Etf, GlossaryEntry, QuizQuestion } from "@/lib/types";

const GLOSSARY_KATEGORIEN = [
  "Grundlagen",
  "Börse & Handel",
  "ETFs & Fonds",
  "Risiko",
  "Sparen & Anlegen",
];

const QUIZ_KATEGORIEN = [
  "Börse Basics",
  "Aktien",
  "ETFs",
  "Fonds",
  "Risiko & Diversifikation",
];

function countWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function countSentences(text: string) {
  return (text.match(/[^.!?]+[.!?]+/g) ?? []).length;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

test("ETFs: genau 15 realistische Beispieldatensätze mit allen Pflichtfeldern", () => {
  assert.equal(etfs.length, 15);
  assert.equal(new Set(etfs.map((etf) => etf.id)).size, 15);
  assert.equal(new Set(etfs.map((etf) => etf.isin)).size, 15);
  assert.equal(new Set(etfs.map((etf) => etf.wkn)).size, 15);

  for (const etf of etfs) {
    assert.match(etf.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(isNonEmptyString(etf.name));
    assert.ok(isNonEmptyString(etf.anbieter));
    assert.ok(isNonEmptyString(etf.isin));
    assert.ok(isNonEmptyString(etf.wkn));
    assert.ok(etf.ter >= 0.05 && etf.ter <= 0.75, `${etf.name}: TER`);
    assert.ok(
      etf.fondsvolumen_mio >= 500 && etf.fondsvolumen_mio <= 80000,
      `${etf.name}: Fondsvolumen`,
    );
    assert.ok(etf.alter_jahre >= 1 && etf.alter_jahre <= 40);
    assert.ok(["physisch", "synthetisch"].includes(etf.replikation));
    assert.ok(["thesaurierend", "ausschuettend"].includes(etf.ausschuettung));
    assert.ok(isNonEmptyString(etf.region));
    assert.ok(isNonEmptyString(etf.sektor));
    assert.equal(typeof etf.nachhaltig, "boolean");
    assert.equal(typeof etf.sparplanfaehig, "boolean");
    assert.ok(["EUR", "USD"].includes(etf.waehrung));
    assert.ok(Number.isInteger(etf.risiko) && etf.risiko >= 1 && etf.risiko <= 5);
    assert.ok(Number.isFinite(etf.rendite_5j_pa));
    assert.ok(etf.tracking_difference >= 0 && etf.tracking_difference <= 1);
    assert.ok(isNonEmptyString(etf.beschreibung));
    assert.ok(countSentences(etf.beschreibung) >= 2);
  }
});

test("ETFs: geforderte Beispiele, Anleihen und Nachhaltigkeit sind abgedeckt", () => {
  const namen = etfs.map((etf) => etf.name).join(" | ");
  for (const musst of [
    "MSCI World",
    "MSCI ACWI",
    "S&P 500",
    "STOXX Europe 600",
    "DAX",
    "Emerging Markets",
    "Nasdaq-100",
    "Global Aggregate Bond",
    "MSCI World SRI",
    "FTSE All-World",
  ]) {
    assert.ok(namen.includes(musst), `Beispiel fehlt: ${musst}`);
  }

  const msciWorld = etfs.filter(
    (etf) => /MSCI World/i.test(etf.name) && !/SRI/i.test(etf.name),
  );
  assert.ok(msciWorld.length >= 2, "MSCI World von iShares und SPDR erwartet");
  assert.ok(
    msciWorld.some((etf) => etf.anbieter === "iShares") &&
      msciWorld.some((etf) => etf.anbieter === "SPDR"),
  );

  const anleihen = etfs.filter((etf) => etf.sektor === "Anleihen");
  assert.equal(anleihen.length, 5);
  assert.ok(anleihen.every((etf) => etf.risiko <= 2));

  const nachhaltige = etfs.filter((etf) => etf.nachhaltig);
  assert.equal(nachhaltige.length, 2);
  assert.ok(nachhaltige.some((etf) => /MSCI World SRI/i.test(etf.name)));
  assert.ok(nachhaltige.some((etf) => etf.sektor === "Anleihen"));
});

test("Lexikon: 30 vollständige Begriffe mit gültigen Verweisen", () => {
  assert.equal(glossaryEntries.length, 30);
  assert.equal(new Set(glossaryEntries.map((entry) => entry.slug)).size, 30);
  assert.equal(new Set(glossaryEntries.map((entry) => entry.begriff)).size, 30);

  for (const entry of glossaryEntries as GlossaryEntry[]) {
    assert.match(entry.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(isNonEmptyString(entry.begriff));
    assert.ok(
      GLOSSARY_KATEGORIEN.includes(entry.kategorie),
      `${entry.begriff}: unbekannte Kategorie ${entry.kategorie}`,
    );
    assert.ok(isNonEmptyString(entry.kurz));
    assert.equal(
      countSentences(entry.kurz),
      1,
      `${entry.begriff}: kurz muss genau ein Satz sein`,
    );
    const langSatzzahl = countSentences(entry.lang);
    assert.ok(
      langSatzzahl >= 3 && langSatzzahl <= 5,
      `${entry.begriff}: lang muss 3–5 Sätze haben (ist ${langSatzzahl})`,
    );
    assert.ok(isNonEmptyString(entry.beispiel));
    assert.ok(isNonEmptyString(entry.stolperfalle));
    assert.ok(Array.isArray(entry.verwandt));
    assert.ok(
      entry.verwandt.length >= 2 && entry.verwandt.length <= 4,
      `${entry.begriff}: 2–4 verwandte Begriffe erwartet`,
    );
    for (const slug of entry.verwandt) {
      assert.ok(
        getGlossaryEntry(slug),
        `${entry.begriff}: verwandter Begriff fehlt (${slug})`,
      );
      assert.notEqual(slug, entry.slug, `${entry.begriff}: verweist auf sich selbst`);
    }
    assert.ok(
      getRelatedGlossary(entry).length === entry.verwandt.length,
      `${entry.begriff}: verwandte Begriffe nicht vollständig auflösbar`,
    );
  }
});

test("Lernbereich: 5 Module, 15 Lektionen, 200–400 Wörter pro Lektion", () => {
  assert.equal(lessonModules.length, 5);
  assert.deepEqual(
    lessonModules.map((modul) => modul.titel),
    ["Börse Basics", "Aktien", "ETFs", "Fonds", "Risiko & Diversifikation"],
  );
  assert.equal(lessons.length, 15);
  assert.equal(new Set(lessons.map((lektion) => lektion.id)).size, 15);

  const wortzahlen: number[] = [];
  for (const modul of lessonModules) {
    assert.match(modul.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(isNonEmptyString(modul.beschreibung));
    assert.ok(
      modul.lektionen.length >= 3 && modul.lektionen.length <= 4,
      `${modul.titel}: 3–4 Lektionen erwartet`,
    );

    for (const lektion of modul.lektionen) {
      const wörter = countWords(lektion.text);
      wortzahlen.push(wörter);
      assert.ok(
        wörter >= 200 && wörter <= 400,
        `${lektion.id}: ${wörter} Wörter (200–400 erwartet)`,
      );
      assert.ok(isNonEmptyString(lektion.titel));
      assert.ok(isNonEmptyString(lektion.merksatz));
      assert.ok(lektion.dauer_min >= 3 && lektion.dauer_min <= 15);
      assert.ok(lektion.mini_quiz.optionen.length === 4);
      assert.ok(
        Number.isInteger(lektion.mini_quiz.korrekt) &&
          lektion.mini_quiz.korrekt >= 0 &&
          lektion.mini_quiz.korrekt <= 3,
      );
      assert.ok(isNonEmptyString(lektion.mini_quiz.erklaerung));
      assert.ok(lektion.mini_quiz.optionen.every(isNonEmptyString));
      assert.ok(Array.isArray(lektion.begriffe));
      assert.ok(lektion.begriffe.length >= 2);
      for (const slug of lektion.begriffe) {
        assert.ok(
          getGlossaryEntry(slug),
          `${lektion.id}: Lexikon-Begriff fehlt (${slug})`,
        );
      }
    }
  }

  assert.equal(wortzahlen.length, 15);
  assert.ok(Math.min(...wortzahlen) >= 200);
  assert.ok(Math.max(...wortzahlen) <= 400);
});

test("Quiz: 20 eindeutige Fragen, 4 pro Kategorie, gültige Antwortindizes", () => {
  assert.equal(quizQuestions.length, 20);
  assert.equal(new Set(quizQuestions.map((frage) => frage.id)).size, 20);
  assert.equal(new Set(quizQuestions.map((frage) => frage.frage)).size, 20);

  for (const kategorie of QUIZ_KATEGORIEN) {
    const fragen = quizQuestions.filter((frage) => frage.kategorie === kategorie);
    assert.equal(fragen.length, 4, `${kategorie}: 4 Fragen erwartet`);
  }

  for (const frage of quizQuestions as QuizQuestion[]) {
    assert.ok(QUIZ_KATEGORIEN.includes(frage.kategorie));
    assert.ok(isNonEmptyString(frage.frage));
    assert.ok(frage.frage.endsWith("?"));
    assert.equal(frage.optionen.length, 4);
    assert.equal(new Set(frage.optionen).size, 4);
    assert.ok(frage.optionen.every(isNonEmptyString));
    assert.ok(Number.isInteger(frage.korrekt));
    assert.ok(frage.korrekt >= 0 && frage.korrekt <= 3);
    assert.ok(isNonEmptyString(frage.erklaerung));
    assert.ok(countSentences(frage.erklaerung) >= 2);
  }

  const korrekteIndizes = new Set(quizQuestions.map((frage) => frage.korrekt));
  assert.ok(korrekteIndizes.size >= 3, "Antwortpositionen sollen variieren");
});

test("Aktien: 5 minimale Datensätze für Phase 2", () => {
  assert.equal(stocks.length, 5);
  assert.equal(new Set(stocks.map((stock) => stock.id)).size, 5);
  for (const stock of stocks) {
    assert.ok(isNonEmptyString(stock.name));
    assert.ok(isNonEmptyString(stock.ticker));
    assert.ok(isNonEmptyString(stock.isin));
    assert.ok(isNonEmptyString(stock.wkn));
    assert.ok(isNonEmptyString(stock.sektor));
    assert.ok(isNonEmptyString(stock.land));
    assert.ok(["EUR", "USD"].includes(stock.waehrung));
  }
});

test("Alle ETF-IDs und Lexikon-Slugs sind URL-tauglich", () => {
  for (const etf of etfs as Etf[]) {
    assert.equal(encodeURIComponent(etf.id), etf.id);
  }
  for (const entry of glossaryEntries) {
    assert.equal(encodeURIComponent(entry.slug), entry.slug);
  }
});

