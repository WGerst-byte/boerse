import { etfs } from "@/lib/content";
import type {
  Ausschuettung,
  Etf,
  Replikation,
  Risikostufe,
} from "@/lib/types";
import { formatProzent, formatRendite, formatVolumen } from "@/lib/utils";

/**
 * Reine, testbare Helfer rund um ETF-Liste, Vergleich und Detailseite.
 *
 * Alle Kennzahlen stammen aus den illustrativen Beispieldaten in
 * src/data/etfs.json. Es werden keine echten Marktdaten geladen.
 */

export const MIN_COMPARE = 2;
export const MAX_COMPARE = 4;

// ---------------------------------------------------------------------------
// Filter-Typen & Beschriftungen
// ---------------------------------------------------------------------------

export type Anlageklasse = "aktien" | "anleihen";
export type AnlageklasseFilter = "alle" | Anlageklasse;
export type AusschuettungFilter = "alle" | Ausschuettung;
export type RegionGroup =
  | "Welt"
  | "USA"
  | "Europa"
  | "Deutschland"
  | "Schwellenländer"
  | "Anleihen";
export type RegionFilter = "alle" | RegionGroup;
export type Sortierung =
  | "name"
  | "ter-aufsteigend"
  | "rendite-absteigend"
  | "volumen-absteigend";

export interface EtfFilterOptions {
  query?: string;
  anlageklasse?: AnlageklasseFilter;
  region?: RegionFilter;
  ausschuettung?: AusschuettungFilter;
  nurNachhaltig?: boolean;
  maxTer?: number | null;
}

/** Kompletter UI-Zustand der Filterleiste (inklusive Sortierung). */
export interface EtfFilterState {
  query: string;
  anlageklasse: AnlageklasseFilter;
  region: RegionFilter;
  ausschuettung: AusschuettungFilter;
  nurNachhaltig: boolean;
  maxTer: number | null;
  sortierung: Sortierung;
}

export const DEFAULT_ETF_FILTERS: EtfFilterState = {
  query: "",
  anlageklasse: "alle",
  region: "alle",
  ausschuettung: "alle",
  nurNachhaltig: false,
  maxTer: null,
  sortierung: "name",
};

export const ANLAGEKLASSE_FILTERWERTE: readonly AnlageklasseFilter[] = [
  "alle",
  "aktien",
  "anleihen",
];

export const ANLAGEKLASSE_LABELS: Record<AnlageklasseFilter, string> = {
  alle: "Alle",
  aktien: "Aktien-ETFs",
  anleihen: "Anleihen-ETFs",
};

export const AUSSCHUETTUNG_FILTERWERTE: readonly AusschuettungFilter[] = [
  "alle",
  "thesaurierend",
  "ausschuettend",
];

export const AUSSCHUETTUNG_FILTER_LABELS: Record<AusschuettungFilter, string> = {
  alle: "Alle",
  thesaurierend: "Thesaurierend",
  ausschuettend: "Ausschüttend",
};

export const REGION_GRUPPEN: readonly RegionGroup[] = [
  "Welt",
  "USA",
  "Europa",
  "Deutschland",
  "Schwellenländer",
  "Anleihen",
];

export const REGION_GRUPPEN_LABELS: Record<RegionGroup, string> = {
  Welt: "Welt",
  USA: "USA",
  Europa: "Europa",
  Deutschland: "Deutschland",
  Schwellenländer: "Schwellenländer",
  Anleihen: "Anleihen",
};

export const SORTIERUNGEN: readonly Sortierung[] = [
  "name",
  "ter-aufsteigend",
  "rendite-absteigend",
  "volumen-absteigend",
];

export const SORTIERUNG_LABELS: Record<Sortierung, string> = {
  name: "Name (A–Z)",
  "ter-aufsteigend": "TER aufsteigend",
  "rendite-absteigend": "Rendite 5J absteigend",
  "volumen-absteigend": "Fondsvolumen absteigend",
};

