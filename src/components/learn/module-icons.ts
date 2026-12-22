import {
  BarChart3,
  BookOpen,
  Landmark,
  Layers,
  PieChart,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

/**
 * Ruhige, wiedererkennbare Icon-Zuordnung für die fünf Lernmodule.
 * Unbekannte Modul-IDs erhalten bewusst ein neutrales Buch-Icon.
 */
const MODULE_ICONS: Record<string, LucideIcon> = {
  "boerse-basics": Landmark,
  aktien: BarChart3,
  etfs: Layers,
  fonds: PieChart,
  "risiko-diversifikation": ShieldCheck,
};

export function getModuleIcon(moduleId: string): LucideIcon {
  return MODULE_ICONS[moduleId] ?? BookOpen;
}
