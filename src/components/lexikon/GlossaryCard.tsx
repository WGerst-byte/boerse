import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { GlossaryEntry } from "@/lib/types";

export interface GlossaryCardProps {
  entry: GlossaryEntry;
  /** Kompakte Variante für „Verwandte Begriffe“ auf der Detailseite. */
  kompakt?: boolean;
}

const FOKUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Lexikon-Karte: Die ganze Karte ist ein Link auf den Begriff. Sie zeigt
 * Begriff, Kategorie, Kurzerklärung und die Zeile „Mehr lesen“.
 */
export function GlossaryCard({ entry, kompakt = false }: GlossaryCardProps) {
  if (kompakt) {
    return (
      <Link
        href={`/lexikon/${entry.slug}`}
        className={`group flex h-full min-h-11 flex-col gap-1 rounded-lg border border-border/80 bg-card p-4 transition-colors hover:border-blue-200 hover:bg-accent/60 dark:hover:border-blue-500/30 ${FOKUS}`}
      >
        <span className="flex items-start justify-between gap-2">
          <span className="text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-blue-700 dark:group-hover:text-blue-300">
            {entry.begriff}
          </span>
          <ArrowUpRight
            className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-300"
            aria-hidden="true"
          />
        </span>
        <span className="text-xs leading-relaxed text-muted-foreground">
          {entry.kurz}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={`/lexikon/${entry.slug}`}
      data-testid="lexikon-card"
      className={`group flex h-full flex-col rounded-xl border border-border/80 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift dark:hover:border-blue-500/30 ${FOKUS}`}
    >
      <div className="flex items-start justify-between gap-3">
        <Badge variant="secondary">{entry.kategorie}</Badge>
        <ArrowUpRight
          className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-300"
          aria-hidden="true"
        />
      </div>

      <h2 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-blue-700 dark:group-hover:text-blue-300">
        {entry.begriff}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
        {entry.kurz}
      </p>

      <span className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-3 text-sm font-semibold text-blue-700 transition-colors group-hover:text-blue-800 dark:text-blue-300 dark:group-hover:text-blue-200">
        Mehr lesen
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
