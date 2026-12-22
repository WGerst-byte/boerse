import test from "node:test";
import assert from "node:assert/strict";

import { etfs, glossaryEntries, lessons, quizQuestions } from "@/lib/content";
import {
  SEARCH_TYPE_LABELS,
  SEARCH_TYPE_ORDER,
  getQueryTerms,
  getSearchItems,
  getSearchStats,
  getSearchSuggestions,
  getSynonymHint,
  normalizeSearchText,
  searchContent,
  type SearchFilter,
} from "@/lib/search";
import type { SearchItem, SearchResult, SearchType } from "@/lib/types";

const ALL_TYPES: readonly SearchType[] = ["etf", "lektion", "lexikon", "quiz"];

function ids(results: readonly SearchResult[]): string[] {
  return results.map((result) => result.item.id);
}

function assertValidItems(items: readonly SearchItem[]) {
  for (const item of items) {
    assert.ok(item.id.startsWith(`${item.type}:`), `ID-Präfix fehlt: ${item.id}`);
    assert.ok(item.titel.trim().length > 0, `Titel fehlt: ${item.id}`);
    assert.ok(item.untertitel.trim().length > 0, `Untertitel fehlt: ${item.id}`);
    assert.ok(item.auszug.trim().length > 0, `Auszug fehlt: ${item.id}`);
    assert.ok(SEARCH_TYPE_LABELS[item.type].length > 0);

    if (item.type === "etf") {
      assert.match(item.href, /^\/vergleichen\/[a-z0-9-]+$/);
      assert.match(item.untertitel, /^ETF · /);
    } else if (item.type === "lektion") {
      assert.match(item.href, /^\/lernen\/[a-z0-9-]+\?lektion=[a-z0-9-]+$/);
      assert.match(item.untertitel, /^Lektion · Modul: /);
    } else if (item.type === "lexikon") {
      assert.match(item.href, /^\/lexikon\/[a-z0-9-]+$/);
      assert.match(item.untertitel, /^Lexikon · /);
    } else {
      assert.equal(item.href, "/quiz");
      assert.match(item.untertitel, /^Quizfrage · /);
    }
  }
}

function assertOrderedUnique(results: readonly SearchResult[], context = "") {
  const resultIds = ids(results);
  assert.equal(
    new Set(resultIds).size,
    resultIds.length,
    `Doppelte Treffer${context ? ` bei ${context}` : ""}`,
  );
  assertValidItems(results.map((result) => result.item));

  for (let index = 0; index < results.length; index += 1) {
    const { score } = results[index];
    assert.equal(typeof score, "number");
    assert.ok(Number.isFinite(score), `Score ist nicht endlich: ${resultIds[index]}`);
    assert.ok(score >= 0 && score <= 1, `Score außerhalb 0..1: ${resultIds[index]}`);
    if (index > 0) {
      assert.ok(
        results[index - 1].score <= score,
        `Ergebnisse nicht nach Score sortiert${context ? ` bei ${context}` : ""}`,
      );
    }
  }
}

test("Index enthält alle 80 Inhalte: 15 ETFs, 15 Lektionen, 30 Lexikon-Begriffe, 20 Quizfragen", () => {
  const stats = getSearchStats();
  assert.deepEqual(stats, {
    total: 80,
    etf: 15,
    lektion: 15,
    lexikon: 30,
    quiz: 20,
  });
  assert.equal(stats.etf + stats.lektion + stats.lexikon + stats.quiz, stats.total);
  assert.equal(etfs.length, stats.etf);
  assert.equal(lessons.length, stats.lektion);
  assert.equal(glossaryEntries.length, stats.lexikon);
  assert.equal(quizQuestions.length, stats.quiz);

  assert.deepEqual([...SEARCH_TYPE_ORDER], [...ALL_TYPES]);
  assert.deepEqual(SEARCH_TYPE_LABELS, {
    etf: "ETF",
    lektion: "Lektion",
    lexikon: "Lexikon",
    quiz: "Quizfrage",
  });

  const all = getSearchItems();
  assert.equal(all.length, stats.total);
  assert.equal(new Set(all.map((item) => item.id)).size, stats.total);
  assertValidItems(all);

  for (const type of ALL_TYPES) {
    const items = getSearchItems(type);
    assert.equal(items.length, stats[type]);
    assert.ok(items.every((item) => item.type === type));
    assert.equal(
      all.filter((item) => item.type === type).length,
      stats[type],
    );
  }

  // getSearchStats liefert eine Kopie: Mutationen dürfen den Index nicht ändern.
  const copy = getSearchStats();
  copy.total = 0;
  assert.equal(getSearchStats().total, 80);
});

