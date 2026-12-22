"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Freundlicher Fehlerzustand für unerwartete Laufzeitfehler.
 * Lokale Daten bleiben dabei erhalten.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Nur für die lokale Fehlersuche; es werden keine Daten übertragen.
    console.error("Unerwarteter Fehler in Finanzpfad:", error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
        <AlertTriangle className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
        Etwas ist schiefgelaufen
      </p>
      <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
        Diese Seite konnte gerade nicht geladen werden.
      </h1>
      <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground">
        Deine lokal gespeicherten Angaben, dein Lernfortschritt und deine
        Watchlist sind davon nicht betroffen. Versuche es noch einmal oder
        kehre zum Dashboard zurück.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button type="button" onClick={() => reset()}>
          <RotateCcw aria-hidden="true" />
          Erneut versuchen
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Zum Dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
