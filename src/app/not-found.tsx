import Link from "next/link";
import { ArrowLeft, Compass, Search } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
        404 · Seite nicht gefunden
      </p>
      <h1 className="mt-3 text-balance text-3xl font-bold tracking-tight sm:text-4xl">
        Dieser Pfad führt gerade nirgendwohin.
      </h1>
      <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground">
        Die gesuchte Seite gibt es nicht oder sie wurde verschoben. Kein
        Problem – von hier aus findest du zurück zu deinem Finanzpfad.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">
            <ArrowLeft aria-hidden="true" />
            Zum Dashboard
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/suchen">
            <Search aria-hidden="true" />
            Inhalte durchsuchen
          </Link>
        </Button>
      </div>
    </div>
  );
}