test("SearchItem-Felder: korrekte Hrefs, Untertitel, Auszüge und eindeutige IDs", () => {
  const etfItems = getSearchItems("etf");
  etfItems.forEach((item, index) => {
    const etf = etfs[index];
    assert.equal(item.id, `etf:${etf.id}`);
    assert.equal(item.titel, etf.name);
    assert.equal(item.untertitel, `ETF · ${etf.anbieter} · ${etf.region}`);
    assert.equal(item.auszug, etf.beschreibung);
    assert.equal(item.href, `/vergleichen/${etf.id}`);
  });

  for (const item of getSearchItems("lektion")) {
    const lesson = lessons.find((entry) => `lektion:${entry.id}` === item.id);
    assert.ok(lesson, `Unbekannte Lektion: ${item.id}`);
    assert.equal(item.titel, lesson.titel);
    assert.equal(item.untertitel, `Lektion · Modul: ${lesson.modulTitel}`);
    assert.equal(item.auszug, lesson.merksatz);
    assert.equal(item.href, `/lernen/${lesson.modulId}?lektion=${lesson.id}`);
  }

  for (const item of getSearchItems("lexikon")) {
    const entry = glossaryEntries.find(
      (candidate) => `lexikon:${candidate.slug}` === item.id,
    );
    assert.ok(entry, `Unbekannter Lexikon-Eintrag: ${item.id}`);
    assert.equal(item.titel, entry.begriff);
    assert.equal(item.untertitel, `Lexikon · ${entry.kategorie}`);
    assert.equal(item.auszug, entry.kurz);
    assert.equal(item.href, `/lexikon/${entry.slug}`);
  }

  for (const item of getSearchItems("quiz")) {
    const question = quizQuestions.find(
      (candidate) => `quiz:${candidate.id}` === item.id,
    );
    assert.ok(question, `Unbekannte Quizfrage: ${item.id}`);
    assert.equal(item.titel, question.frage);
    assert.equal(item.untertitel, `Quizfrage · ${question.kategorie}`);
    assert.equal(item.auszug, question.frage);
    assert.equal(item.href, "/quiz");
    // Keine Lösung und keine Erklärung im Anriss.
    assert.ok(!item.auszug.includes(question.erklaerung));
    assert.ok(!item.auszug.includes("Erklärung"));
  }
});

test("Quizfragen zeigen keine Lösung: Auszug ist die Frage", () => {
  const quizItem = getSearchItems("quiz").find(
    (item) => item.id === "quiz:quiz-09",
  );
  assert.ok(quizItem);
  assert.equal(quizItem.titel, "Was ist ein ETF?");
  assert.equal(quizItem.auszug, "Was ist ein ETF?");

  const quizResults = searchContent("Tracking Difference").filter(
    (result) => result.item.type === "quiz",
  );
  assert.ok(quizResults.length > 0, "Quizfrage zu Tracking Difference fehlt");
  for (const result of quizResults) {
    const question = quizQuestions.find(
      (candidate) => `quiz:${candidate.id}` === result.item.id,
    );
    assert.ok(question);
    assert.equal(result.item.auszug, question.frage);
    assert.ok(!result.item.auszug.includes(question.erklaerung));
  }
});

