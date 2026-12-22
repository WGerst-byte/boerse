import {
  BarChart3,
  CircleHelp,
  Landmark,
  Layers,
  PieChart,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

/**
 * Icon-Zuordnung für die fünf Quiz-Kategorien. Die Namen entsprechen den
 * Kategorien aus src/data/quiz.json; Unbekanntes erhält ein Fragezeichen.
 */
const KATEGORIE_ICONS: Record<string, LucideIcon> = {
  "Börse Basics": Landmark,
  Aktien: BarChart3,
  ETFs: Layers,
  Fonds: PieChart,
  "Risiko & Diversifikation": ShieldCheck,
};

export function getQuizCategoryIcon(kategorie: string): LucideIcon {
  return KATEGORIE_ICONS[kategorie] ?? CircleHelp;
}
