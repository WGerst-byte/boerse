import type { LessonModule } from "@/lib/types";

/**
 * Reine Logik für den Lernbereich.
 *
 * Bewusst ohne React und ohne Browser-Zugriff, damit Übersicht, Reader und
 * Tests mit denselben Regeln arbeiten: Fortschritt zählt nur Lektions-IDs,
 * die es wirklich gibt, und die nächste Lektion ist die erste offene.
 */

export type ModuleStatus = "bereit" | "begonnen" | "abgeschlossen";

export const MODULE_STATUS_LABELS: Record<ModuleStatus, string> = {
  bereit: "Bereit",
  begonnen: "Begonnen",
  abgeschlossen: "Abgeschlossen",
};

export interface ModuleProgress {
  completedCount: number;
  totalCount: number;
  /** Gerundeter Fortschritt in Prozent (0 bis 100). */
  percent: number;
  totalMinutes: number;
  status: ModuleStatus;
}

export function getModuleProgress(
  modul: LessonModule,
  completedLessonIds: readonly string[],
): ModuleProgress {
  const completed = new Set(completedLessonIds);
  const totalCount = modul.lektionen.length;
  const completedCount = modul.lektionen.filter((lektion) =>
    completed.has(lektion.id),
  ).length;
  const totalMinutes = modul.lektionen.reduce(
    (summe, lektion) => summe + lektion.dauer_min,
    0,
  );
  const percent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);
  const status: ModuleStatus =
    totalCount > 0 && completedCount === totalCount
      ? "abgeschlossen"
      : completedCount > 0
        ? "begonnen"
        : "bereit";

  return { completedCount, totalCount, percent, totalMinutes, status };
}

/** Verweis auf eine Lektion inklusive Position innerhalb ihres Moduls. */
export interface LessonPointer {
  id: string;
  titel: string;
  modulId: string;
  modulTitel: string;
  dauerMin: number;
  /** 1-basierte Position innerhalb des Moduls. */
  position: number;
  gesamt: number;
}

export type LearnCta = "start" | "weiter" | "quiz";

export interface LearnOverviewState {
  completedCount: number;
  totalCount: number;
  totalMinutes: number;
  percent: number;
  cta: LearnCta;
  ctaLabel: string;
  ctaHref: string;
  nextLesson: LessonPointer | null;
}

export function getLessonHref(modulId: string, lektionId: string): string {
  return `/lernen/${encodeURIComponent(modulId)}?lektion=${encodeURIComponent(lektionId)}`;
}

/**
 * Gesamtfortschritt und passender nächster Schritt:
 *  - noch nichts gelernt  -> erste Lektion starten
 *  - teilweise gelernt    -> erste offene Lektion weiterlernen
 *  - alles gelernt        -> Quiz starten
 */
export function getLearnOverview(
  modules: readonly LessonModule[],
  completedLessonIds: readonly string[],
): LearnOverviewState {
  const completed = new Set(completedLessonIds);
  let totalCount = 0;
  let completedCount = 0;
  let totalMinutes = 0;
  let nextLesson: LessonPointer | null = null;

  for (const modul of modules) {
    totalMinutes += modul.lektionen.reduce(
      (summe, lektion) => summe + lektion.dauer_min,
      0,
    );
    for (let index = 0; index < modul.lektionen.length; index += 1) {
      const lektion = modul.lektionen[index];
      totalCount += 1;
      if (completed.has(lektion.id)) {
        completedCount += 1;
      } else if (nextLesson === null) {
        nextLesson = {
          id: lektion.id,
          titel: lektion.titel,
          modulId: modul.id,
          modulTitel: modul.titel,
          dauerMin: lektion.dauer_min,
          position: index + 1,
          gesamt: modul.lektionen.length,
        };
      }
    }
  }

  const percent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  let cta: LearnCta;
  if (totalCount === 0 || (completedCount > 0 && nextLesson === null)) {
    cta = "quiz";
  } else if (completedCount === 0) {
    cta = "start";
  } else {
    cta = "weiter";
  }

  const ctaLabel =
    cta === "start"
      ? "Erste Lektion starten"
      : cta === "weiter"
        ? "Weiterlernen"
        : "Quiz starten";
  const ctaHref = nextLesson
    ? getLessonHref(nextLesson.modulId, nextLesson.id)
    : "/quiz";

  return {
    completedCount,
    totalCount,
    totalMinutes,
    percent,
    cta,
    ctaLabel,
    ctaHref,
    nextLesson,
  };
}

/**
 * Aktive Lektion eines Moduls:
 *  1. eine gültige Lektions-ID aus der URL,
 *  2. sonst die erste noch nicht erledigte Lektion,
 *  3. sonst die erste Lektion.
 */
export function resolveActiveLessonId(
  modul: LessonModule | undefined,
  requestedLessonId: string | null | undefined,
  completedLessonIds: readonly string[],
): string | null {
  if (!modul || modul.lektionen.length === 0) return null;

  if (
    requestedLessonId &&
    modul.lektionen.some((lektion) => lektion.id === requestedLessonId)
  ) {
    return requestedLessonId;
  }

  const completed = new Set(completedLessonIds);
  const ersteOffene = modul.lektionen.find(
    (lektion) => !completed.has(lektion.id),
  );
  return (ersteOffene ?? modul.lektionen[0]).id;
}

export function getLessonIndex(modul: LessonModule, lessonId: string): number {
  return modul.lektionen.findIndex((lektion) => lektion.id === lessonId);
}
