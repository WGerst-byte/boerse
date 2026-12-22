"use client";

import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";

import type { InvestorProfile } from "@/lib/types";

/**
 * Drei lokale Zustand-Stores mit persist-Middleware:
 *  - Profil (Onboarding-Antworten)
 *  - Watchlist (gemerkte ETF-IDs)
 *  - Fortschritt (abgeschlossene Lektionen + Quiz-Ergebnisse)
 *
 * Die Stores werden wegen SSR mit `skipHydration` erst im Client rehydriert.
 * Das übernimmt der StoreHydrator; alle Ansichten warten über
 * `useStoreHydrated()` auf diesen Schritt, um Hydration-Flackern zu vermeiden.
 *
 * TODO (Phase 2): optionaler Login und geräteübergreifender Sync.
 * In dieser Iteration verlassen die Daten den Browser nie.
 */

export const PROFILE_STORAGE_KEY = "finanzpfad-profil-v1";
export const WATCHLIST_STORAGE_KEY = "finanzpfad-watchlist-v1";
export const PROGRESS_STORAGE_KEY = "finanzpfad-fortschritt-v1";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

function getSafeStorage(): StateStorage {
  if (typeof window === "undefined") return noopStorage;
  try {
    return window.localStorage;
  } catch {
    // Privater Modus oder blockierter Speicher: App bleibt nutzbar, aber ohne Persistenz.
    return noopStorage;
  }
}

export type InvestorProfileInput = Omit<
  InvestorProfile,
  "erstelltAm" | "aktualisiertAm"
>;

interface ProfileState {
  profile: InvestorProfile | null;
  /** Speichert ein Profil. Erstelltzeit bleibt erhalten, Änderungszeit wird gesetzt. */
  setProfile: (input: InvestorProfileInput) => void;
  resetProfile: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (input) =>
        set((state) => {
          const now = new Date().toISOString();
          return {
            profile: {
              ...input,
              erstelltAm: state.profile?.erstelltAm ?? now,
              aktualisiertAm: state.profile ? now : undefined,
            },
          };
        }),
      resetProfile: () => set({ profile: null }),
    }),
    {
      name: PROFILE_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(getSafeStorage),
      skipHydration: true,
      partialize: (state) => ({ profile: state.profile }),
    },
  ),
);

interface WatchlistState {
  ids: string[];
  toggle: (etfId: string) => void;
  add: (etfId: string) => void;
  remove: (etfId: string) => void;
  clear: () => void;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (etfId) =>
        set((state) => ({
          ids: state.ids.includes(etfId)
            ? state.ids.filter((id) => id !== etfId)
            : [...state.ids, etfId],
        })),
      add: (etfId) =>
        set((state) =>
          state.ids.includes(etfId) ? state : { ids: [...state.ids, etfId] },
        ),
      remove: (etfId) =>
        set((state) => ({
          ids: state.ids.filter((id) => id !== etfId),
        })),
      clear: () => set({ ids: [] }),
    }),
    {
      name: WATCHLIST_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(getSafeStorage),
      skipHydration: true,
      partialize: (state) => ({ ids: state.ids }),
    },
  ),
);

interface ProgressState {
  /** IDs aller als gelernt markierten Lektionen. */
  completedLessonIds: string[];
  quizBestScore: number | null;
  quizLastScore: number | null;
  quizAttempts: number;
  markLessonComplete: (lessonId: string) => void;
  unmarkLessonComplete: (lessonId: string) => void;
  toggleLessonComplete: (lessonId: string) => void;
  /** Speichert ein Quizergebnis (Punkte) und aktualisiert den Bestwert. */
  recordQuizResult: (score: number, total: number) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      completedLessonIds: [],
      quizBestScore: null,
      quizLastScore: null,
      quizAttempts: 0,
      markLessonComplete: (lessonId) =>
        set((state) =>
          state.completedLessonIds.includes(lessonId)
            ? state
            : {
                completedLessonIds: [...state.completedLessonIds, lessonId],
              },
        ),
      unmarkLessonComplete: (lessonId) =>
        set((state) => ({
          completedLessonIds: state.completedLessonIds.filter(
            (id) => id !== lessonId,
          ),
        })),
      toggleLessonComplete: (lessonId) =>
        set((state) => ({
          completedLessonIds: state.completedLessonIds.includes(lessonId)
            ? state.completedLessonIds.filter((id) => id !== lessonId)
            : [...state.completedLessonIds, lessonId],
        })),
      recordQuizResult: (score, total) =>
        set((state) => {
          const safeTotal = Math.max(1, total);
          const safeScore = Math.min(Math.max(0, Math.round(score)), safeTotal);
          return {
            quizBestScore:
              state.quizBestScore === null
                ? safeScore
                : Math.max(state.quizBestScore, safeScore),
            quizLastScore: safeScore,
            quizAttempts: state.quizAttempts + 1,
          };
        }),
      resetProgress: () =>
        set({
          completedLessonIds: [],
          quizBestScore: null,
          quizLastScore: null,
          quizAttempts: 0,
        }),
    }),
    {
      name: PROGRESS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(getSafeStorage),
      skipHydration: true,
      partialize: (state) => ({
        completedLessonIds: state.completedLessonIds,
        quizBestScore: state.quizBestScore,
        quizLastScore: state.quizLastScore,
        quizAttempts: state.quizAttempts,
      }),
    },
  ),
);

