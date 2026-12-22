import type { Metadata } from "next";

import { QuizFlow } from "@/components/quiz/QuizFlow";

export const metadata: Metadata = {
  title: "Quiz",
  description:
    "Teste dein Wissen in 20 Fragen zu Börse, Aktien, ETFs, Fonds und Risiko. Nach jeder Antwort gibt es eine Erklärung, am Ende eine Auswertung nach Themengebiet.",
};

export default function QuizPage() {
  return <QuizFlow />;
}
