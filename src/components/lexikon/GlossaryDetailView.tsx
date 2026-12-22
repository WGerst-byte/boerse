import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Clock,
  Lightbulb,
  Link2,
  TriangleAlert,
} from "lucide-react";

import { GlossaryCard } from "@/components/lexikon/GlossaryCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { GlossaryEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface GlossaryDetailViewProps {
  entry: GlossaryEntry;
  related: readonly GlossaryEntry[];
  previous: GlossaryEntry | null;
  next: GlossaryEntry | null;
}

const FOKUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function getLesezeit(entry: GlossaryEntry): number {
  const woerter = [entry.lang, entry.beispiel, entry.stolperfalle]
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(woerter / 130));
}

/**
 * Detailansicht eines Lexikon-Begriffs: Lead, Lang-Erklärung, Beispiel,
 * Stolperfalle, verwandte Begriffe und alphabetische Navigation.
 */
export function GlossaryDetailView({
  entry,
  related,
  previous,
  next,
}: GlossaryDetailViewProps) {
  const lesezeit = getLesezeit(entry);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Breadcrumb */}
      <nav aria-label="Brotkrümelnavigation">
        <ol className="flex flex-wrap items-center gap-x-1 text-sm">
          <li>
            <Link
              href="/lexikon"
              className={cn(
                "-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground",
                FOKUS,
              )}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Lexikon
            </Link>
          </li>
          <li
            aria-hidden="true"
            className="flex items-center text-muted-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </li>
          <li
            aria-current="page"
            className="flex min-h-11 items-center px-1 font-medium text-foreground"
          >
            {entry.begriff}
          </li>
        </ol>
      </nav>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <article
          aria-labelledby="begriff-titel"
          className="min-w-0 rounded-xl border border-border/80 bg-card p-5 shadow-card sm:p-7 lg:p-8"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" data-testid="lexikon-kategorie">
              {entry.kategorie}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              ca. {lesezeit} Min. Lesezeit
            </span>
          </div>

          <h1
            id="begriff-titel"
            className="mt-3 text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl"
          >
            {entry.begriff}
          </h1>
          <p
            className="mt-3 text-pretty text-lg leading-relaxed text-foreground sm:text-xl"
            data-testid="lexikon-kurz"
          >
            {entry.kurz}
          </p>

          <section
            aria-labelledby="erklaerung-titel"
            className="mt-6 border-t border-border/70 pt-5"
          >
            <h2
              id="erklaerung-titel"
              className="text-lg font-semibold tracking-tight text-foreground"
            >
              Was bedeutet das?
            </h2>
            <p
              className="mt-2 text-[15px] leading-7 text-foreground sm:text-base sm:leading-8"
              data-testid="lexikon-lang"
            >
              {entry.lang}
            </p>
          </section>

          {/* Beispiel */}
          <div
            className="mt-6 flex items-start gap-3 rounded-xl border border-blue-200/70 bg-blue-50/70 p-4 dark:border-blue-500/20 dark:bg-blue-500/[0.08] sm:p-5"
            data-testid="lexikon-beispiel"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
              aria-hidden="true"
            >
              <Lightbulb className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                Beispiel
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-foreground sm:text-[15px]">
                {entry.beispiel}
              </p>
            </div>
          </div>

          {/* Stolperfalle */}
          <div
            className="mt-3 flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/80 p-4 dark:border-amber-500/25 dark:bg-amber-500/[0.08] sm:p-5"
            data-testid="lexikon-stolperfalle"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
              aria-hidden="true"
            >
              <TriangleAlert className="h-[18px] w-[18px]" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                Stolperfalle
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-foreground sm:text-[15px]">
                {entry.stolperfalle}
              </p>
            </div>
          </div>

          {/* Vor/Zurück und Zurück-Link */}
          <div className="mt-8 border-t border-border/70 pt-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {previous ? (
                <Link
                  href={`/lexikon/${previous.slug}`}
                  className={cn(
                    "group flex h-full min-h-11 flex-col rounded-xl border border-border/80 bg-background/40 p-4 transition-colors hover:border-blue-200 hover:bg-accent/60 dark:hover:border-blue-500/30",
                    FOKUS,
                  )}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Vorheriger Begriff
                  </span>
                  <span className="mt-1 text-sm font-semibold text-foreground transition-colors group-hover:text-blue-700 dark:group-hover:text-blue-300">
                    {previous.begriff}
                  </span>
                </Link>
              ) : null}
              {next ? (
                <Link
                  href={`/lexikon/${next.slug}`}
                  className={cn(
                    "group flex h-full min-h-11 flex-col rounded-xl border border-border/80 bg-background/40 p-4 transition-colors hover:border-blue-200 hover:bg-accent/60 dark:hover:border-blue-500/30 sm:items-end sm:text-right",
                    !previous && "sm:col-start-2",
                    FOKUS,
                  )}
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    Nächster Begriff
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1 text-sm font-semibold text-foreground transition-colors group-hover:text-blue-700 dark:group-hover:text-blue-300">
                    {next.begriff}
                  </span>
                </Link>
              ) : null}
            </div>
            <div className="mt-4">
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link href="/lexikon">
                  <ArrowLeft aria-hidden="true" />
                  Zurück zum Lexikon
                </Link>
              </Button>
            </div>
          </div>
        </article>

        {/* Verwandte Begriffe */}
        <aside
          aria-labelledby="verwandt-titel"
          className="lg:sticky lg:top-6"
        >
          <div className="rounded-xl border border-border/80 bg-card p-4 shadow-card sm:p-5">
            <h2
              id="verwandt-titel"
              className="flex items-center gap-2 text-base font-semibold tracking-tight text-foreground"
            >
              <Link2
                className="h-[18px] w-[18px] shrink-0 text-blue-600 dark:text-blue-400"
                aria-hidden="true"
              />
              Verwandte Begriffe
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Diese Begriffe passen thematisch dazu und helfen dir, das Ganze
              einzuordnen.
            </p>
            {related.length > 0 ? (
              <ul
                className="mt-3 space-y-2.5"
                data-testid="lexikon-related"
              >
                {related.map((eintrag) => (
                  <li key={eintrag.slug}>
                    <GlossaryCard entry={eintrag} kompakt />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                Zu diesem Begriff gibt es noch keine Verweise.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
