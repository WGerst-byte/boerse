import etfsJson from "@/data/etfs.json";
import glossaryJson from "@/data/glossary.json";
import lessonsJson from "@/data/lessons.json";
import quizJson from "@/data/quiz.json";
import stocksJson from "@/data/stocks.json";
import type {
  Etf,
  GlossaryEntry,
  LessonModule,
  LessonWithModule,
  QuizQuestion,
  Stock,
} from "@/lib/types";

/**
 * Typisierter Zugriff auf alle lokalen Inhalte.
 * Die JSON-Dateien sind die einzige Datenquelle – kein Backend, keine APIs.
 */
export const etfs: Etf[] = etfsJson as Etf[];
export const glossaryEntries: GlossaryEntry[] = glossaryJson as GlossaryEntry[];
export const lessonModules: LessonModule[] = lessonsJson as LessonModule[];
export const quizQuestions: QuizQuestion[] = quizJson as QuizQuestion[];

/** Nur für Phase 2 vorbereitet. Wird in dieser Iteration nirgends angezeigt. */
// TODO (Phase 2): Aktien-Analyse, Vergleich und Watchlist für Einzelaktien.
export const stocks: Stock[] = stocksJson as Stock[];

export const lessons: LessonWithModule[] = lessonModules.flatMap((modul) =>
  modul.lektionen.map((lektion) => ({
    ...lektion,
    modulId: modul.id,
    modulTitel: modul.titel,
    modulBeschreibung: modul.beschreibung,
  })),
);

export const totalLessons = lessons.length;

export function getEtfById(id: string): Etf | undefined {
  return etfs.find((etf) => etf.id === id);
}

export function getGlossaryEntry(slug: string): GlossaryEntry | undefined {
  return glossaryEntries.find((entry) => entry.slug === slug);
}

export function getLessonModule(id: string): LessonModule | undefined {
  return lessonModules.find((modul) => modul.id === id);
}

export function getLessonById(id: string): LessonWithModule | undefined {
  return lessons.find((lektion) => lektion.id === id);
}

export function getLessonModuleFor(lessonId: string): LessonModule | undefined {
  return lessonModules.find((modul) =>
    modul.lektionen.some((lektion) => lektion.id === lessonId),
  );
}

export function getRelatedGlossary(entry: GlossaryEntry): GlossaryEntry[] {
  return entry.verwandt
    .map((slug) => getGlossaryEntry(slug))
    .filter((item): item is GlossaryEntry => Boolean(item));
}

export function getGlossaryCategories(): string[] {
  return Array.from(new Set(glossaryEntries.map((entry) => entry.kategorie)));
}

export function getQuizCategories(): string[] {
  return Array.from(new Set(quizQuestions.map((question) => question.kategorie)));
}
