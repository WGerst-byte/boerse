import type { Metadata } from "next";

import { LexikonExplorer } from "@/components/lexikon/LexikonExplorer";
import { getGlossaryCategories, glossaryEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "Finanzlexikon",
  description:
    "30 Finanzbegriffe von Aktie bis Zinseszins – einfach erklärt mit Beispiel, Stolperfalle und verwandten Begriffen. Durchsuche das Lexikon nach Stichwort oder Kategorie.",
};

export default function LexikonPage() {
  return (
    <LexikonExplorer
      entries={glossaryEntries}
      categories={getGlossaryCategories()}
    />
  );
}
