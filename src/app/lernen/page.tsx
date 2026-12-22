import type { Metadata } from "next";

import { LearnOverview } from "@/components/learn/LearnOverview";

export const metadata: Metadata = {
  title: "Lernbereich",
  description:
    "Lerne in fünf Modulen und 15 kurzen Lektionen, wie Börse, Aktien, ETFs, Fonds und Risiko funktionieren – in deinem Tempo und mit dauerhaft gespeichertem Fortschritt.",
};

export default function LernbereichPage() {
  return <LearnOverview />;
}
