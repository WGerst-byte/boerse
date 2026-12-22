import Fuse from "fuse.js";

import {
  etfs,
  getGlossaryEntry,
  glossaryEntries,
  lessons,
  quizQuestions,
} from "@/lib/content";
import type { SearchItem, SearchResult, SearchType } from "@/lib/types";

/**
 * Suche über alle Inhalte von Finanzpfad.
 *
 * Der Index wird genau einmal beim Laden des Moduls aufgebaut. Die Suche ist
 * bewusst rein lokal: kein Backend, keine Netzwerkaufrufe, keine UI-Abhängigkeit
 * – so läuft sie sowohl in der Next.js-Seite als auch in den Node-Tests.
 *
 * Grundidee:
 * 1. Alle Texte werden deutsch normalisiert (Kleinschreibung, ä→ae, ö→oe,
 *    ü→ue, ß→ss, Akzente entfernen).
 * 2. Synonymgruppen (z. B. Börsenfonds/Indexfonds → ETF) werden beim Indexaufbau
 *    erkannt und ihre Begriffe in ein zusätzliches Suchfeld geschrieben. Bei der
 *    Suche werden Aliase zusätzlich auf den kanonischen Begriff abgebildet.
 * 3. Fuse.js übernimmt das Fuzzy-Matching (Tippfehler wie „ETV“ → „ETF“).
 *    Exakte Worttreffer werden bevorzugt; Fuzzy-Treffer dienen als Rückfall.
 */

export type SearchFilter = SearchType | "alle";

export interface SearchOptions {
  /** Nur Treffer dieses Typs. Standard: "alle". */
  type?: SearchFilter;
  /**
   * Maximale Zahl der Treffer. Ohne Angabe werden alle Treffer geliefert
   * (höchstens so viele, wie der Index Einträge hat). 0 liefert [].
   */
  limit?: number;
}

export interface SearchStats {
  total: number;
  etf: number;
  lektion: number;
  lexikon: number;
  quiz: number;
}

export interface SynonymHint {
  /** Der Begriff, wie er in der Anfrage vorkommt. */
  original: string;
  /** Der kanonische Begriff, unter dem zusätzlich gesucht wird. */
  kanonisch: string;
}

export const SEARCH_TYPE_LABELS: Record<SearchType, string> = {
  etf: "ETF",
  lektion: "Lektion",
  lexikon: "Lexikon",
  quiz: "Quizfrage",
};

export const SEARCH_TYPE_ORDER: readonly SearchType[] = [
  "etf",
  "lektion",
  "lexikon",
  "quiz",
];

// ---------------------------------------------------------------------------
// Normalisierung
// ---------------------------------------------------------------------------

/**
 * Normalisiert Text für den Vergleich: Kleinschreibung, deutsche Umlaute
 * ausgeschrieben (ä→ae, ö→oe, ü→ue, ß→ss), Akzente entfernt und Sonderzeichen
 * zu Leerzeichen. Query und Indexfelder durchlaufen exakt dieselbe Funktion.
 */
export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ß/g, "ss")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/æ/g, "ae")
    .replace(/œ/g, "oe")
    .replace(/ø/g, "o")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Sehr häufige Funktionswörter, die bei natürlichsprachigen Fragen wie
 * „Was ist ein ETF?“ nicht als Suchbegriff zählen. Nur Wörter mit Inhalt
 * bleiben übrig.
 */
const STOP_WORDS = new Set([
  "was",
  "ist",
  "sind",
  "war",
  "waren",
  "wird",
  "werden",
  "wurde",
  "wurden",
  "sein",
  "bin",
  "bist",
  "ein",
  "eine",
  "einen",
  "einem",
  "einer",
  "eines",
  "der",
  "die",
  "das",
  "den",
  "dem",
  "des",
  "und",
  "oder",
  "aber",
  "denn",
  "sowie",
  "fuer",
  "mit",
  "nach",
  "von",
  "vom",
  "zu",
  "zum",
  "zur",
  "im",
  "in",
  "am",
  "an",
  "auf",
  "bei",
  "aus",
  "als",
  "wie",
  "wo",
  "wer",
  "warum",
  "wieso",
  "weshalb",
  "welche",
  "welcher",
  "welches",
  "welchen",
  "welchem",
  "ich",
  "du",
  "er",
  "sie",
  "es",
  "wir",
  "ihr",
  "man",
  "sich",
  "mein",
  "meine",
  "meinen",
  "meinem",
  "meiner",
  "dein",
  "deine",
  "deinen",
  "deinem",
  "deiner",
  "nicht",
  "kein",
  "keine",
  "keinen",
  "keinem",
  "keiner",
  "mehr",
  "sehr",
  "auch",
  "noch",
  "nur",
  "schon",
  "so",
  "etwas",
  "viele",
  "viel",
  "alle",
  "alles",
  "mich",
  "mir",
  "dich",
  "dir",
  "uns",
  "euch",
  "bitte",
  "mal",
  "info",
  "infos",
  "information",
  "informationen",
  "erklaerung",
  "erklaere",
  "erklaert",
  "zeig",
  "zeige",
  "finde",
  "finden",
  "suche",
  "suchen",
  "moechte",
  "will",
  "brauche",
  "thema",
  "themen",
  "ueber",
  "kann",
  "kannst",
  "koennen",
  "soll",
  "sollen",
  "muss",
  "muessen",
  "hat",
  "haben",
  "habe",
  "gibt",
  "geht",
  "wenn",
  "dann",
  "damit",
  "dass",
  "ob",
  "beim",
  "ins",
  "ans",
  "ums",
  "durch",
  "gegen",
  "ohne",
  "um",
  "bis",
  "seit",
  "vor",
  "hinter",
  "neben",
  "zwischen",
  "unter",
  "waehrend",
]);

/**
 * Liefert die normalisierten, inhaltstragenden Suchbegriffe einer Anfrage.
 * Wird auch von der Seite genutzt, um Treffer sicher zu markieren.
 */