test("Leere oder nur aus Leerzeichen bestehende Anfragen liefern []", () => {
  for (const query of ["", " ", "   ", "\n\t "]) {
    assert.deepEqual(searchContent(query), []);
    for (const type of ["alle", ...ALL_TYPES] as SearchFilter[]) {
      assert.deepEqual(searchContent(query, { type }), []);
    }
  }
});

test("Tippfehler „ETV“ findet ETFs (u. a. iShares Core MSCI World)", () => {
  const results = searchContent("ETV");
  assert.ok(results.length > 0);
  assertOrderedUnique(results, "ETV");

  // Nicht jedes beliebige Wort mit „et…“ darf treffen: deutlich weniger als 80.
  assert.ok(results.length < getSearchStats().total);
  assert.ok(results.filter((result) => result.item.type === "etf").length >= 10);
  assert.ok(
    results.some((result) => result.item.id === "etf:ishares-core-msci-world"),
  );
  assert.equal(results[0].item.id, "etf:ishares-core-msci-world");
  assert.equal(results[0].item.type, "etf");
  // Auch Lexikon-Begriff und Lektion zum Thema ETF werden gefunden.
  assert.ok(results.some((result) => result.item.id === "lexikon:etf"));
  assert.ok(results.some((result) => result.item.id === "lektion:etfs-1"));
});

test("„ETF“ liefert ETF-Treffer, Lexikon-ETF und Lektion", () => {
  const results = searchContent("ETF");
  assert.ok(results.length > 0);
  assertOrderedUnique(results, "ETF");
  assert.ok(results.filter((result) => result.item.type === "etf").length >= 15);
  assert.ok(results.some((result) => result.item.id === "etf:ishares-core-msci-world"));
  assert.ok(results.some((result) => result.item.id === "lexikon:etf"));
  assert.ok(results.some((result) => result.item.id === "lektion:etfs-1"));
});

test("Synonym „Börsenfonds“ findet ETFs und liefert den Hinweis ETF", () => {
  const results = searchContent("Börsenfonds");
  assert.ok(results.length > 0);
  assertOrderedUnique(results, "Börsenfonds");

  assert.ok(results.filter((result) => result.item.type === "etf").length >= 10);
  assert.ok(results.some((result) => result.item.id === "etf:ishares-core-msci-world"));
  assert.ok(results.some((result) => result.item.id === "lexikon:etf"));
  // Die ersten Treffer sind Lexikon-ETF und ETFs – nicht Zufallstreffer.
  assert.ok(
    results
      .slice(0, 3)
      .some((result) => result.item.id === "etf:ishares-core-msci-world"),
  );

  assert.deepEqual(getSynonymHint("Börsenfonds"), {
    original: "Börsenfonds",
    kanonisch: "ETF",
  });
});

test("Deutsche Normalisierung: Umlaute, ß und Akzente", () => {
  assert.equal(normalizeSearchText("Börse"), "boerse");
  assert.equal(normalizeSearchText("Ausschüttung"), "ausschuettung");
  assert.equal(normalizeSearchText("Straße"), "strasse");
  assert.equal(normalizeSearchText("Café"), "cafe");
  assert.equal(normalizeSearchText("  Größe  "), "groesse");
  assert.deepEqual(getQueryTerms("Was ist ein ETF?"), ["etf"]);

  const boerse = searchContent("boerse");
  assert.ok(boerse.some((result) => result.item.id === "lexikon:boerse"));
  assert.ok(boerse.some((result) => result.item.id === "lektion:boerse-basics-1"));
  assert.equal(boerse[0].item.id, "lexikon:boerse");
  assert.deepEqual(ids(searchContent("Börse")), ids(boerse));
  assert.deepEqual(ids(searchContent("BOERSE")), ids(boerse));
  assertOrderedUnique(boerse, "boerse");

  const ausschuettung = searchContent("ausschuettung");
  assert.ok(
    ausschuettung.some((result) => result.item.id === "lexikon:ausschuettung"),
  );
  assert.equal(ausschuettung[0].item.id, "lexikon:ausschuettung");
  assert.deepEqual(ids(searchContent("Ausschüttung")), ids(ausschuettung));
  assertOrderedUnique(ausschuettung, "ausschuettung");

  // Auch ohne Umlaute bleiben Fachbegriffe auffindbar.
  assert.ok(
    searchContent("volatilitaet").some(
      (result) => result.item.id === "lexikon:volatilitaet",
    ),
  );
  assert.ok(
    searchContent("Volatilität").some(
      (result) => result.item.id === "lexikon:volatilitaet",
    ),
  );
  assert.ok(
    searchContent("nachhaltigkeit").some(
      (result) => result.item.id === "lexikon:nachhaltiges-investieren",
    ),
  );
});

