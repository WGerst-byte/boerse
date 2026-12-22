import type {
  Horizont,
  Prioritaet,
  Risikoprofil,
  Vorwissen,
  Ziel,
} from "@/lib/types";

export interface ProfileOption<T extends string> {
  value: T;
  label: string;
  beschreibung: string;
}

export const VORWISSEN_OPTIONEN: ProfileOption<Vorwissen>[] = [
  {
    value: "anfaenger",
    label: "Anfänger",
    beschreibung:
      "Ich starte bei null und möchte die Grundlagen in Ruhe verstehen.",
  },
  {
    value: "grundkenntnisse",
    label: "Grundkenntnisse",
    beschreibung:
      "Ich kenne Begriffe wie Aktie und ETF, habe aber noch wenig investiert.",
  },
  {
    value: "fortgeschritten",
    label: "Fortgeschritten",
    beschreibung:
      "Ich habe schon Erfahrung und möchte mein Wissen gezielt vertiefen.",
  },
];

export const ZIEL_OPTIONEN: ProfileOption<Ziel>[] = [
  {
    value: "vermoegen",
    label: "Vermögen aufbauen",
    beschreibung:
      "Ich möchte Schritt für Schritt ein finanzielles Polster aufbauen.",
  },
  {
    value: "altersvorsorge",
    label: "Altersvorsorge",
    beschreibung: "Ich möchte langfristig für die Zeit nach dem Berufsleben vorsorgen.",
  },
  {
    value: "dividenden",
    label: "Dividenden",
    beschreibung:
      "Ich möchte regelmäßige Gewinnausschüttungen von Unternehmen nutzen.",
  },
  {
    value: "nachhaltig",
    label: "Nachhaltig",
    beschreibung:
      "Ökologische und soziale Kriterien sollen bei meiner Geldanlage zählen.",
  },
  {
    value: "breite_streuung",
    label: "Breite Streuung",
    beschreibung:
      "Ich möchte mein Geld möglichst breit über Länder und Unternehmen verteilen.",
  },
  {
    value: "einzelaktien",
    label: "Einzelaktien verstehen",
    beschreibung:
      "Ich möchte Unternehmen und ihre Aktien besser einschätzen lernen. Die Aktienanalyse folgt in einer späteren Phase.",
  },
];

export const HORIZONT_OPTIONEN: ProfileOption<Horizont>[] = [
  {
    value: "kurz",
    label: "Weniger als 3 Jahre",
    beschreibung:
      "Kurzfristig: Ich brauche das Geld bald wieder und möchte nur begrenzte Schwankungen.",
  },
  {
    value: "mittel",
    label: "3 bis 10 Jahre",
    beschreibung:
      "Mittelfristig: Ich kann zwischenzeitliche Schwankungen eher aussitzen.",
  },
  {
    value: "lang",
    label: "Mehr als 10 Jahre",
    beschreibung:
      "Langfristig: Ich habe Zeit, Marktschwankungen auszusitzen und möchte langfristig wachsen.",
  },
];

export const RISIKO_OPTIONEN: ProfileOption<Risikoprofil>[] = [
  {
    value: "niedrig",
    label: "Niedrig",
    beschreibung:
      "Ich möchte möglichst wenig Schwankung und bin mit kleineren, ruhigeren Erträgen zufrieden.",
  },
  {
    value: "mittel",
    label: "Mittel",
    beschreibung:
      "Ich kann zeitweise deutlich fallende Kurse aushalten und möchte eine Balance aus Chance und Sicherheit.",
  },
  {
    value: "hoch",
    label: "Hoch",
    beschreibung:
      "Ich bin bereit, für höhere langfristige Chancen auch größere zwischenzeitliche Verluste zu akzeptieren.",
  },
];

export const PRIORITAET_OPTIONEN: ProfileOption<Prioritaet>[] = [
  {
    value: "kosten",
    label: "Geringe Kosten",
    beschreibung: "Ich achte auf niedrige laufende Gebühren.",
  },
  {
    value: "ausschuettungen",
    label: "Ausschüttungen",
    beschreibung: "Ich möchte Erträge regelmäßig ausgezahlt bekommen.",
  },
  {
    value: "nachhaltigkeit",
    label: "Nachhaltigkeit",
    beschreibung: "Ökologische und soziale Kriterien sind mir wichtig.",
  },
  {
    value: "weltweit",
    label: "Weltweite Streuung",
    beschreibung: "Ich möchte in viele Länder und Märkte investieren.",
  },
  {
    value: "schwellenlaender",
    label: "Schwellenländer",
    beschreibung:
      "Ich möchte aufstrebende Volkswirtschaften wie Indien oder Brasilien einbeziehen.",
  },
];

function labelFor<T extends string>(
  options: ProfileOption<T>[],
  value: T | null | undefined,
  fallback = "Nicht angegeben",
) {
  if (!value) return fallback;
  return options.find((option) => option.value === value)?.label ?? fallback;
}

export function getVorwissenLabel(value: Vorwissen | null | undefined) {
  return labelFor(VORWISSEN_OPTIONEN, value);
}

export function getZielLabel(value: Ziel | null | undefined) {
  return labelFor(ZIEL_OPTIONEN, value);
}

export function getHorizontLabel(value: Horizont | null | undefined) {
  return labelFor(HORIZONT_OPTIONEN, value);
}

export function getRisikoLabel(value: Risikoprofil | null | undefined) {
  return labelFor(RISIKO_OPTIONEN, value);
}

export function getPrioritaetLabel(value: Prioritaet) {
  return (
    PRIORITAET_OPTIONEN.find((option) => option.value === value)?.label ?? value
  );
}

export function getPrioritaetenLabels(values: Prioritaet[]) {
  return values.map(getPrioritaetLabel);
}