export function getQueryTerms(query: string): string[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  return normalized
    .split(" ")
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

// ---------------------------------------------------------------------------
// Synonymgruppen
// ---------------------------------------------------------------------------

interface SynonymGroup {
  /** Anzeigeförm des kanonischen Begriffs (auch für den Synonym-Hinweis). */
  kanonisch: string;
  /** Alle Begriffe der Gruppe, inklusive kanonischem Begriff. */
  aliases: readonly string[];
  /** Nur diese Aliase lösen einen sichtbaren Synonym-Hinweis aus. */
  hinweise: readonly string[];
  /**
   * Wortstämme, die das Konzept im Inhalt erkennen lassen. Länge ≤ 4: exakter
   * Token; Länge ≥ 5: Wortanfang; Präfix "*": Wortende; mit Leerzeichen: Phrase.
   */
  detect: readonly string[];
  /** Zusätzliche exakte Token (z. B. „ter“, „em“, „boerse“). */
  exactDetect?: readonly string[];
}

const SYNONYM_GROUPS: readonly SynonymGroup[] = [
  {
    kanonisch: "ETF",
    aliases: [
      "ETF",
      "ETFs",
      "Börsenfonds",
      "Indexfonds",
      "Exchange Traded Fund",
      "Exchange-Traded Fund",
      "Aktienkorb",
      "börsengehandelter Fonds",
      "börsengehandelte Fonds",
      "börsengehandelter Indexfonds",
      "börsengehandelte Indexfonds",
    ],
    hinweise: [
      "Börsenfonds",
      "Indexfonds",
      "Exchange Traded Fund",
      "Exchange-Traded Fund",
      "Aktienkorb",
      "börsengehandelter Fonds",
      "börsengehandelte Fonds",
      "börsengehandelter Indexfonds",
      "börsengehandelte Indexfonds",
    ],
    detect: [
      "etf",
      "etfs",
      "indexfonds",
      "boersengehandelt",
      "exchange traded fund",
      "aktienkorb",
    ],
  },
  {
    kanonisch: "Aktie",
    aliases: [
      "Aktie",
      "Aktien",
      "Anteilsschein",
      "Anteilsscheine",
      "Unternehmensanteil",
      "Unternehmensanteile",
      "Aktienanteil",
      "Aktienanteile",
      "Unternehmensbeteiligung",
      "Unternehmensbeteiligungen",
    ],
    hinweise: [
      "Anteilsschein",
      "Anteilsscheine",
      "Unternehmensanteil",
      "Unternehmensanteile",
      "Aktienanteil",
      "Aktienanteile",
      "Unternehmensbeteiligung",
      "Unternehmensbeteiligungen",
    ],
    detect: [
      "aktie",
      "*aktie",
      "*aktien",
      "anteilsschein",
      "unternehmensanteil",
      "aktienanteil",
    ],
  },
  {
    kanonisch: "Anleihe",
    aliases: [
      "Anleihe",
      "Anleihen",
      "Rententitel",
      "Rentenpapier",
      "Rentenpapiere",
      "Bond",
      "Bonds",
      "Schuldverschreibung",
      "Schuldverschreibungen",
      "festverzinsliches Wertpapier",
      "festverzinsliche Wertpapiere",
    ],
    hinweise: [
      "Rententitel",
      "Rentenpapier",
      "Rentenpapiere",
      "Bond",
      "Bonds",
      "Schuldverschreibung",
      "Schuldverschreibungen",
      "festverzinsliches Wertpapier",
      "festverzinsliche Wertpapiere",
    ],
    detect: [
      "anleihe",
      "*anleihe",
      "*anleihen",
      "rententitel",
      "rentenpapier",
      "schuldverschreibung",
    ],
    exactDetect: ["bond", "bonds"],
  },
  {
    kanonisch: "Diversifikation",
    aliases: [
      "Diversifikation",
      "Streuung",
      "Risikostreuung",
      "breite Streuung",
      "Risikoverteilung",
      "Risikodiversifikation",
      "Anlagestreuung",
    ],
    hinweise: [
      "Streuung",
      "Risikostreuung",
      "breite Streuung",
      "Risikoverteilung",
      "Risikodiversifikation",
      "Anlagestreuung",
    ],
    detect: [
      "diversifikation",
      "*diversifikation",
      "streu",
      "*streuung",
      "gestreut",
      "risikostreu",
      "risikoverteil",
      "anlagestreu",
    ],
  },
  {
    kanonisch: "Risiko",
    aliases: [
      "Risiko",
      "Risiken",
      "Verlustrisiko",
      "Verlustrisiken",
      "Schwankung",
      "Schwankungen",
      "Kursschwankung",
      "Kursschwankungen",
      "Volatilität",
      "Risikostufe",
      "Risikostufen",
    ],
    hinweise: [
      "Verlustrisiko",
      "Verlustrisiken",
      "Schwankung",
      "Schwankungen",
      "Kursschwankung",
      "Kursschwankungen",
    ],
    detect: ["risiko", "*risiko", "verlustrisiko", "schwank", "volatil"],
  },
  {
    kanonisch: "Kosten",
    aliases: [
      "Kosten",
      "kostet",
      "Gebühren",
      "Gebühr",
      "Kostenquote",
      "Kostenquoten",
      "Verwaltungsgebühr",
      "Verwaltungsgebühren",
      "Fondskosten",
      "Handelsgebühren",
      "Transaktionskosten",
      "Ausgabeaufschlag",
      "Ausgabeaufschläge",
      "Total Expense Ratio",
      "TER",
      "laufende Kosten",
      "laufenden Kosten",
    ],
    hinweise: [
      "Gebühren",
      "Gebühr",
      "Total Expense Ratio",
      "Kostenquote",
      "Kostenquoten",
      "Verwaltungsgebühr",
      "Verwaltungsgebühren",
      "Fondskosten",
      "Handelsgebühren",
      "Transaktionskosten",
    ],
    detect: [
      "kosten",
      "*kosten",
      "kostet",
      "gebuehr",
      "total expense ratio",
      "kostenquote",
      "ausgabeaufschlag",
      "verwaltungsgebuehr",
      "handelsgebuehr",
      "transaktionskosten",
    ],
    exactDetect: ["ter"],
  },
  {
    kanonisch: "Nachhaltigkeit",
    aliases: [
      "Nachhaltigkeit",
      "Nachhaltig",
      "Nachhaltige",
      "Nachhaltiger",
      "Nachhaltiges",
      "Nachhaltiges Investieren",
      "Nachhaltige Geldanlage",
      "Nachhaltige Geldanlagen",
      "ESG",
      "SRI",
      "Öko",
      "Ökologisch",
      "Ökologische",
      "Ökologischer",
      "Ökologie",
      "Grün",
      "Grüne",
      "Grüner",
      "Grünes",
      "Green Bond",
      "Green Bonds",
      "Umwelt",
      "Verantwortungsvoll",
      "Verantwortungsbewusst",
    ],
    hinweise: [
      "ESG",
      "SRI",
      "Öko",
      "Ökologisch",
      "Ökologische",
      "Ökologie",
      "Grün",
      "Grüne",
      "Green Bond",
      "Green Bonds",
      "Nachhaltiges Investieren",
      "Nachhaltige Geldanlage",
      "Nachhaltige Geldanlagen",
      "Verantwortungsvoll",
    ],
    detect: [
      "nachhalt",
      "esg",
      "sri",
      "oeko",
      "oekolog",
      "gruen",
      "green",
      "umwelt",
      "verantwortung",
    ],
  },
  {
    kanonisch: "Dividende",
    aliases: [
      "Dividende",
      "Dividenden",
      "Ausschüttung",
      "Ausschüttungen",
      "Gewinnausschüttung",
      "Gewinnausschüttungen",
      "ausschütten",
      "ausschüttend",
      "ausschüttende",
      "ausschüttender",
      "ausschüttet",
      "Ertrag",
      "Erträge",
    ],
    hinweise: [
      "Gewinnausschüttung",
      "Gewinnausschüttungen",
      "ausschütten",
      "ausschüttend",
      "ausschüttende",
      "ausschüttender",
    ],
    detect: [
      "dividend",
      "ausschuett",
      "gewinnausschuett",
      "ertrag",
      "ertraege",
    ],
  },
  {
    kanonisch: "Börse",
    aliases: [
      "Börse",
      "Börsen",
      "Handelsplatz",
      "Handelsplätze",
      "Börsenplatz",
      "Börsenplätze",
      "Wertpapierbörse",
      "Aktienbörse",
      "Börsenhandel",
      "Börsenkurse",
      "Börsenkurs",
    ],
    hinweise: [
      "Handelsplatz",
      "Handelsplätze",
      "Börsenplatz",
      "Börsenplätze",
      "Wertpapierbörse",
      "Aktienbörse",
      "Börsenhandel",
    ],
    detect: [
      "*boerse",
      "handelsplatz",
      "handelsplaetze",
      "boersenhandel",
      "boersenplatz",
      "boersenplaetze",
      "boersenkurse",
      "boersenkurs",
    ],
    exactDetect: ["boerse", "boersen"],
  },
  {
    kanonisch: "Depot",
    aliases: [
      "Depot",
      "Depots",
      "Wertpapierdepot",
      "Wertpapierdepots",
      "Depotbank",
      "Depotbanken",
      "Broker",
      "Brokers",
      "Verwahrkonto",
      "Wertpapierkonto",
      "Depotbestand",
    ],
    hinweise: [
      "Wertpapierdepot",
      "Wertpapierdepots",
      "Depotbank",
      "Depotbanken",
      "Broker",
      "Brokers",
      "Verwahrkonto",
      "Wertpapierkonto",
    ],
    detect: ["depot", "*depot", "broker", "verwahrkonto"],
  },
  {
    kanonisch: "Inflation",
    aliases: [
      "Inflation",
      "Inflationen",
      "Geldentwertung",
      "Teuerung",
      "Preissteigerung",
      "Preissteigerungen",
      "Kaufkraftverlust",
      "Kaufkraftschwund",
      "Preisniveau",
      "Preisniveaus",
    ],
    hinweise: [
      "Geldentwertung",
      "Teuerung",
      "Preissteigerung",
      "Preissteigerungen",
      "Kaufkraftverlust",
      "Kaufkraftschwund",
    ],
    detect: [
      "inflation",
      "*inflation",
      "geldentwertung",
      "teuerung",
      "preissteigerung",
      "kaufkraft",
      "preisniveau",
    ],
  },
  {
    kanonisch: "Rendite",
    aliases: [
      "Rendite",
      "Renditen",
      "Ertrag",
      "Erträge",
      "Performance",
      "Wertentwicklung",
      "Kursgewinn",
      "Kursgewinne",
      "Verzinsung",
      "Renditeerwartung",
      "Renditeerwartungen",
    ],
    hinweise: [
      "Performance",
      "Wertentwicklung",
      "Kursgewinn",
      "Kursgewinne",
      "Verzinsung",
    ],
    detect: [
      "rendite",
      "*rendite",
      "ertrag",
      "ertraege",
      "performance",
      "wertentwicklung",
      "kursgewinn",
      "verzinsung",
    ],
  },
  {
    kanonisch: "Schwellenländer",
    aliases: [
      "Schwellenländer",
      "Schwellenländern",
      "Schwellenland",
      "Emerging Markets",
      "Emerging Market",
      "Entwicklungsländer",
      "Entwicklungsländern",
      "Entwicklungsland",
      "EM",
    ],
    hinweise: [
      "Emerging Markets",
      "Emerging Market",
      "Entwicklungsländer",
      "Entwicklungsländern",
      "Entwicklungsland",
      "Schwellenland",
      "Schwellenländern",
      "EM",
    ],
    detect: [
      "schwellenlaend",
      "emerging",
      "entwicklungslaender",
      "entwicklungsland",
    ],
    exactDetect: ["em"],
  },
  {
    kanonisch: "Sparplan",
    aliases: [
      "Sparplan",
      "Sparpläne",
      "Sparrate",
      "Sparraten",
      "sparen",
      "spart",
      "automatisch sparen",
      "automatisches Sparen",
      "regelmäßig sparen",
      "regelmäßiges Sparen",
      "ETF-Sparplan",
      "ETF-Sparpläne",
    ],
    hinweise: [
      "Sparpläne",
      "Sparrate",
      "Sparraten",
      "automatisch sparen",
      "automatisches Sparen",
      "regelmäßig sparen",
      "regelmäßiges Sparen",
    ],
    detect: [
      "sparplan",
      "sparplaene",
      "*sparplan",
      "sparrate",
      "sparen",
      "spart",
      "automatisch sparen",
      "automatisches sparen",
      "regelmaessig sparen",
      "regelmaessiges sparen",
    ],
  },
  {
    kanonisch: "Fonds",
    aliases: [
      "Fonds",
      "Fondsgesellschaft",
      "Fondsgesellschaften",
      "Investmentfonds",
      "Investmentfond",
      "Fondsanteil",
      "Fondsanteile",
      "Fondsvermögen",
      "Fondssparplan",
      "Fondsanbieter",
      "Fondsmanagement",
    ],
    hinweise: [
      "Investmentfonds",
      "Investmentfond",
      "Fondsgesellschaft",
      "Fondsgesellschaften",
      "Fondsanteil",
      "Fondsanteile",
    ],
    detect: ["fonds", "*fonds", "investmentfonds", "indexfonds"],
    exactDetect: ["etf", "etfs"],
  },
  {
    kanonisch: "Index",
    aliases: [
      "Index",
      "Indizes",
      "Indexe",
      "Aktienindex",
      "Aktienindizes",
      "Börsenindex",
      "Börsenindizes",
      "Benchmark",
      "Benchmarks",
      "Vergleichsmaßstab",
      "Indexstand",
    ],
    hinweise: [
      "Aktienindex",
      "Aktienindizes",
      "Börsenindex",
      "Börsenindizes",
      "Benchmark",
      "Benchmarks",
      "Vergleichsmaßstab",
    ],
    detect: [
      "index",
      "*index",
      "indizes",
      "indices",
      "indexe",
      "benchmark",
      "vergleichsmassstab",
    ],
  },
  {
    kanonisch: "Thesaurierung",
    aliases: [
      "Thesaurierung",
      "thesaurierend",
      "thesaurierende",
      "thesaurierender",
      "thesaurierendes",
      "thesaurieren",
      "thesauriert",
      "wieder angelegt",
      "wieder angelegte",
      "wieder angelegten",
      "Wiederanlage",
      "Reinvestition",
    ],
    hinweise: [
      "thesaurierend",
      "thesaurierende",
      "thesaurierender",
      "thesauriert",
      "Wiederanlage",
      "Reinvestition",
    ],
    detect: [
      "thesaurier",
      "*thesaurierung",
      "wieder angelegt",
      "wiederanlage",
      "reinvestition",
    ],
  },
  {
    kanonisch: "Order",
    aliases: [
      "Order",
      "Orders",
      "Kauforder",
      "Kauforders",
      "Verkaufsorder",
      "Verkaufsorders",
      "Limitorder",
      "Limitorders",
      "Marketorder",
      "Marketorders",
      "Wertpapierorder",
      "Handelsauftrag",
    ],
    hinweise: [
      "Kauforder",
      "Verkaufsorder",
      "Limitorder",
      "Marketorder",
      "Wertpapierorder",
      "Handelsauftrag",
    ],
    detect: [
      "order",
      "*order",
      "kauforder",
      "verkaufsorder",
      "limitorder",
      "marketorder",
      "handelsauftrag",
    ],
  },
  {
    kanonisch: "Notgroschen",
    aliases: [
      "Notgroschen",
      "Notreserve",
      "Notfallreserve",
      "Notfallpolster",
      "Sicherheitspolster",
      "Reserve für Notfälle",
      "Notfallgeld",
    ],
    hinweise: [
      "Notreserve",
      "Notfallreserve",
      "Notfallpolster",
      "Sicherheitspolster",
      "Reserve für Notfälle",
      "Notfallgeld",
    ],
    detect: [
      "notgroschen",
      "notreserve",
      "notfallreserve",
      "notfallpolster",
      "sicherheitspolster",
      "notfallgeld",
    ],
  },
];

interface PreparedAlias {
  tokens: string[];
  kanonisch: string;
}

/** Einzelwort-Alias → Gruppen (für Query-Erweiterung). */
const SINGLE_TOKEN_GROUPS = new Map<string, SynonymGroup[]>();
/** Aliase, die einen sichtbaren Synonym-Hinweis auslösen. */
const HINT_ALIASES: PreparedAlias[] = [];
/** Mehrwort-Aliase (für das Ersetzen in der Query). */
const PHRASE_ALIASES: PreparedAlias[] = [];

for (const group of SYNONYM_GROUPS) {
  for (const alias of group.aliases) {
    const normalized = normalizeSearchText(alias);
    if (!normalized) continue;
    const tokens = normalized.split(" ");
    if (tokens.length === 1) {
      const groups = SINGLE_TOKEN_GROUPS.get(tokens[0]) ?? [];
      if (!groups.includes(group)) groups.push(group);
      SINGLE_TOKEN_GROUPS.set(tokens[0], groups);
    }
  }

  const canonicalNormalized = normalizeSearchText(group.kanonisch);
  for (const hint of group.hinweise) {
    const normalized = normalizeSearchText(hint);
    if (!normalized || normalized === canonicalNormalized) continue;
    const tokens = normalized.split(" ");
    if (!HINT_ALIASES.some((entry) => entry.tokens.join(" ") === normalized)) {
      HINT_ALIASES.push({ tokens, kanonisch: group.kanonisch });
    }
    // Mehrwortige Synonyme werden bei der Suche zusätzlich durch ihren
    // kanonischen Begriff ersetzt (z. B. „automatisch sparen“ → „Sparplan“).
    if (
      tokens.length > 1 &&
      !PHRASE_ALIASES.some((entry) => entry.tokens.join(" ") === normalized)
    ) {
      PHRASE_ALIASES.push({ tokens, kanonisch: group.kanonisch });
    }
  }
}

/**
 * Eigenständige Begriffe (Lexikon-Titel und kanonische Begriffe). Sie werden
 * bei der Suche nicht zusätzlich auf einen anderen Begriff abgebildet – sonst
 * würde z. B. „Volatilität“ primär als „Risiko“ gesucht. Echte Synonyme
 * (hinweise) werden dagegen auf den kanonischen Begriff erweitert.
 */
const STANDALONE_TERMS: readonly string[] = Array.from(
  new Set([
    ...SYNONYM_GROUPS.map((group) => normalizeSearchText(group.kanonisch)),
    ...glossaryEntries.map((entry) => normalizeSearchText(entry.begriff)),
  ]),
).filter(Boolean);

const INFLECTION_SUFFIXES = new Set([
  "n",
  "en",
  "s",
  "es",
  "e",
  "er",
  "ern",
  "em",
  "nen",
]);

/** Prüft, ob ein Token eine gebeugte Form eines eigenständigen Begriffs ist. */
function isStandaloneForm(token: string): boolean {
  return STANDALONE_TERMS.some(
    (base) =>
      token === base ||
      (token.startsWith(base) &&
        INFLECTION_SUFFIXES.has(token.slice(base.length))),
  );
}

function findTokenSequence(haystack: readonly string[], needle: readonly string[]): number {
  if (needle.length === 0 || needle.length > haystack.length) return -1;
  for (let start = 0; start <= haystack.length - needle.length; start += 1) {
    let matches = true;
    for (let offset = 0; offset < needle.length; offset += 1) {
      if (haystack[start + offset] !== needle[offset]) {
        matches = false;
        break;
      }
    }
    if (matches) return start;
  }
  return -1;
}

// ---------------------------------------------------------------------------
// Indexaufbau
// ---------------------------------------------------------------------------

interface IndexedSearchItem {
  item: SearchItem;
  /** Ursprüngliche Position im Index – stabiler Tie-Breaker bei gleichem Score. */
  order: number;
  // Normalisierte Felder für Fuse (die Originaltexte bleiben in `item`).
  titel: string;
  untertitel: string;
  auszug: string;
  schlagworte: string;
  inhalt: string;
  /** Alle Wörter aller Felder – für die Wortgrenzen-Prüfung. */
  tokens: readonly string[];
}

interface RawSearchDocument {
  item: SearchItem;
  keywords: readonly string[];
  inhalt: string;
}

function detectGroup(group: SynonymGroup, tokens: readonly string[]): boolean {
  if (group.exactDetect) {
    for (const exact of group.exactDetect) {
      if (tokens.includes(normalizeSearchText(exact))) return true;
    }
  }

  for (const rawStem of group.detect) {
    const stem = normalizeSearchText(rawStem.replace(/^\*/, ""));
    if (!stem) continue;
    if (rawStem.startsWith("*")) {
      if (tokens.some((token) => token.endsWith(stem))) return true;
      continue;
    }
    if (stem.includes(" ")) {
      // Phrase: jedes Wort darf mit dem Stamm beginnen (z. B. „wieder angelegt“).
      const phraseTokens = stem.split(" ");
      for (let start = 0; start <= tokens.length - phraseTokens.length; start += 1) {
        let matches = true;
        for (let offset = 0; offset < phraseTokens.length; offset += 1) {
          if (!tokens[start + offset].startsWith(phraseTokens[offset])) {
            matches = false;
            break;
          }
        }
        if (matches) return true;
      }
      continue;
    }
    if (stem.length <= 4) {
      if (tokens.includes(stem)) return true;
    } else if (tokens.some((token) => token.startsWith(stem))) {
      return true;
    }
  }

  return false;
}

function buildIndexedItem(
  raw: RawSearchDocument,
  order: number,
): IndexedSearchItem {
  const titel = normalizeSearchText(raw.item.titel);
  const untertitel = normalizeSearchText(raw.item.untertitel);
  const auszug = normalizeSearchText(raw.item.auszug);
  const inhalt = normalizeSearchText(raw.inhalt);
  const keywordText = normalizeSearchText(raw.keywords.join(" "));

  // Erkennungstext: sichtbare Felder + ausdrückliche Schlüsselwörter. Die
  // Synonyme selbst werden erst danach ergänzt, damit sich die Erkennung nicht
  // selbst verstärkt.
  const detectionText = [titel, untertitel, auszug, keywordText, inhalt].join(" ");
  const detectionTokens = detectionText.split(" ").filter(Boolean);

  const synonymKeywords: string[] = [];
  for (const group of SYNONYM_GROUPS) {
    if (detectGroup(group, detectionTokens)) {
      for (const alias of group.aliases) {
        synonymKeywords.push(normalizeSearchText(alias));
      }
    }
  }

  const schlagworte = normalizeSearchText(
    [keywordText, ...synonymKeywords].filter(Boolean).join(" "),
  );

  const tokens = Array.from(
    new Set(
      [titel, untertitel, auszug, schlagworte, inhalt]
        .join(" ")
        .split(" ")
        .filter(Boolean),
    ),
  );

  return {
    item: raw.item,
    order,
    titel,
    untertitel,
    auszug,
    schlagworte,
    inhalt,
    tokens,
  };
}

function buildSearchIndex(): IndexedSearchItem[] {
  const raw: RawSearchDocument[] = [];

  for (const etf of etfs) {
    raw.push({
      item: {
        id: `etf:${etf.id}`,
        type: "etf",
        titel: etf.name,
        untertitel: `ETF · ${etf.anbieter} · ${etf.region}`,
        auszug: etf.beschreibung,
        href: `/vergleichen/${etf.id}`,
      },
      keywords: [
        "ETF",
        "Fonds",
        "Index",
        etf.anbieter,
        etf.region,
        etf.sektor,
        etf.sektor === "Anleihen" ? "Anleihen" : "Aktien",
        etf.replikation,
        etf.ausschuettung,
        etf.ausschuettung === "thesaurierend" ? "Thesaurierung" : "Ausschüttung",
        "TER",
        `Risikostufe ${etf.risiko}`,
        etf.nachhaltig ? "nachhaltig Nachhaltigkeit" : "",
        etf.sparplanfaehig ? "Sparplan" : "",
        etf.waehrung,
        etf.isin,
        etf.wkn,
      ],
      inhalt: [
        etf.beschreibung,
        etf.region,
        etf.sektor,
        etf.anbieter,
        etf.replikation,
        etf.ausschuettung,
        etf.waehrung,
      ].join(" "),
    });
  }

  for (const lesson of lessons) {
    raw.push({
      item: {
        id: `lektion:${lesson.id}`,
        type: "lektion",
        titel: lesson.titel,
        untertitel: `Lektion · Modul: ${lesson.modulTitel}`,
        auszug: lesson.merksatz,
        href: `/lernen/${lesson.modulId}?lektion=${lesson.id}`,
      },
      keywords: [
        "Lektion",
        "Lernbereich",
        "Lernen",
        "Modul",
        lesson.modulTitel,
        lesson.modulBeschreibung,
        ...lesson.begriffe.map((slug) => getGlossaryEntry(slug)?.begriff ?? ""),
      ],
      inhalt: [lesson.text, lesson.merksatz, lesson.mini_quiz.frage].join(" "),
    });
  }

  for (const entry of glossaryEntries) {
    raw.push({
      item: {
        id: `lexikon:${entry.slug}`,
        type: "lexikon",
        titel: entry.begriff,
        untertitel: `Lexikon · ${entry.kategorie}`,
        auszug: entry.kurz,
        href: `/lexikon/${entry.slug}`,
      },
      keywords: ["Lexikon", "Finanzlexikon", "Begriff", entry.kategorie],
      inhalt: [entry.lang, entry.beispiel, entry.stolperfalle].join(" "),
    });
  }

  for (const question of quizQuestions) {
    raw.push({
      item: {
        id: `quiz:${question.id}`,
        type: "quiz",
        titel: question.frage,
        untertitel: `Quizfrage · ${question.kategorie}`,
        // Die Frage ist zugleich der Anriss. Lösungen und Erklärungen werden
        // weder angezeigt noch indexiert.
        auszug: question.frage,
        href: "/quiz",
      },
      keywords: ["Quiz", "Quizfrage", "Teste dein Wissen", question.kategorie],
      // Titel und Auszug sind bei Quizfragen identisch; deshalb wird der Text
      // nur einmal indexiert (kein doppeltes Gewicht).
      inhalt: "",
    });
  }

  return raw.map((document, order) => {
    const indexed = buildIndexedItem(document, order);
    // Bei Quizfragen ist der Auszug identisch mit dem Titel. Er bleibt für die
    // Anzeige erhalten, wird aber nicht ein zweites Mal indexiert.
    if (document.item.type === "quiz") return { ...indexed, auszug: "" };
    return indexed;
  });
}

const INDEXED_ITEMS: readonly IndexedSearchItem[] = buildSearchIndex();

const ITEMS_BY_ID = new Map<string, IndexedSearchItem>(
  INDEXED_ITEMS.map((entry) => [entry.item.id, entry]),
);

const SEARCH_STATS: SearchStats = (() => {
  const stats: SearchStats = {
    total: INDEXED_ITEMS.length,
    etf: 0,
    lektion: 0,
    lexikon: 0,
    quiz: 0,
  };
  for (const entry of INDEXED_ITEMS) stats[entry.item.type] += 1;
  return stats;
})();

/**
 * Fuse-Index über alle Inhalte. Gewichtete Felder:
 * Titel > Schlagwörter/Synonyme > Auszug > Untertitel > Fließtext.
 *
 * `ignoreFieldNorm: true` sorgt dafür, dass allein die Trefferqualität zählt
 * und nicht die Feldlänge. Dadurch bleiben Treffer mit gleicher Qualität in
 * stabiler Indexreihenfolge (ETFs, Lektionen, Lexikon, Quiz).
 */
const SEARCH_FUSE = new Fuse<IndexedSearchItem>(INDEXED_ITEMS, {
  keys: [
    { name: "titel", weight: 0.45 },
    { name: "schlagworte", weight: 0.25 },
    { name: "auszug", weight: 0.15 },
    { name: "untertitel", weight: 0.1 },
    { name: "inhalt", weight: 0.05 },
  ],
  threshold: 0.4,
  ignoreLocation: true,
  minMatchCharLength: 2,
  includeScore: true,
  shouldSort: true,
  ignoreFieldNorm: true,
});

// ---------------------------------------------------------------------------
// Suche
// ---------------------------------------------------------------------------

interface PlannedTerm {
  /** Ursprünglicher (normalisierter) Begriff plus kanonische Synonyme. */
  variants: readonly string[];
}

type QueryPlan = readonly PlannedTerm[];

function expandQueryToken(token: string): string[] {
  const variants = [token];
  // Eigenständige Begriffe bleiben bei sich selbst; nur echte Synonyme werden
  // zusätzlich unter dem kanonischen Begriff gesucht.
  if (isStandaloneForm(token)) return variants;
  const groups = SINGLE_TOKEN_GROUPS.get(token) ?? [];
  for (const group of groups) {
    for (const canonical of normalizeSearchText(group.kanonisch).split(" ")) {
      if (canonical && !variants.includes(canonical)) variants.push(canonical);
    }
  }
  return variants;
}

/**
 * Baut Suchpläne:
 * - Plan 0: die inhaltstragenden Begriffe der Anfrage (jeweils mit kanonischen
 *   Synonym-Alternativen).
 * - Weitere Pläne: mehrwortige Synonyme werden durch ihren kanonischen Begriff
 *   ersetzt (z. B. „automatisch sparen“ → „Sparplan“).
 */
function buildQueryPlans(query: string): QueryPlan[] {
  const normalized = normalizeSearchText(query);
  if (!normalized) return [];
  const allTokens = normalized.split(" ").filter(Boolean);
  const baseTokens = allTokens.filter(
    (token) => token.length >= 2 && !STOP_WORDS.has(token),
  );
  if (baseTokens.length === 0) return [];

  const tokenPlans: string[][] = [];
  const addPlan = (tokens: readonly string[]) => {
    const cleaned = tokens.filter(
      (token) => token.length >= 2 && !STOP_WORDS.has(token),
    );
    if (cleaned.length === 0) return;
    const key = cleaned.join(" ");
    if (!tokenPlans.some((plan) => plan.join(" ") === key)) tokenPlans.push(cleaned);
  };

  addPlan(baseTokens);

  for (const alias of PHRASE_ALIASES) {
    const index = findTokenSequence(allTokens, alias.tokens);
    if (index < 0) continue;
    const canonicalTokens = normalizeSearchText(alias.kanonisch)
      .split(" ")
      .filter(Boolean);
    addPlan([
      ...allTokens.slice(0, index),
      ...canonicalTokens,
      ...allTokens.slice(index + alias.tokens.length),
    ]);
  }

  return tokenPlans.map((tokens) =>
    tokens.map((token) => ({ variants: expandQueryToken(token) })),
  );
}

function commonPrefixLength(a: string, b: string): number {
  const max = Math.min(a.length, b.length);
  let length = 0;
  while (length < max && a.charCodeAt(length) === b.charCodeAt(length)) {
    length += 1;
  }
  return length;
}

/**
 * Optimal-String-Alignment-Distanz (Levenshtein inkl. vertauschter
 * Nachbarzeichen). Wird nur für den Fuzzy-Rückfall bei Tippfehlern genutzt.
 */
function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp: number[][] = Array.from({ length: rows }, () =>
    new Array<number>(cols).fill(0),
  );
  for (let i = 0; i < rows; i += 1) dp[i][0] = i;
  for (let j = 0; j < cols; j += 1) dp[0][j] = j;

  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }

  return dp[a.length][b.length];
}

