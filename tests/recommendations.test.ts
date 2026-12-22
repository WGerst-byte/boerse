import test from "node:test";
import assert from "node:assert/strict";

import {
  describeRecommendationLogic,
  getRecommendations,
} from "@/lib/recommendations";
import type { Etf, InvestorProfile } from "@/lib/types";

function createProfile(
  overrides: Partial<InvestorProfile> = {},
): InvestorProfile {
  return {
    vorwissen: "anfaenger",
    ziel: "vermoegen",
    horizont: "mittel",
    risiko: "mittel",
    prioritaeten: [],
    sparplan: 150,
    erstelltAm: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

function assertValidRecommendations(recs: ReturnType<typeof getRecommendations>) {
  assert.equal(recs.length, 5);
  assert.equal(new Set(recs.map((rec) => rec.etf.id)).size, 5);
  for (const rec of recs) {
    assert.ok(rec.grund.length > 20, `Begründung zu kurz: ${rec.etf.name}`);
    assert.ok(rec.grund.endsWith("."), `Begründung endet nicht mit Punkt: ${rec.grund}`);
    assert.equal(
      (rec.grund.match(/[.!?](?:\s|$)/g) ?? []).length,
      1,
      `Begründung muss genau ein Satz sein: ${rec.grund}`,
    );
    assert.ok(Number.isFinite(rec.score));
  }
}

test("Niedriges Risiko: ausschließlich Anleihen-ETFs mit Risikostufe ≤ 2, fünf Treffer", () => {
  const recs = getRecommendations(
    createProfile({ risiko: "niedrig", ziel: "altersvorsorge", horizont: "lang" }),
  );
  assertValidRecommendations(recs);
  for (const rec of recs) {
    assert.ok(rec.etf.risiko <= 2, `${rec.etf.name} hat Risiko ${rec.etf.risiko}`);
    assert.equal(rec.etf.sektor, "Anleihen", `${rec.etf.name} ist keine Anleihe`);
  }
  assert.ok(recs.every((rec) => /Anleihen|Risikostufe/.test(rec.grund)));
});

test("Nachhaltigkeit: nachhaltige ETFs werden an die Spitze gehoben", () => {
  const baseline = getRecommendations(
    createProfile({ horizont: "lang", ziel: "vermoegen" }),
  );
  const nachhaltig = getRecommendations(
    createProfile({
      horizont: "lang",
      ziel: "vermoegen",
      prioritaeten: ["nachhaltigkeit"],
    }),
  );
  assertValidRecommendations(nachhaltig);
  assert.equal(nachhaltig[0].etf.nachhaltig, true);
  assert.match(nachhaltig[0].etf.name, /SRI|Green Bond/i);
  assert.match(nachhaltig[0].grund, /Nachhaltig/i);
  assert.notEqual(
    baseline.map((rec) => rec.etf.id).join(","),
    nachhaltig.map((rec) => rec.etf.id).join(","),
  );
  assert.ok(
    nachhaltig.filter((rec) => rec.etf.nachhaltig).length >=
      baseline.filter((rec) => rec.etf.nachhaltig).length,
  );
});

test("Nachhaltigkeitsziel wirkt auch ohne Priorität", () => {
  const recs = getRecommendations(
    createProfile({ ziel: "nachhaltig", prioritaeten: [], risiko: "mittel" }),
  );
  assertValidRecommendations(recs);
  assert.equal(recs[0].etf.nachhaltig, true);
});

test("Geringe Kosten: günstige ETFs unter 0,25 % TER werden geboostet", () => {
  const baseline = getRecommendations(
    createProfile({ horizont: "mittel", ziel: "vermoegen" }),
  );
  const kosten = getRecommendations(
    createProfile({
      horizont: "mittel",
      ziel: "vermoegen",
      prioritaeten: ["kosten"],
    }),
  );
  assertValidRecommendations(kosten);
  assert.ok(kosten[0].etf.ter < 0.25, "Top-Empfehlung muss günstig sein");
  assert.equal(kosten[0].etf.ter, 0.07);
  assert.match(kosten[0].grund, /Kosten/i);
  const durchschnitt = (recs: typeof baseline) =>
    recs.reduce((sum, rec) => sum + rec.etf.ter, 0) / recs.length;
  assert.ok(
    durchschnitt(kosten) < durchschnitt(baseline),
    "Kostenpriorität soll die Top 5 im Schnitt günstiger machen",
  );
  assert.notEqual(
    baseline.map((rec) => rec.etf.id).join(","),
    kosten.map((rec) => rec.etf.id).join(","),
  );
});

test("Horizont 10+ Jahre: historische Rendite wird stärker gewichtet", () => {
  const kurz = getRecommendations(
    createProfile({ horizont: "kurz", risiko: "hoch", ziel: "vermoegen" }),
  );
  const lang = getRecommendations(
    createProfile({ horizont: "lang", risiko: "hoch", ziel: "vermoegen" }),
  );
  assertValidRecommendations(kurz);
  assertValidRecommendations(lang);
  assert.notEqual(
    kurz.map((rec) => rec.etf.id).join(","),
    lang.map((rec) => rec.etf.id).join(","),
  );

  const topLang = lang[0].etf;
  assert.ok(
    topLang.rendite_5j_pa >= 11.9 || topLang.id === "spdr-msci-world",
    `Langfrist-Top sollte renditestark sein: ${topLang.name}`,
  );
  assert.match(lang[0].grund, /Anlagehorizont|Wertentwicklung/i);
});

test("Ausschüttungen und Dividenden: ausschüttende ETFs gewinnen sichtbar", () => {
  const recs = getRecommendations(
    createProfile({
      horizont: "mittel",
      risiko: "mittel",
      ziel: "dividenden",
      prioritaeten: ["ausschuettungen"],
    }),
  );
  assertValidRecommendations(recs);
  assert.equal(recs[0].etf.ausschuettung, "ausschuettend");
  assert.ok(
    recs.slice(0, 3).every((rec) => rec.etf.ausschuettung === "ausschuettend"),
  );
  assert.match(recs[0].grund, /Ausschüttung|aus/i);
});

test("Breite Streuung: weltweite Aktien-ETFs rücken nach vorn", () => {
  const recs = getRecommendations(
    createProfile({
      horizont: "lang",
      risiko: "mittel",
      ziel: "breite_streuung",
      prioritaeten: ["weltweit"],
    }),
  );
  assertValidRecommendations(recs);
  const top = recs[0].etf;
  assert.equal(top.sektor, "Breit gestreut");
  assert.ok(top.region.startsWith("Welt"));
  assert.ok(
    recs.slice(0, 4).every((rec) => rec.etf.region.startsWith("Welt")),
    "Die besten vier sollten weltweit streuen",
  );
});

test("Schwellenländer-Priorität hebt Emerging-Markets-ETFs an", () => {
  const baseline = getRecommendations(
    createProfile({ risiko: "hoch", horizont: "lang", ziel: "vermoegen" }),
  );
  const em = getRecommendations(
    createProfile({
      risiko: "hoch",
      horizont: "lang",
      ziel: "vermoegen",
      prioritaeten: ["schwellenlaender"],
    }),
  );
  assertValidRecommendations(em);
  const emRec = em.find((rec) => rec.etf.region.includes("Schwellenländer"));
  assert.ok(emRec, "Ein Schwellenländer-ETF sollte in den Top 5 sein");
  const baselineRank = baseline.findIndex((rec) =>
    rec.etf.region.includes("Schwellenländer"),
  );
  const emRank = em.findIndex((rec) =>
    rec.etf.region.includes("Schwellenländer"),
  );
  assert.ok(
    baselineRank === -1 || emRank < baselineRank,
    "Schwellenländer-ETF soll durch die Priorität besser ranken",
  );
  assert.match(emRec!.grund, /Schwellenländer/i);
});

test("Unterschiedliche Profile erzeugen sichtbar unterschiedliche Empfehlungen", () => {
  const konservativ = getRecommendations(
    createProfile({ risiko: "niedrig", ziel: "altersvorsorge", horizont: "lang" }),
  );
  const wachstum = getRecommendations(
    createProfile({ risiko: "hoch", ziel: "vermoegen", horizont: "lang" }),
  );
  const nachhaltig = getRecommendations(
    createProfile({ risiko: "mittel", ziel: "nachhaltig", horizont: "lang" }),
  );
  assert.notDeepEqual(
    konservativ.map((rec) => rec.etf.id),
    wachstum.map((rec) => rec.etf.id),
  );
  assert.notDeepEqual(
    wachstum.map((rec) => rec.etf.id),
    nachhaltig.map((rec) => rec.etf.id),
  );
  assert.equal(konservativ[0].etf.sektor, "Anleihen");
});

test("Empfehlungen sind deterministisch und bleiben bei < 5 Kandidaten stabil", () => {
  const profile = createProfile({ prioritaeten: ["nachhaltigkeit", "kosten"] });
  const a = getRecommendations(profile);
  const b = getRecommendations(profile);
  assert.deepEqual(a, b);
  assert.equal(a.length, 5);

  // Zweimalige Priorität wird dedupliziert.
  const doppelt = getRecommendations(
    createProfile({ prioritaeten: ["kosten", "kosten"] }),
  );
  const einfach = getRecommendations(
    createProfile({ prioritaeten: ["kosten"] }),
  );
  assert.deepEqual(doppelt, einfach);
});

test("Die Logikbeschreibung erklärt das Profil in einfachen Sätzen", () => {
  const regeln = describeRecommendationLogic(
    createProfile({
      risiko: "niedrig",
      horizont: "lang",
      ziel: "altersvorsorge",
      prioritaeten: ["kosten", "nachhaltigkeit"],
    }),
  );
  assert.ok(regeln.length >= 4);
  assert.ok(regeln.some((regel) => /Niedriges Risiko/.test(regel)));
  assert.ok(regeln.some((regel) => /Nachhaltigkeit/.test(regel)));
  assert.ok(regeln.some((regel) => /Geringe Kosten/.test(regel)));
  assert.ok(regeln.every((regel) => regel.endsWith(".")));
});

test("Kein Empfehlungstext enthält Renditeversprechen", () => {
  const profile = createProfile({ risiko: "hoch", horizont: "lang" });
  for (const rec of getRecommendations(profile)) {
    assert.doesNotMatch(rec.grund, /garantiert|sicher Rendite|wird steigen/i);
  }
});

test("Score-Hilfsfunktion: niedriges Risiko enthält auch bei Kostenpriorität nur Anleihen", () => {
  const recs = getRecommendations(
    createProfile({
      risiko: "niedrig",
      prioritaeten: ["kosten", "nachhaltigkeit", "weltweit"],
      horizont: "lang",
    }),
  );
  for (const rec of recs as { etf: Etf }[]) {
    assert.equal(rec.etf.sektor, "Anleihen");
    assert.ok(rec.etf.risiko <= 2);
  }
});
