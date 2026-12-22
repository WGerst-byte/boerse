"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  PROGRESS_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  WATCHLIST_STORAGE_KEY,
  useProfileStore,
  useProgressStore,
  useWatchlistStore,
} from "@/lib/store";

const StoreHydrationContext = createContext(false);

/**
 * true, sobald Profil, Watchlist und Fortschritt aus localStorage geladen wurden.
 * Vorher zeigen Ansichten Skeletons, damit es kein Hydration-Flackern gibt.
 */
export function useStoreHydrated() {
  return useContext(StoreHydrationContext);
}

async function rehydrateAll() {
  await Promise.allSettled([
    useProfileStore.persist.rehydrate(),
    useWatchlistStore.persist.rehydrate(),
    useProgressStore.persist.rehydrate(),
  ]);
}

export function StoreHydrator({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void rehydrateAll().finally(() => {
      if (!cancelled) setHydrated(true);
    });

    // Andere Tabs können die lokalen Daten ändern – dann still nachladen.
    function handleStorage(event: StorageEvent) {
      if (
        event.key === null ||
        event.key === PROFILE_STORAGE_KEY ||
        event.key === WATCHLIST_STORAGE_KEY ||
        event.key === PROGRESS_STORAGE_KEY
      ) {
        void rehydrateAll();
      }
    }

    window.addEventListener("storage", handleStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return (
    <StoreHydrationContext.Provider value={hydrated}>
      {children}
    </StoreHydrationContext.Provider>
  );
}