/**
 * Prüft, ob ein einzelnes Wort eines Eintrags plausibel zum (womöglich
 * vertippten) Suchbegriff passt: entweder steckt der Begriff im Wort
 * („unterschied“ in „hauptunterschied“) oder das Wort liegt bei ähnlicher
 * Länge innerhalb der erlaubten Tippfehlerdistanz. Dadurch findet „ETV“
 * weiterhin „ETF“, aber nicht mehr jedes Wort, das zufällig mit „et“ beginnt.
 */
function isPlausibleFuzzyToken(token: string, term: string): boolean {
  if (token.length < 2 || term.length < 2) return false;
  if (token.includes(term)) return true;

  const lengthTolerance = Math.max(2, Math.ceil(term.length * 0.25));
  if (Math.abs(token.length - term.length) > lengthTolerance) return false;

  const maxEdits = Math.max(1, Math.floor(term.length * 0.4));
  return editDistance(token, term) <= maxEdits;
}

/**
 * Sucht einen einzelnen Begriff. Bevorzugt werden Treffer an Wortgrenzen
 * (Token beginnt mit dem Begriff). Gibt es keine solchen Treffer, ist der
 * Begriff vermutlich vertippt und es greift der tokenweise Fuzzy-Rückfall.
 * Gibt es Wortgrenzen-Treffer, werden zusätzlich eng verwandte Wortformen
 * (gleicher Wortanfang ab 5 Zeichen, z. B. „kostet“ → „kosten“) zugelassen –
 * so bleiben Treffer wie „weiter“ bei der Suche nach „TER“ außen vor.
 */
