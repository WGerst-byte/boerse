/**
 * Zentrale Typen für Finanzpfad.
 *
 * Alle Inhalte sind illustrative Beispieldaten und keine echten Marktdaten.
 * Die JSON-Dateien in src/data/ werden über src/lib/content.ts typisiert geladen.
 */

// ---------------------------------------------------------------------------
// ETFs & Vergleich
// ---------------------------------------------------------------------------

export type Replikation = "physisch" | "synthetisch";
export type Ausschuettung = "thesaurierend" | "ausschuettend";
export type Risikostufe = 1 | 2 | 3 | 4 | 5;

export interface Etf {
  /** URL-taugliche, eindeutige ID, z. B. "ishares-core-msci-world". */
  id: string;
  name: string;
  isin: string;
  wkn: string;
  anbieter: string;
  /** Laufende Kosten pro Jahr in Prozent, z. B. 0.2 für 0,20 %. */
  ter: number;
  /** Fondsvolumen in Millionen Euro. */
  fondsvolumen_mio: number;
  alter_jahre: number;
  replikation: Replikation;
  ausschuettung: Ausschuettung;
  /** Beschreibt die abgedeckten Märkte, z. B. "Welt (entwickelte Märkte)". */
  region: string;
  /** "Breit gestreut", "Technologie" oder "Anleihen". */
  sektor: string;
  nachhaltig: boolean;
  sparplanfaehig: boolean;
  /** Fondswährung, z. B. "USD" oder "EUR". */
  waehrung: string;
  risiko: Risikostufe;
  /** Historische Wertentwicklung der letzten fünf Jahre pro Jahr in Prozent. */
  rendite_5j_pa: number;
  /**
   * Abweichung zum Index in Prozentpunkten pro Jahr.
   * Positive Werte sind als Kosten der Indexnachbildung zu lesen;
   * je kleiner, desto näher liegt der ETF am Index.
   */
  tracking_difference: number;
  /** Zwei bis drei Sätze in einfacher Sprache für die Detailseite. */
  beschreibung: string;
}

// ---------------------------------------------------------------------------
// Finanzlexikon
// ---------------------------------------------------------------------------

export interface GlossaryEntry {
  /** URL-taugliche, eindeutige ID, z. B. "zinseszins". */
  slug: string;
  begriff: string;
  /** Eine der Kategorien: "Grundlagen", "Börse & Handel", "ETFs & Fonds", "Risiko", "Sparen & Anlegen". */
  kategorie: string;
  /** Genau ein Satz in einfacher Sprache. */
  kurz: string;
  /** Drei bis fünf Sätze in einfacher Sprache. */
  lang: string;
  /** Ein konkretes, alltagsnahes Beispiel (ein bis zwei Sätze). */
  beispiel: string;
  /** Slugs verwandter Lexikon-Einträge; müssen alle existieren. */
  verwandt: string[];
  /** Eine typische Verwechslung oder Fehlannahme in einem Satz. */
  stolperfalle: string;
}

// ---------------------------------------------------------------------------
// Lernbereich
// ---------------------------------------------------------------------------

export interface MiniQuiz {
  frage: string;
  optionen: string[];
  /** Index der richtigen Antwort in optionen (0 bis 3). */
  korrekt: number;
  erklaerung: string;
}

export interface Lesson {
  /** Global eindeutige, URL-taugliche ID, z. B. "etfs-1". */
  id: string;
  titel: string;
  dauer_min: number;
  /** 200 bis 400 Wörter, einfache Sprache. Absätze durch "\n\n" trennen. */
  text: string;
  merksatz: string;
  mini_quiz: MiniQuiz;
  /** Slugs der Lexikon-Begriffe, die in dieser Lektion erklärt werden. */
  begriffe: string[];
}

export interface LessonModule {
  /** URL-taugliche ID für /lernen/[modul], z. B. "boerse-basics". */
  id: string;
  titel: string;
  beschreibung: string;
  lektionen: Lesson[];
}

export interface LessonWithModule extends Lesson {
  modulId: string;
  modulTitel: string;
  modulBeschreibung: string;
}

// ---------------------------------------------------------------------------
// Quiz
// ---------------------------------------------------------------------------

export interface QuizQuestion {
  id: string;
  frage: string;
  /** Genau vier Antwortmöglichkeiten. */
  optionen: string[];
  /** Index der richtigen Antwort (0 bis 3). */
  korrekt: number;
  erklaerung: string;
  /** Eine der fünf Modul-Kategorien, z. B. "ETFs". */
  kategorie: string;
}

// ---------------------------------------------------------------------------
// Aktien (nur Datenvorbereitung für Phase 2)
// ---------------------------------------------------------------------------

export interface Stock {
  id: string;
  name: string;
  ticker: string;
  isin: string;
  wkn: string;
  sektor: string;
  land: string;
  waehrung: string;
}

// ---------------------------------------------------------------------------
// Onboarding & Anlegerprofil
// ---------------------------------------------------------------------------

export type Vorwissen = "anfaenger" | "grundkenntnisse" | "fortgeschritten";
export type Ziel =
  | "vermoegen"
  | "altersvorsorge"
  | "dividenden"
  | "nachhaltig"
  | "breite_streuung"
  | "einzelaktien";
export type Horizont = "kurz" | "mittel" | "lang";
export type Risikoprofil = "niedrig" | "mittel" | "hoch";
export type Prioritaet =
  | "kosten"
  | "ausschuettungen"
  | "nachhaltigkeit"
  | "weltweit"
  | "schwellenlaender";

export interface InvestorProfile {
  vorwissen: Vorwissen;
  ziel: Ziel;
  horizont: Horizont;
  risiko: Risikoprofil;
  prioritaeten: Prioritaet[];
  /** Monatliche Sparrate in Euro (0 bis 2000). */
  sparplan: number;
  /** ISO-Zeitstempel der ersten Erstellung. */
  erstelltAm: string;
  /** ISO-Zeitstempel der letzten Änderung. */
  aktualisiertAm?: string;
}

// ---------------------------------------------------------------------------
// Empfehlungen
// ---------------------------------------------------------------------------

export interface Recommendation {
  etf: Etf;
  /** Interner Score zur stabilen Sortierung; kein Renditeversprechen. */
  score: number;
  /** Genau ein Satz, der die Empfehlung aus dem Profil ableitet. */
  grund: string;
}

// ---------------------------------------------------------------------------
// Suche
// ---------------------------------------------------------------------------

export type SearchType = "etf" | "lektion" | "lexikon" | "quiz";

export interface SearchItem {
  /** Eindeutige ID über alle Inhaltstypen, z. B. "etf:ishares-core-msci-world". */
  id: string;
  type: SearchType;
  titel: string;
  untertitel: string;
  /** Kurzer Anriss für die Trefferkarte. */
  auszug: string;
  href: string;
}

export interface SearchResult {
  item: SearchItem;
  score: number;
}