test("Typtfilter liefert ausschließlich den gewählten Typ", () => {
  const query = "Risiko";
  const all = searchContent(query);
  assert.ok(all.length > 0);
  assertOrderedUnique(all, query);

  for (const type of ALL_TYPES) {
    const expected = all.filter((result) => result.item.type === type);
    assert.ok(expected.length > 0, `Keine Treffer für Typ ${type}`);
    const filtered = searchContent(query, { type });
    assert.ok(filtered.length > 0);
    assert.ok(filtered.every((result) => result.item.type === type));
    assert.deepEqual(ids(filtered), ids(expected));
  }

  assert.deepEqual(ids(searchContent(query, { type: "alle" })), ids(all));

  const onlyLexikon = searchContent("boerse", { type: "lexikon" });
  assert.ok(onlyLexikon.length > 0);
  assert.ok(onlyLexikon.every((result) => result.item.type === "lexikon"));
  assert.ok(onlyLexikon.some((result) => result.item.id === "lexikon:boerse"));

  const onlyEtf = searchContent("ETV", { type: "etf" });
  assert.ok(onlyEtf.length > 0);
  assert.ok(onlyEtf.every((result) => result.item.type === "etf"));
  assert.ok(onlyEtf.some((result) => result.item.id === "etf:ishares-core-msci-world"));

  const onlyQuiz = searchContent("ETF", { type: "quiz" });
  assert.ok(onlyQuiz.length > 0);
  assert.ok(onlyQuiz.every((result) => result.item.type === "quiz"));
});

test("limit begrenzt die Trefferzahl und ist stabil", () => {
  const all = searchContent("Risiko");
  assert.ok(all.length > 5);

  for (const limit of [1, 3, 10, 50, 100]) {
    const limited = searchContent("Risiko", { limit });
    assert.equal(limited.length, Math.min(limit, all.length));
    assert.deepEqual(ids(limited), ids(all.slice(0, limit)));
  }

  assert.deepEqual(searchContent("Risiko", { limit: 0 }), []);
  assert.deepEqual(searchContent("Risiko", { limit: -5 }), []);

  const etfLimited = searchContent("ETV", { type: "etf", limit: 2 });
  assert.equal(etfLimited.length, 2);
  assert.ok(etfLimited.every((result) => result.item.type === "etf"));

  assert.equal(
    searchContent("Zinseszins", { limit: 999 }).length,
    searchContent("Zinseszins").length,
  );
});