function searchSingleTerm(term: string): Map<string, number> {
  const matches = new Map<string, number>();
  if (term.length < 2) return matches;

  const raw = SEARCH_FUSE.search(term);
  if (raw.length === 0) return matches;

  const boundaryIds = new Set<string>();
  for (const result of raw) {
    if (result.item.tokens.some((token) => token.startsWith(term))) {
      boundaryIds.add(result.item.item.id);
    }
  }

  const hasBoundaryMatch = boundaryIds.size > 0;

  for (const result of raw) {
    const id = result.item.item.id;
    let accepted: boolean;
    if (!hasBoundaryMatch) {
      // Reiner Fuzzy-Rückfall: nur tokenweise plausible Treffer zulassen.
      accepted = result.item.tokens.some((token) =>
        isPlausibleFuzzyToken(token, term),
      );
    } else {
      accepted =
        boundaryIds.has(id) ||
        (term.length >= 5 &&
          result.item.tokens.some(
            (token) => commonPrefixLength(token, term) >= 5,
          ));
    }
    if (!accepted) continue;
    const score = typeof result.score === "number" ? result.score : 1;
    const previous = matches.get(id);
    if (previous === undefined || score < previous) matches.set(id, score);
  }

  return matches;
}

interface SearchCache {
  single: Map<string, Map<string, number>>;
  variants: Map<string, Map<string, number>>;
}

