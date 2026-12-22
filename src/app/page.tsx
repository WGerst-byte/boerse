import type { Metadata } from "next";

import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = {
  title: "Dein Dashboard",
  description:
    "Dein persönliches Dashboard bei Finanzpfad: Lernfortschritt, passende ETF-Beispiele und die nächsten Schritte auf deinem Finanzpfad.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