/** Sinnvolle Kosten-Schwellen für den Select-Filter (TER in Prozent). */
export const TER_FILTER_OPTIONS: readonly {
  wert: number | null;
  label: string;
}[] = [
  { wert: null, label: "Alle" },
  { wert: 0.1, label: "bis 0,10 %" },
  { wert: 0.15, label: "bis 0,15 %" },
  { wert: 0.2, label: "bis 0,20 %" },
  { wert: 0.25, label: "bis 0,25 %" },
];

// ---------------------------------------------------------------------------
// Einordnung einzelner ETFs
// ---------------------------------------------------------------------------

export function isBondEtf(etf: Etf): boolean {
  return etf.sektor === "Anleihen";
}

export function getAnlageklasse(etf: Etf): Anlageklasse {
  return isBondEtf(etf) ? "anleihen" : "aktien";
}

export function getAnlageklasseLabel(etf: Etf): string {
  return isBondEtf(etf) ? "Anleihen-ETF" : "Aktien-ETF";
}

/**
 * Fasst die sehr unterschiedlichen Regionsangaben zu sieben Filtergruppen
 * zusammen. Alle Anleihen-ETFs landen in der Gruppe "Anleihen", weil sich
 * ihre Regionen (Eurozone, USA, Welt) sonst mit den Aktien-Regionen mischen
 * würden und die Auswahl "Anleihen" sonst leer bliebe.
 */
export function getRegionGroup(etf: Etf): RegionGroup {
  if (isBondEtf(etf)) return "Anleihen";

  const region = etf.region.toLowerCase();
  if (region.startsWith("deutschland")) return "Deutschland";
  if (region.startsWith("schwellenländer")) return "Schwellenländer";
  if (region.startsWith("usa")) return "USA";
  if (region.startsWith("europa")) return "Europa";
  return "Welt";
}

const RISIKO_LABELS: Record<Risikostufe, string> = {
  1: "niedrig",
  2: "eher niedrig",
  3: "mittel",
  4: "eher hoch",
  5: "hoch",
};

export function getRisikoLabel(risiko: Risikostufe): string {
  return RISIKO_LABELS[risiko];
}

export function getReplikationLabel(replikation: Replikation): string {
  return replikation === "physisch" ? "Physisch" : "Synthetisch";
}

export function getAusschuettungLabel(ausschuettung: Ausschuettung): string {
  return ausschuettung === "thesaurierend" ? "Thesaurierend" : "Ausschüttend";
}

/**
 * Kürzt lange Fondsnamen für Chips und enge Karten, z. B.
 * "iShares Core MSCI World UCITS ETF" -> "iShares Core MSCI World".
 */
export function getShortEtfName(name: string): string {
  const short = name
    .replace(/\s+UCITS ETF(\s*\([^)]*\))?$/i, "")
    .replace(/\s+ETF(\s*\([^)]*\))?$/i, "")
    .trim();
  return short.length > 0 ? short : name;
}

// ---------------------------------------------------------------------------
// Suche, Filter, Sortierung
// ---------------------------------------------------------------------------

/** Kleinbuchstaben, ohne Akzente/Umlaute und mit einfachen Leerzeichen. */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Filtert ETFs nach Suche, Anlageklasse, Region, Ausschüttung,
 * Nachhaltigkeit und maximalen Kosten. Alle Kriterien wirken zusammen.
 * Die Reihenfolge der Eingabe bleibt erhalten (Sortierung separat).
 */