function searchSingleTermCached(term: string, cache: SearchCache): Map<string, number> {
  const cached = cache.single.get(term);
  if (cached) return cached;
  const result = searchSingleTerm(term);
  cache.single.set(term, result);
  return result;
}

/** Vereinigt die Treffer aller Synonym-Varianten eines Begriffs (bester Score). */
function searchTermVariants(
  variants: readonly string[],
  cache: SearchCache,
): Map<string, number> {
  const key = variants.join("|");
  const cached = cache.variants.get(key);
  if (cached) return cached;

  const combined = new Map<string, number>();
  for (const variant of variants) {
    for (const [id, score] of searchSingleTermCached(variant, cache)) {
      const previous = combined.get(id);
      if (previous === undefined || score < previous) combined.set(id, score);
    }
  }
  cache.variants.set(key, combined);
  return combined;
}

interface RankedMatch {
  entry: IndexedSearchItem;
  score: number;
}

/**
 * AND-Verknüpfung aller Begriffe eines Plans. Liefert je Treffer die Summe der
 * Begriffsscores (niedriger ist besser); die Division durch die Begriffsanzahl
 * erfolgt beim Zusammenführen der Pläne.
 */
function matchPlan(
  plan: QueryPlan,
  cache: SearchCache,
): Map<string, number> {
  let combined: Map<string, number> | null = null;

  for (const planned of plan) {
    const termMatches = searchTermVariants(planned.variants, cache);
    if (termMatches.size === 0) return new Map();
    if (combined === null) {
      combined = new Map(termMatches);
      continue;
    }
    const next = new Map<string, number>();
    for (const [id, sum] of combined) {
      const score = termMatches.get(id);
      if (score !== undefined) next.set(id, sum + score);
    }
    combined = next;
    if (combined.size === 0) return combined;
  }

  return combined ?? new Map();
}

