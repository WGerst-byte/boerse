import type { Metadata } from "next";

import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const metadata: Metadata = {
  title: "Dein Anlegerprofil",
  description:
    "Beantworte sechs kurze Fragen zu Vorwissen, Ziel, Horizont, Risiko und Sparrate. Daraus entsteht dein persönlicher Startpunkt bei Finanzpfad.",
};

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
