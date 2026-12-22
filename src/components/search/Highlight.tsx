import { normalizeSearchText } from "@/lib/search";

interface MatchRange {
  start: number;
  end: number;
}

/**
 * Normalisiert einen Text zeichenweise und merkt sich für jedes normalisierte
 * Zeichen die Position im Original. So können Treffer im Originaltext markiert
 * werden, obwohl die Suche mit ausgeschriebenen Umlauten arbeitet
 * (z. B. „boerse“ → „Börse“ oder „ausschuettung“ → „Ausschüttung“).
 */
function normalizeWithMap(text: string): { normalized: string; map: number[] } {
  let normalized = "";
  const map: number[] = [];

  for (let index = 0; index < text.length; index += 1) {
    const piece = normalizeSearchText(text[index]);
    if (!piece) {
      if (normalized.length > 0 && !normalized.endsWith(" ")) {
        normalized += " ";
        map.push(index);
      }
      continue;
    }
    for (let offset = 0; offset < piece.length; offset += 1) {
      normalized += piece[offset];
      map.push(index);
    }
  }

  return { normalized, map };
}

function getMatchRanges(text: string, terms: readonly string[]): MatchRange[] {
  if (!text || terms.length === 0) return [];

  const { normalized, map } = normalizeWithMap(text);
  if (!normalized) return [];

  const ranges: MatchRange[] = [];
  for (const term of terms) {
    if (term.length < 2) continue;
    let from = 0;
    while (from <= normalized.length - term.length) {
      const at = normalized.indexOf(term, from);
      if (at === -1) break;
      const start = map[at];
      const end = map[at + term.length - 1] + 1;
      if (end > start) ranges.push({ start, end });
      from = at + term.length;
    }
  }

  ranges.sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: MatchRange[] = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) {
      last.end = Math.max(last.end, range.end);
    } else {
      merged.push({ ...range });
    }
  }
  return merged;
}

/**
 * Markiert Suchbegriffe im Titel oder Auszug. Die Ausgabe besteht ausschließlich
 * aus React-Segmenten (kein dangerouslySetInnerHTML) – Nutzereingaben können
 * also kein HTML einschleusen.
 */
export function HighlightText({
  text,
  terms,
}: {
  text: string;
  terms: readonly string[];
}) {
  const ranges = getMatchRanges(text, terms);
  if (ranges.length === 0) return <>{text}</>;

  const parts: React.ReactNode[] = [];
  let cursor = 0;

  ranges.forEach((range, index) => {
    if (range.start > cursor) parts.push(text.slice(cursor, range.start));
    parts.push(
      <mark
        key={`highlight-${index}`}
        className="rounded-[3px] bg-blue-100 px-0.5 font-bold text-foreground dark:bg-blue-500/25 dark:text-blue-50"
      >
        {text.slice(range.start, range.end)}
      </mark>,
    );
    cursor = range.end;
  });

  if (cursor < text.length) parts.push(text.slice(cursor));

  return <>{parts}</>;
}