/**
 * ODER-Rückfall für mehrwortige Anfragen, bei denen kein Eintrag alle Begriffe
 * enthält: Jeder Treffer wird nach der Zahl der passenden Begriffe und deren
 * Qualität sortiert. Fehlende Begriffe zählen als Score 1.
 */
function fallbackAnyTerm(
  plan: QueryPlan,
  cache: SearchCache,
): Map<string, number> {
  const termCount = plan.length;
  const accumulator = new Map<string, { matched: number; sum: number }>();

  for (const planned of plan) {
    const termMatches = searchTermVariants(planned.variants, cache);
    for (const [id, score] of termMatches) {
      const current = accumulator.get(id) ?? { matched: 0, sum: 0 };
      current.matched += 1;
      current.sum += score;
      accumulator.set(id, current);
    }
  }

  const result = new Map<string, number>();
  for (const [id, { matched, sum }] of accumulator) {
    result.set(id, (sum + (termCount - matched)) / termCount);
  }
  return result;
}

function normalizeLimit(limit: number | undefined): number {
  if (limit === undefined) return Number.POSITIVE_INFINITY;
  if (!Number.isFinite(limit)) return 0;
  return Math.max(0, Math.floor(limit));
}

function isSearchType(value: string): value is SearchType {
  return (SEARCH_TYPE_ORDER as readonly string[]).includes(value);
}

