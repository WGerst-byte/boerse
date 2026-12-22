import type { GlossaryEntry } from "@/lib/types";

/**
 * Reine Such-, Sortier- und Filterlogik für das Finanzlexikon.
 * Ohne React und ohne Browser-Zugriff, damit sie überall gleich arbeitet.
 */

export const ALLE_KATEGORIEN = "Alle";

/** Kleinschreibung, ß -> ss und Akzente entfernen (ä -> a, é -> e, …). */
export function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Zusätzliche Schreibweise mit ausgeschriebenen Umlauten (ä -> ae, ö -> oe,
 * ü -> ue). So findet „boerse“ genauso „Börse“ wie „börse“ oder „borse“.
 */
function expandUmlauts(value: string): string {
  return value
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Wahr, wenn alle Suchwörter (durch Leerzeichen getrennt) irgendwo in
 * Begriff, Kurzerklärung, Langtext oder Beispiel vorkommen.
 * Die Suche ist groß-/kleinschreibungsunabhängig und umlauttolerant.
 */
export function matchesGlossaryQuery(
  entry: GlossaryEntry,
  query: string,
): boolean {
  const tokens = query.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;

  const haystack = [entry.begriff, entry.kurz, entry.lang, entry.beispiel].join(
    " ",
  );
  const haystacks = [normalizeSearchText(haystack), expandUmlauts(haystack)];

  return tokens.every((token) => {
    const varianten = [normalizeSearchText(token), expandUmlauts(token)];
    return varianten.some((variante) =>
      haystacks.some((text) => text.includes(variante)),
    );
  });
}

/** Alphabetisch nach Begriff, deutsch sortiert und ohne Beachtung der Schreibung. */
export function sortGlossaryEntries(
  entries: readonly GlossaryEntry[],
): GlossaryEntry[] {
  return [...entries].sort((a, b) =>
    a.begriff.localeCompare(b.begriff, "de", { sensitivity: "base" }),
  );
}

export function filterGlossaryEntries(
  entries: readonly GlossaryEntry[],
  query: string,
  kategorie: string,
): GlossaryEntry[] {
  const gefiltert = entries.filter(
    (entry) =>
      (kategorie === ALLE_KATEGORIEN || entry.kategorie === kategorie) &&
      matchesGlossaryQuery(entry, query),
  );
  return sortGlossaryEntries(gefiltert);
}

export interface GlossaryNeighbors {
  previous: GlossaryEntry | null;
  next: GlossaryEntry | null;
}

/** Alphabetische Nachbarn für die Vor-/Zurück-Navigation auf der Detailseite. */
export function getGlossaryNeighbors(
  entries: readonly GlossaryEntry[],
  slug: string,
): GlossaryNeighbors {
  const sortiert = sortGlossaryEntries(entries);
  const index = sortiert.findIndex((entry) => entry.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: sortiert[index - 1] ?? null,
    next: sortiert[index + 1] ?? null,
  };
}

export interface GlossaryResultLabelInput {
  anzahl: number;
  gesamt: number;
  suche: string;
  kategorie: string;
}

/** Text für die Trefferzeile, z. B. „3 von 30 Begriffen · Kategorie „Risiko““. */
export function getGlossaryResultLabel({
  anzahl,
  gesamt,
  suche,
  kategorie,
}: GlossaryResultLabelInput): string {
  const suchbegriff = suche.trim();
  if (
    anzahl === gesamt &&
    suchbegriff.length === 0 &&
    kategorie === ALLE_KATEGORIEN
  ) {
    return `Alle ${gesamt} Begriffe · alphabetisch sortiert`;
  }

  const teile = [`${anzahl} von ${gesamt} Begriffen`];
  if (kategorie !== ALLE_KATEGORIEN) teile.push(`Kategorie „${kategorie}“`);
  if (suchbegriff.length > 0) teile.push(`Suche „${suchbegriff}“`);
  return teile.join(" · ");
}
