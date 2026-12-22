import Link from "next/link";
import { ArrowRight, BookOpen, Compass, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Platzhalter für Schritt 1 – wird in Schritt 5 durch das personalisierte
 * Dashboard ersetzt.
 */
export default function Page() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-xl border border-border bg-card p-6 shadow-card sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          Dein Finanzpfad beginnt hier
        </span>
        <h1 className="mt-5 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
          Finanzen verstehen. Selbst entscheiden.
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          Finanzwissen für den Start – verständlich, ruhig und ohne
          Verkaufsdruck. Das personalisierte Dashboard folgt im nächsten
          Schritt.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/lernen">
              <BookOpen aria-hidden="true" />
              Lernbereich öffnen
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/onboarding">
              <ShieldCheck aria-hidden="true" />
              Profil starten
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