/**
 * Durchsucht alle Inhalte.
 *
 * - Leere/Whitespace-Anfragen liefern immer [].
 * - `type` filtert auf einen Inhaltstyp (Standard: "alle").
 * - `limit` begrenzt die Trefferzahl (Standard: alle Treffer).
 * - Die Reihenfolge ist deterministisch (Score aufsteigend, danach Indexreihenfolge)
 *   und enthält keine doppelten Einträge.
 */
export function searchContent(
  query: string,
  options: SearchOptions = {},
): SearchResult[] {
  const type: SearchFilter = options.type ?? "alle";
  const limit = normalizeLimit(options.limit);
  if (limit <= 0) return [];

  if (type !== "alle" && !isSearchType(type)) return [];

  const plans = buildQueryPlans(query);
  if (plans.length === 0) return [];

  const cache: SearchCache = { single: new Map(), variants: new Map() };
  const bestScores = new Map<string, number>();

  for (const plan of plans) {
    const planMatches = matchPlan(plan, cache);
    const tokenCount = plan.length;
    for (const [id, sum] of planMatches) {
      const score = sum / tokenCount;
      const previous = bestScores.get(id);
      if (previous === undefined || score < previous) bestScores.set(id, score);
    }
  }

  let ranked: RankedMatch[];

  if (bestScores.size > 0) {
    ranked = [];
    for (const [id, score] of bestScores) {
      const entry = ITEMS_BY_ID.get(id);
      if (entry) ranked.push({ entry, score });
    }
  } else {
    // Kein Eintrag enthält alle Begriffe: auf ODER-Suche zurückfallen.
    const fallback = fallbackAnyTerm(plans[0], cache);
    ranked = [];
    for (const [id, score] of fallback) {
      const entry = ITEMS_BY_ID.get(id);
      if (entry) ranked.push({ entry, score });
    }
  }

  const filtered = ranked.filter(
    ({ entry }) => type === "alle" || entry.item.type === type,
  );

  filtered.sort(
    (a, b) => a.score - b.score || a.entry.order - b.entry.order,
  );

  const limited = Number.isFinite(limit) ? filtered.slice(0, limit) : filtered;

  return limited.map(({ entry, score }) => ({
    item: { ...entry.item },
    score,
  }));
}