test("Synonymgruppen: weitere Fälle finden die passenden Inhalte", () => {
  // Diversifikation ↔ Streuung
  const diversifikation = searchContent("Diversifikation");
  assert.ok(
    diversifikation.some(
      (result) => result.item.id === "lektion:risiko-diversifikation-2",
    ),
  );
  assert.ok(
    diversifikation.some((result) => result.item.id === "lexikon:diversifikation"),
  );

  const risikostreuung = searchContent("Risikostreuung");
  assert.ok(
    risikostreuung.some((result) => result.item.id === "lexikon:diversifikation"),
  );
  assert.ok(
    risikostreuung.some(
      (result) => result.item.id === "lektion:risiko-diversifikation-2",
    ),
  );
  assert.deepEqual(getSynonymHint("Risikostreuung"), {
    original: "Risikostreuung",
    kanonisch: "Diversifikation",
  });

  // Geldentwertung → Inflation
  const inflation = searchContent("Geldentwertung");
  assert.ok(inflation.some((result) => result.item.id === "lexikon:inflation"));
  assert.equal(inflation[0].item.id, "lexikon:inflation");
  assert.deepEqual(getSynonymHint("Geldentwertung"), {
    original: "Geldentwertung",
    kanonisch: "Inflation",
  });

  // Indexfonds → ETF
  const indexfonds = searchContent("Indexfonds");
  assert.ok(indexfonds.filter((result) => result.item.type === "etf").length >= 10);
  assert.deepEqual(getSynonymHint("Indexfonds"), {
    original: "Indexfonds",
    kanonisch: "ETF",
  });

  // Broker → Depot
  const broker = searchContent("Broker");
  assert.ok(broker.some((result) => result.item.id === "lexikon:depot"));
  assert.deepEqual(getSynonymHint("Broker"), {
    original: "Broker",
    kanonisch: "Depot",
  });

  // Gebühren → Kosten
  const gebuehren = searchContent("Gebühren");
  assert.ok(gebuehren.some((result) => result.item.id === "lektion:fonds-3"));
  assert.ok(gebuehren.some((result) => result.item.id === "lexikon:ter"));
  assert.deepEqual(getSynonymHint("Gebühren"), {
    original: "Gebühren",
    kanonisch: "Kosten",
  });

  // Performance → Rendite
  const performance = searchContent("Performance");
  assert.ok(performance.some((result) => result.item.id === "lexikon:rendite"));
  assert.deepEqual(getSynonymHint("Performance"), {
    original: "Performance",
    kanonisch: "Rendite",
  });

  // Emerging Markets → Schwellenländer
  const emerging = searchContent("Emerging Markets");
  assert.ok(
    emerging.some((result) => result.item.id === "etf:ishares-core-msci-em-imi"),
  );
  assert.deepEqual(getSynonymHint("Emerging Markets"), {
    original: "Emerging Markets",
    kanonisch: "Schwellenländer",
  });

  // automatisch sparen → Sparplan
  const automatisch = searchContent("automatisch sparen");
  assert.ok(automatisch.some((result) => result.item.id === "lexikon:sparplan"));
  assert.deepEqual(getSynonymHint("automatisch sparen"), {
    original: "automatisch sparen",
    kanonisch: "Sparplan",
  });

  // Bond → Anleihe
  const bond = searchContent("Bond");
  assert.ok(bond.some((result) => result.item.id === "lexikon:anleihe"));
  assert.ok(bond.filter((result) => result.item.type === "etf").length >= 5);
  assert.deepEqual(getSynonymHint("Bond"), {
    original: "Bond",
    kanonisch: "Anleihe",
  });
});

test("getSynonymHint: Originalform, kanonischer Begriff und keine Fehlhinweise", () => {
  assert.deepEqual(getSynonymHint("Börsenfonds"), {
    original: "Börsenfonds",
    kanonisch: "ETF",
  });
  assert.deepEqual(getSynonymHint("Was ist ein Börsenfonds?"), {
    original: "Börsenfonds",
    kanonisch: "ETF",
  });
  assert.deepEqual(getSynonymHint("boersenfonds"), {
    original: "boersenfonds",
    kanonisch: "ETF",
  });
  assert.deepEqual(getSynonymHint("Börsenfonds,"), {
    original: "Börsenfonds",
    kanonisch: "ETF",
  });
  assert.deepEqual(getSynonymHint("Exchange Traded Fund"), {
    original: "Exchange Traded Fund",
    kanonisch: "ETF",
  });
  assert.deepEqual(getSynonymHint("Aktienkorb"), {
    original: "Aktienkorb",
    kanonisch: "ETF",
  });

  // Kanonische Begriffe und eigenständige Fachbegriffe lösen keinen Hinweis aus.
  assert.equal(getSynonymHint("ETF"), null);
  assert.equal(getSynonymHint("Diversifikation"), null);
  assert.equal(getSynonymHint("Volatilität"), null);
  assert.equal(getSynonymHint("Ausschüttung"), null);
  assert.equal(getSynonymHint("Aktie"), null);
  assert.equal(getSynonymHint("Was ist ein ETF?"), null);
  assert.equal(getSynonymHint(""), null);
  assert.equal(getSynonymHint("   "), null);
  assert.equal(getSynonymHint("xyzzy"), null);
});