export function filterEtfs(
  liste: readonly Etf[],
  optionen: EtfFilterOptions = {},
): Etf[] {
  const tokens = normalizeSearchText(optionen.query ?? "")
    .split(" ")
    .filter(Boolean);

  return liste.filter((etf) => {
    if (
      optionen.anlageklasse &&
      optionen.anlageklasse !== "alle" &&
      getAnlageklasse(etf) !== optionen.anlageklasse
    ) {
      return false;
    }

    if (
      optionen.region &&
      optionen.region !== "alle" &&
      getRegionGroup(etf) !== optionen.region
    ) {
      return false;
    }

    if (
      optionen.ausschuettung &&
      optionen.ausschuettung !== "alle" &&
      etf.ausschuettung !== optionen.ausschuettung
    ) {
      return false;
    }

    if (optionen.nurNachhaltig && !etf.nachhaltig) return false;

    if (typeof optionen.maxTer === "number" && etf.ter > optionen.maxTer + 1e-9) {
      return false;
    }

    if (tokens.length > 0) {
      // Suche über Name, Anbieter, ISIN, WKN, Region und Sektor.
      const heuhaufen = normalizeSearchText(
        [etf.name, etf.anbieter, etf.isin, etf.wkn, etf.region, etf.sektor].join(
          " ",
        ),
      );
      if (!tokens.every((token) => heuhaufen.includes(token))) return false;
    }

    return true;
  });
}

/** Sortiert eine Kopie der Liste; die Eingabe bleibt unverändert. */
export function sortEtfs(
  liste: readonly Etf[],
  sortierung: Sortierung = "name",
): Etf[] {
  const nachName = (a: Etf, b: Etf) =>
    a.name.localeCompare(b.name, "de", { sensitivity: "base" });

  return [...liste].sort((a, b) => {
    switch (sortierung) {
      case "ter-aufsteigend":
        return a.ter - b.ter || nachName(a, b);
      case "rendite-absteigend":
        return b.rendite_5j_pa - a.rendite_5j_pa || nachName(a, b);
      case "volumen-absteigend":
        return b.fondsvolumen_mio - a.fondsvolumen_mio || nachName(a, b);
      case "name":
      default:
        return nachName(a, b);
    }
  });
}

/** Zählt gesetzte Filter inklusive Sortierung (für „Filter zurücksetzen“). */
export function countActiveFilters(filters: EtfFilterState): number {
  let count = 0;
  if (filters.query.trim().length > 0) count += 1;
  if (filters.anlageklasse !== "alle") count += 1;
  if (filters.region !== "alle") count += 1;
  if (filters.ausschuettung !== "alle") count += 1;
  if (filters.nurNachhaltig) count += 1;
  if (filters.maxTer !== null) count += 1;
  if (filters.sortierung !== "name") count += 1;
  return count;
}

// ---------------------------------------------------------------------------
// Deep-Link / Vergleichsauswahl
// ---------------------------------------------------------------------------

/**
 * Liest `?ids=id1,id2` aus: trimmt, entfernt Unbekanntes und Duplikate,
 * behält die Reihenfolge und begrenzt auf maximal vier ETFs.
 */
export function parseIdsParam(
  value: string | null | undefined,
  validIds: readonly string[] = etfs.map((etf) => etf.id),
  max = MAX_COMPARE,
): string[] {
  if (!value) return [];

  const erlaubt = new Set(validIds);
  const limit = Math.max(0, max);
  const ergebnis: string[] = [];

  for (const roh of value.split(",")) {
    const id = roh.trim();
    if (!id || !erlaubt.has(id) || ergebnis.includes(id)) continue;
    ergebnis.push(id);
    if (ergebnis.length >= limit) break;
  }

  return ergebnis;
}

/**
 * Baut den Deep-Link `/vergleichen?ids=...`. Entfernt Duplikate und
 * begrenzt auf maximal vier IDs. Ohne IDs geht es zur Auswahl zurück.
 */
export function buildCompareHref(ids: readonly string[]): string {
  const gesehen = new Set<string>();
  const eindeutig: string[] = [];

  for (const roh of ids) {
    const id = roh.trim();
    if (!id || gesehen.has(id)) continue;
    gesehen.add(id);
    eindeutig.push(id);
    if (eindeutig.length >= MAX_COMPARE) break;
  }

  if (eindeutig.length === 0) return "/vergleichen";
  return `/vergleichen?ids=${eindeutig.map(encodeURIComponent).join(",")}`;
}

