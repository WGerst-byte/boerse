"use client";

import { Bookmark } from "lucide-react";

import { useStoreHydrated } from "@/components/StoreHydrator";
import { useWatchlistStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface WatchlistButtonProps {
  etfId: string;
  etfName?: string;
  /** "icon" = quadratischer Button (44 × 44 px), "labeled" = Button mit Text. */
  variant?: "icon" | "labeled";
  className?: string;
}

/**
 * Gemeinsamer Merken-Button für Dashboard, ETF-Karten, Vergleich und Detailseite.
 * Der Zustand liegt im persistierten Watchlist-Store (localStorage).
 */
export function WatchlistButton({
  etfId,
  etfName,
  variant = "icon",
  className,
}: WatchlistButtonProps) {
  const hydrated = useStoreHydrated();
  const ids = useWatchlistStore((state) => state.ids);
  const toggle = useWatchlistStore((state) => state.toggle);
  const saved = ids.includes(etfId);
  const nameSuffix = etfName ? `: ${etfName}` : "";
  const iconLabel = saved
    ? `Von der Watchlist entfernen${nameSuffix}`
    : `Zur Watchlist hinzufügen${nameSuffix}`;

  if (variant === "labeled") {
    return (
      <button
        type="button"
        onClick={() => toggle(etfId)}
        disabled={!hydrated}
        aria-pressed={saved}
        aria-label={iconLabel}
        data-testid={`watchlist-button-${etfId}`}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60",
          saved
            ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/20"
            : "border-border bg-card text-foreground hover:bg-muted",
          className,
        )}
      >
        <Bookmark
          className={cn("h-4 w-4", saved && "fill-current")}
          aria-hidden="true"
        />
        {saved ? "Auf der Watchlist" : "Zur Watchlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(etfId)}
      disabled={!hydrated}
      aria-pressed={saved}
      aria-label={iconLabel}
      title={iconLabel}
      data-testid={`watchlist-button-${etfId}`}
      className={cn(
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60",
        saved
          ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300 dark:hover:bg-blue-500/20"
          : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      <Bookmark
        className={cn("h-[18px] w-[18px]", saved && "fill-current")}
        aria-hidden="true"
      />
    </button>
  );
}