test("Suchvorschläge sind stabil und liefern Treffer", () => {
  const suggestions = getSearchSuggestions();
  assert.ok(suggestions.length >= 5);
  assert.equal(new Set(suggestions).size, suggestions.length);

  for (const expected of ["ETF", "Zinseszins", "Risiko", "Sparplan", "Nachhaltigkeit"]) {
    assert.ok(suggestions.includes(expected), `Vorschlag fehlt: ${expected}`);
  }

  assert.deepEqual(getSearchSuggestions(), suggestions);
  assert.notEqual(getSearchSuggestions(), suggestions);

  for (const term of suggestions) {
    const results = searchContent(term);
    assert.ok(results.length > 0, `Vorschlag „${term}“ liefert keine Treffer`);
    assertOrderedUnique(results, term);
  }
});

test("Natürlichsprachige und mehrwortige Anfragen", () => {
  const question = searchContent("Was ist ein ETF?");
  assert.ok(question.some((result) => result.item.id === "lexikon:etf"));
  assert.ok(question.some((result) => result.item.id === "quiz:quiz-09"));
  assert.ok(question.some((result) => result.item.id === "lektion:etfs-1"));

  const auswahl = searchContent("ETFs auswählen");
  assert.equal(auswahl[0].item.id, "lektion:etfs-3");

  const risiko = searchContent("Risiko verstehen");
  assert.equal(risiko[0].item.id, "lektion:risiko-diversifikation-1");

  const sp500 = searchContent("S&P 500");
  assert.ok(sp500.some((result) => result.item.id === "etf:ishares-core-sp-500"));

  const kostenEtf = searchContent("Kosten ETF");
  assert.ok(kostenEtf.some((result) => result.item.type === "etf"));
  assert.ok(kostenEtf.some((result) => result.item.type === "lektion"));

  // ODER-Rückfall: unbekanntes Wort + bekanntes Wort liefert noch Treffer.
  const fallback = searchContent("xyzzy ETF");
  assert.ok(fallback.length > 0);
  assert.ok(fallback.some((result) => result.item.type === "etf"));
  assert.deepEqual(searchContent("xyzzy"), []);
});

test("Ergebnisse sind stabil, eindeutig, sortiert und gültig", () => {
  const queries = [
    "ETV",
    "ETF",
    "Börsenfonds",
    "Risiko",
    "Kosten",
    "boerse",
    "ausschuettung",
    "Diversifikation",
    "Geldentwertung",
    "Was kostet ein ETF?",
    "Ertrag",
    "Zinseszins",
  ];

  for (const query of queries) {
    const first = searchContent(query);
    const second = searchContent(query);
    assert.ok(first.length > 0, `Keine Treffer für ${query}`);
    assert.deepEqual(first, second, `Instabile Reihenfolge bei ${query}`);
    assertOrderedUnique(first, query);
  }

  // Auch die ungefilterte Liste ist deterministisch und eindeutig.
  assert.deepEqual(getSearchItems("alle"), getSearchItems("alle"));
  assertOrderedUnique(searchContent("ETF", { type: "etf" }), "ETF (ETFs)");
  assertOrderedUnique(searchContent("boerse", { type: "lexikon" }), "boerse (Lexikon)");
});