// ---------------------------------------------------------------------------
// Ähnliche ETFs (deterministisch, ohne Zufall)
// ---------------------------------------------------------------------------

/**
 * Ermittelt bis zu drei ähnliche ETFs. Die Reihenfolge ist deterministisch:
 * gleiche Anlageklasse, gleicher Sektor und gleiche Regionsgruppe zählen am
 * meisten; danach entscheiden Währung, Ausschüttung, Nachhaltigkeit,
 * Kostenabstand und schließlich der Name. Der ETF selbst ist nie dabei.
 */
export function getSimilarEtfs(
  etf: Etf,
  liste: readonly Etf[] = etfs,
  limit = 3,
): Etf[] {
  const basisklasse = getAnlageklasse(etf);
  const basisregion = getRegionGroup(etf);

  return liste
    .filter((kandidat) => kandidat.id !== etf.id)
    .map((kandidat) => {
      let score = 0;
      if (getAnlageklasse(kandidat) === basisklasse) score += 40;
      if (kandidat.sektor === etf.sektor) score += 20;
      if (getRegionGroup(kandidat) === basisregion) {
        score += 15;
      } else if (
        basisregion === "Schwellenländer" ||
        getRegionGroup(kandidat) === "Schwellenländer"
      ) {
        // Entwickelte Märkte und Schwellenländer sind sich ferner als zwei
        // entwickelte Regionen – das hält die Auswahl nachvollziehbar.
        score -= 5;
      }
      if (kandidat.region === etf.region) score += 10;
      if (kandidat.waehrung === etf.waehrung) score += 4;
      if (kandidat.ausschuettung === etf.ausschuettung) score += 3;
      if (kandidat.nachhaltig === etf.nachhaltig) score += 2;
      if (kandidat.sparplanfaehig === etf.sparplanfaehig) score += 1;

      return {
        kandidat,
        score,
        kostenabstand: Math.abs(kandidat.ter - etf.ter),
      };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.kostenabstand - b.kostenabstand ||
        a.kandidat.name.localeCompare(b.kandidat.name, "de", {
          sensitivity: "base",
        }),
    )
    .slice(0, Math.max(0, limit))
    .map((eintrag) => eintrag.kandidat);
}

// ---------------------------------------------------------------------------
// Vergleichstabelle
// ---------------------------------------------------------------------------

export interface CompareRow {
  key: string;
  /** Klartext-Label für die erste Spalte bzw. die Mobile-Karte. */
  label: string;
  /** Kurze Erklärung, sichtbar direkt unter dem Label. */
  hint?: string;
  value: (etf: Etf) => string;
}

/**
 * Zeilen der Vergleichstabelle. Die Werte sind reine Strings, damit
 * Desktop-Tabelle und Mobile-Karten exakt dieselben Kennzahlen zeigen.
 */
export const COMPARE_ROWS: readonly CompareRow[] = [
  {
    key: "anbieter",
    label: "Anbieter",
    value: (etf) => etf.anbieter,
  },
  {
    key: "kennnummern",
    label: "ISIN / WKN",
    value: (etf) => `${etf.isin} · ${etf.wkn}`,
  },
  {
    key: "anlageklasse",
    label: "Anlageklasse",
    value: (etf) => getAnlageklasseLabel(etf),
  },
  {
    key: "region",
    label: "Region",
    value: (etf) => etf.region,
  },
  {
    key: "sektor",
    label: "Sektor",
    value: (etf) => etf.sektor,
  },
  {
    key: "ter",
    label: "Kosten pro Jahr (TER)",
    hint: "Laufende Gebühren des Fonds",
    value: (etf) => formatProzent(etf.ter, 2),
  },
  {
    key: "volumen",
    label: "Fondsvolumen",
    hint: "Gesamtes angelegtes Geld",
    value: (etf) => formatVolumen(etf.fondsvolumen_mio),
  },
  {
    key: "alter",
    label: "Alter",
    hint: "Jahre seit Auflage",
    value: (etf) => `${etf.alter_jahre} Jahre`,
  },
  {
    key: "replikation",
    label: "Replikation",
    hint: "Art der Indexnachbildung",
    value: (etf) => getReplikationLabel(etf.replikation),
  },
  {
    key: "ausschuettung",
    label: "Ausschüttung",
    hint: "Auszahlen oder wieder anlegen",
    value: (etf) => getAusschuettungLabel(etf.ausschuettung),
  },
  {
    key: "nachhaltigkeit",
    label: "Nachhaltigkeit",
    hint: "Berücksichtigt Nachhaltigkeitskriterien",
    value: (etf) => (etf.nachhaltig ? "Ja" : "Nein"),
  },
  {
    key: "sparplan",
    label: "Sparplanfähig",
    hint: "Regelmäßig besparbar",
    value: (etf) => (etf.sparplanfaehig ? "Ja" : "Nein"),
  },
  {
    key: "waehrung",
    label: "Währung",
    hint: "Fondswährung",
    value: (etf) => etf.waehrung,
  },
  {
    key: "risiko",
    label: "Risiko",
    hint: "Skala 1 = niedrig bis 5 = hoch",
    value: (etf) => `${etf.risiko} / 5`,
  },
  {
    key: "rendite",
    label: "Rendite 5 Jahre",
    hint: "Historischer Durchschnitt pro Jahr, keine Prognose",
    value: (etf) => formatRendite(etf.rendite_5j_pa),
  },
  {
    key: "tracking",
    label: "Tracking-Differenz",
    hint: "Abweichung vom Index; je kleiner, desto näher",
    value: (etf) => formatProzent(etf.tracking_difference, 2),
  },
];

// ---------------------------------------------------------------------------
// Chancen & Risiken (abhängig von Anlageklasse, Region und Sektor)
// ---------------------------------------------------------------------------

export interface ChancenRisiken {
  chancen: string[];
  risiken: string[];
}

/**
 * Erzeugt allgemeine Bildungsaussagen zu Chancen und Risiken eines ETFs.
 * Bewusst ohne Renditeversprechen; der Totalverlust-Hinweis ist immer dabei.
 */
export function getChancenUndRisiken(etf: Etf): ChancenRisiken {
  const anleihe = isBondEtf(etf);
  const region = etf.region.toLowerCase();
  const regionGruppe = getRegionGroup(etf);
  const technologie = etf.sektor === "Technologie";
  const schwellenlaender = regionGruppe === "Schwellenländer";
  const staatsanleihen =
    region.includes("staatsanleihen") ||
    region.includes("treasury") ||
    /government/i.test(etf.name);
  const unternehmensanleihen = region.includes("unternehmensanleihen");
  const grueneAnleihen = region.includes("grüne anleihen");
  const weltanleihen = region.includes("welt") && anleihe;
  const niedrigeKosten = etf.ter <= 0.15;

  const chancen: string[] = [];
  const risiken: string[] = [];

  if (anleihe) {
    chancen.push(
      "Anleihen-ETFs können regelmäßige Zinszahlungen liefern und machen ein Portfolio weniger stark von Aktienkursen abhängig.",
    );

    if (unternehmensanleihen) {
      chancen.push(
        "Unternehmensanleihen bieten oft etwas höhere Zinsen als Staatsanleihen – dafür ist das Kreditrisiko höher.",
      );
    } else if (grueneAnleihen) {
      chancen.push(
        "Grüne Anleihen finanzieren Projekte mit ökologischem Nutzen – so verbindest du Anleihen mit Nachhaltigkeit.",
      );
    } else if (staatsanleihen) {
      chancen.push(
        "Staatsanleihen gelten als vergleichsweise verlässliche Schuldner und werden oft als stabilisierender Baustein genutzt.",
      );
    } else if (weltanleihen) {
      chancen.push(
        "Die breite Streuung über Länder, Währungen und Schuldner verteilt Zins- und Kreditrisiken auf viele Schultern.",
      );
    }

    risiken.push(
      "Anleihen-ETFs reagieren auf Zinsänderungen: Steigen die Zinsen, können die Kurse fallen.",
    );

    if (unternehmensanleihen) {
      risiken.push(
        "Unternehmensanleihen tragen ein Kreditrisiko: Fällt ein Schuldner aus oder wird er herabgestuft, kann das den Fonds belasten.",
      );
    } else {
      risiken.push(
        "Es besteht ein Kreditrisiko: Fällt ein Schuldner aus, kann das den Fonds belasten.",
      );
    }

    if (grueneAnleihen) {
      risiken.push(
        "Die Auswahl ist auf grüne Anleihen begrenzt. Der Fonds kann sich anders entwickeln als der breite Anleihenmarkt.",
      );
    }

    if (weltanleihen) {
      risiken.push(
        "Weil der Fonds Anleihen in verschiedenen Währungen hält, können Wechselkurse das Ergebnis beeinflussen.",
      );
    } else if (etf.waehrung === "USD") {
      risiken.push(
        "Der Fonds wird in US-Dollar geführt. Wechselkurse zwischen Dollar und Euro können das Ergebnis in Euro beeinflussen.",
      );
    }
  } else {
    if (technologie) {
      chancen.push(
        "Der Fonds bündelt Unternehmen aus dem Technologiesektor. Wächst diese Branche, kann der Fonds überproportional davon profitieren – eine Chance, keine Garantie.",
      );
    } else {
      chancen.push(
        "Viele Unternehmen in einem Fonds verteilen das Risiko breiter als eine einzelne Aktie. Fällt ein Unternehmen aus, wirkt das weniger stark.",
      );
    }

    if (schwellenlaender) {
      chancen.push(
        "Schwellenländer können stärker wachsen als etablierte Märkte. Der Fonds ermöglicht dir, an dieser Entwicklung teilzuhaben – ohne Garantie.",
      );
    } else if (regionGruppe === "Welt" && region.includes("schwellenländer")) {
      chancen.push(
        "Der Fonds verbindet entwickelte Märkte mit Schwellenländern und bildet so einen großen Teil des Weltmarkts in einem Produkt ab.",
      );
    } else if (regionGruppe === "Welt") {
      chancen.push(
        "Der Fonds bildet viele entwickelte Märkte in einem einzigen Produkt ab – du musst nicht einzelne Länder auswählen.",
      );
    } else if (regionGruppe === "USA") {
      chancen.push(
        "Der US-Aktienmarkt ist der größte der Welt. Der Fonds bündelt viele große und bekannte Unternehmen in einem Produkt.",
      );
    } else if (regionGruppe === "Deutschland") {
      chancen.push(
        "Der Fonds umfasst die größten börsennotierten Unternehmen Deutschlands und bildet den deutschen Markt in einem Produkt ab.",
      );
    } else if (regionGruppe === "Europa") {
      chancen.push(
        "Der Fonds bündelt etablierte Unternehmen aus vielen europäischen Ländern und Branchen in einem Produkt.",
      );
    }

    risiken.push(
      "Aktienkurse können stark schwanken. Auch breit gestreute Aktien-ETFs können deutlich fallen.",
    );

    if (
      regionGruppe === "USA" ||
      regionGruppe === "Europa" ||
      regionGruppe === "Deutschland"
    ) {
      risiken.push(
        "Der Fonds konzentriert sich auf einen Markt. Entwicklungen genau dort wirken sich stärker aus, weil die Streuung über andere Länder fehlt.",
      );
    }

    if (schwellenlaender) {
      risiken.push(
        "Schwellenländer können stärker schwanken als entwickelte Märkte. Dazu kommen politische, wirtschaftliche und Währungsrisiken.",
      );
    }

    if (technologie) {
      risiken.push(
        "Die Konzentration auf eine Branche ist ein Klumpenrisiko: Fällt die Technologiebranche, trifft es den Fonds besonders stark.",
      );
    }

    if (etf.nachhaltig) {
      risiken.push(
        "Nachhaltigkeitskriterien schränken das Anlageuniversum ein. Der ETF kann sich dadurch anders entwickeln als ein breiter Index.",
      );
    }

    if (etf.waehrung === "USD") {
      risiken.push(
        "Der Fonds wird in US-Dollar geführt. Wechselkurse zwischen Dollar und Euro können das Ergebnis in Euro beeinflussen.",
      );
    }
  }

  if (etf.nachhaltig && !anleihe) {
    chancen.push(
      "Nachhaltigkeitskriterien schließen Unternehmen mit kritischen Geschäftsfeldern aus. So kannst du eher im Einklang mit deinen Werten anlegen.",
    );
  }

  if (anleihe && etf.nachhaltig && !grueneAnleihen) {
    chancen.push(
      "Nachhaltigkeitskriterien schließen Emittenten mit kritischen Geschäftspraktiken aus.",
    );
  }

  if (niedrigeKosten) {
    chancen.push(
      `Die laufenden Kosten sind mit ${formatProzent(etf.ter, 2)} pro Jahr verhältnismäßig niedrig. Das lässt mehr von der Wertentwicklung im Fonds.`,
    );
  }

  if (anleihe && etf.nachhaltig) {
    risiken.push(
      "Nachhaltigkeitskriterien schränken das Anlageuniversum ein. Der Fonds kann sich dadurch anders entwickeln als ein breiter Anleihenindex.",
    );
  }

  risiken.push(
    "Ein Totalverlust des eingesetzten Kapitals ist bei einer Geldanlage nicht ausgeschlossen.",
  );

  return {
    chancen: Array.from(new Set(chancen)),
    risiken: Array.from(new Set(risiken)),
  };
}

// ---------------------------------------------------------------------------
// Erklärtexte (Klartext statt Finanzjargon)
// ---------------------------------------------------------------------------

export interface HilfeEintrag {
  begriff: string;
  erklaerung: string;
}

export const KENNZAHLEN_HILFE = {
  ter: {
    begriff: "Kosten pro Jahr (TER)",
    erklaerung:
      "Die TER sind die laufenden Gebühren eines ETFs. Sie werden dem Fondsvermögen jährlich entnommen – unabhängig davon, ob der Kurs steigt oder fällt.",
  },
  rendite: {
    begriff: "Rendite 5 Jahre",
    erklaerung:
      "Durchschnittliche Wertentwicklung pro Jahr über die letzten fünf Jahre. Historische Werte sind keine Prognose für die Zukunft.",
  },
  risiko: {
    begriff: "Risiko",
    erklaerung:
      "Skala von 1 = niedrig bis 5 = hoch. Sie zeigt, wie stark der Wert eines ETFs schwanken kann (Volatilität) – und damit, wie unruhig die Reise sein kann.",
  },
  volatilitaet: {
    begriff: "Volatilität (Schwankung)",
    erklaerung:
      "Wie stark der Kurs um seinen Durchschnitt herum schwankt. Eine höhere Volatilität bedeutet größere mögliche Ausschläge nach oben und unten.",
  },
  tracking: {
    begriff: "Tracking-Differenz",
    erklaerung:
      "Abweichung der ETF-Wertentwicklung vom Index in Prozentpunkten pro Jahr. Je kleiner der Wert, desto näher liegt der ETF am Index.",
  },
  replikation: {
    begriff: "Replikation",
    erklaerung:
      "Art, wie der ETF den Index nachbildet: Physisch bedeutet, der Fonds kauft die echten Wertpapiere. Synthetisch bedeutet, er bildet den Index über Tauschgeschäfte mit einer Bank nach.",
  },
  ausschuettung: {
    begriff: "Ausschüttung",
    erklaerung:
      "Ausschüttende ETFs zahlen Erträge an die Anleger aus. Thesaurierende ETFs legen die Erträge automatisch wieder im Fonds an.",
  },
  volumen: {
    begriff: "Fondsvolumen",
    erklaerung:
      "Gesamtes Geld, das im Fonds angelegt ist. Ein großes Volumen spricht oft für einen etablierten, liquiden Fonds – eine Garantie ist es nicht.",
  },
  alter: {
    begriff: "Alter",
    erklaerung:
      "Zeit seit Auflage des Fonds. Eine längere Historie hilft beim Einordnen, sagt aber nichts über künftige Erträge aus.",
  },
  waehrung: {
    begriff: "Währung",
    erklaerung:
      "Währung, in der der Fonds geführt wird. Bei Fremdwährungen können Wechselkurse das Ergebnis für dich beeinflussen – auch wenn der Index selbst stabil bleibt.",
  },
  nachhaltigkeit: {
    begriff: "Nachhaltigkeit",
    erklaerung:
      "Der Fonds berücksichtigt Umwelt-, Sozial- und Unternehmensführungs-Kriterien. Das kann die Auswahl einschränken und zu anderen Ergebnissen führen als bei einem breiten Index.",
  },
  isinWkn: {
    begriff: "ISIN & WKN",
    erklaerung:
      "Eindeutige Kennnummern des Fonds. Mit der ISIN (international) oder der WKN (deutsch) findest du ihn bei deiner Bank oder in der Suche.",
  },
  sparplan: {
    begriff: "Sparplanfähig",
    erklaerung:
      "Der ETF kann über einen regelmäßigen Sparplan bespart werden. Ob er bei deiner Bank verfügbar ist, musst du dort prüfen.",
  },
} as const satisfies Record<string, HilfeEintrag>;

/** Alle Erklärungen für den Kasten „Kennzahlen einfach erklärt“ auf der Detailseite. */
export const DETAIL_KENNZAHLEN_HILFE: readonly HilfeEintrag[] = [
  KENNZAHLEN_HILFE.ter,
  KENNZAHLEN_HILFE.rendite,
  KENNZAHLEN_HILFE.risiko,
  KENNZAHLEN_HILFE.volatilitaet,
  KENNZAHLEN_HILFE.tracking,
  KENNZAHLEN_HILFE.replikation,
  KENNZAHLEN_HILFE.ausschuettung,
  KENNZAHLEN_HILFE.volumen,
  KENNZAHLEN_HILFE.waehrung,
  KENNZAHLEN_HILFE.nachhaltigkeit,
  KENNZAHLEN_HILFE.isinWkn,
  KENNZAHLEN_HILFE.alter,
  KENNZAHLEN_HILFE.sparplan,
];

/** Kompakte Legende für die Vergleichsansicht. */
export const COMPARE_LEGEND: readonly HilfeEintrag[] = [
  KENNZAHLEN_HILFE.ter,
  KENNZAHLEN_HILFE.rendite,
  KENNZAHLEN_HILFE.risiko,
  KENNZAHLEN_HILFE.tracking,
  KENNZAHLEN_HILFE.replikation,
  KENNZAHLEN_HILFE.ausschuettung,
  KENNZAHLEN_HILFE.volumen,
  KENNZAHLEN_HILFE.waehrung,
];

/** Kurzer Hinweis, der in Vergleich und Detailseite sichtbar sein muss. */
export const COMPARE_DATA_NOTE =
  "Beispieldaten, keine Anlageberatung; Renditen sind historisch und keine Prognose. Investitionen sind mit Risiken bis hin zum Totalverlust verbunden.";