/** Zähler über alle indexierten Inhalte (Summe: 80 = 15 + 15 + 30 + 20). */
export function getSearchStats(): SearchStats {
  return { ...SEARCH_STATS };
}

/**
 * Alle Suchtreffer-Einträge (ohne Query), optional auf einen Typ gefiltert.
 * Nützlich für Typ-Übersichten und zum Durchstöbern ohne Suchbegriff.
 */
export function getSearchItems(type: SearchFilter = "alle"): SearchItem[] {
  if (type !== "alle" && !isSearchType(type)) return [];
  return INDEXED_ITEMS.filter(
    (entry) => type === "alle" || entry.item.type === type,
  ).map((entry) => ({ ...entry.item }));
}

/**
 * Beliebte Suchvorschläge für den Startzustand. Jeder Vorschlag liefert
 * mindestens einen Treffer.
 */
const SEARCH_SUGGESTIONS = [
  "ETF",
  "Zinseszins",
  "Risiko",
  "Sparplan",
  "Nachhaltigkeit",
  "Aktie",
  "Anleihe",
  "Dividende",
] as const;

export function getSearchSuggestions(): string[] {
  return [...SEARCH_SUGGESTIONS];
}

/**
 * Erkennt Synonyme in der Anfrage und liefert den kanonischen Begriff für den
 * Hinweis, z. B. „Börsenfonds“ → „ETF“. Kanonische Begriffe selbst und
 * mehrdeutige Wörter (z. B. „Ertrag“) ergeben keinen Hinweis.
 */
export function getSynonymHint(query: string): SynonymHint | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const rawTokens = trimmed.split(/\s+/).filter(Boolean);
  if (rawTokens.length === 0) return null;

  // Normalisierte Segmente mit Rückverweis auf die Position im Originaltext.
  const segments: { norm: string; rawStart: number; rawEnd: number }[] = [];
  let cursor = 0;
  for (const rawToken of rawTokens) {
    const start = trimmed.indexOf(rawToken, cursor);
    const end = start + rawToken.length;
    cursor = end;
    const normalized = normalizeSearchText(rawToken);
    if (!normalized) continue;
    for (const part of normalized.split(" ")) {
      segments.push({ norm: part, rawStart: start, rawEnd: end });
    }
  }
  if (segments.length === 0) return null;

  const normalizedSegments = segments.map((segment) => segment.norm);
  let best: { alias: PreparedAlias; index: number } | null = null;

  for (const alias of HINT_ALIASES) {
    const index = findTokenSequence(normalizedSegments, alias.tokens);
    if (index < 0) continue;
    if (
      best === null ||
      alias.tokens.length > best.alias.tokens.length ||
      (alias.tokens.length === best.alias.tokens.length && index < best.index)
    ) {
      best = { alias, index };
    }
  }

  if (best === null) return null;

  const first = segments[best.index];
  const last = segments[best.index + best.alias.tokens.length - 1];
  const original = trimmed
    .slice(first.rawStart, last.rawEnd)
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

  if (!original) return null;

  return { original, kanonisch: best.alias.kanonisch };
}
