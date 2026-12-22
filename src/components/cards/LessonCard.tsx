import Link from "next/link";
import { ArrowRight, BookOpen, Clock, type LucideIcon } from "lucide-react";

import {
  getModuleProgress,
  MODULE_STATUS_LABELS,
  type ModuleStatus,
} from "@/components/learn/learn-logic";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { LessonModule } from "@/lib/types";

type BadgeVariant = NonNullable<BadgeProps["variant"]>;

const STATUS_VARIANT: Record<ModuleStatus, BadgeVariant> = {
  bereit: "secondary",
  begonnen: "default",
  abgeschlossen: "success",
};

export interface LessonCardProps {
  modul: LessonModule;
  completedLessonIds: readonly string[];
  icon: LucideIcon;
}

/**
 * Modul-Karte für den Lernbereich: Titel, Beschreibung, Lektionsanzahl,
 * Gesamtlesezeit, Fortschritt und Status. Die gesamte Karte ist ein Link
 * zur Modulseite – damit ist das Touch-Ziel auf Mobilgeräten groß genug.
 */
export function LessonCard({
  modul,
  completedLessonIds,
  icon: Icon,
}: LessonCardProps) {
  const progress = getModuleProgress(modul, completedLessonIds);
  const statusLabel = MODULE_STATUS_LABELS[progress.status];
  const ctaLabel =
    progress.status === "abgeschlossen"
      ? "Modul wiederholen"
      : progress.status === "begonnen"
        ? "Weiterlernen"
        : "Modul starten";

  return (
    <Link
      href={`/lernen/${modul.id}`}
      data-testid="lesson-card"
      data-module-id={modul.id}
      className="group flex h-full flex-col rounded-xl border border-border/80 bg-card p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:border-blue-500/30 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:group-hover:bg-blue-500/20"
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>
        <Badge variant={STATUS_VARIANT[progress.status]}>{statusLabel}</Badge>
      </div>

      <h3 className="mt-4 text-lg font-semibold leading-snug tracking-tight text-foreground">
        {modul.titel}
      </h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
        {modul.beschreibung}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          {modul.lektionen.length} Lektionen
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {progress.totalMinutes} Min. Lesezeit
        </span>
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="font-medium text-muted-foreground">Fortschritt</span>
          <span className="font-semibold tabular-nums text-foreground">
            {progress.completedCount} von {progress.totalCount} Lektionen
          </span>
        </div>
        <Progress
          value={progress.percent}
          className="mt-2"
          aria-label={`Fortschritt im Modul ${modul.titel}`}
          indicatorClassName={
            progress.status === "abgeschlossen" ? "bg-success" : undefined
          }
        />
        <span className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-blue-700 transition-colors group-hover:text-blue-800 dark:text-blue-300 dark:group-hover:text-blue-200">
          {ctaLabel}
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
