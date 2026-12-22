"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";

import { Brand } from "@/components/Brand";
import { useStoreHydrated } from "@/components/StoreHydrator";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MobileMenu } from "@/components/nav/MobileMenu";
import { useWatchlistStore } from "@/lib/store";

export function MobileHeader() {
  const hydrated = useStoreHydrated();
  const watchlistCount = useWatchlistStore((state) => state.ids.length);
  const count = hydrated ? watchlistCount : 0;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/90 px-4 backdrop-blur-md md:hidden">
      <Brand compact />
      <div className="flex items-center gap-0.5">
        <Link
          href="/watchlist"
          aria-label={
            count > 0
              ? `Watchlist öffnen, ${count} ${count === 1 ? "ETF" : "ETFs"} gespeichert`
              : "Watchlist öffnen"
          }
          className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold leading-none text-primary-foreground"
            >
              {count > 9 ? "9+" : count}
            </span>
          )}
        </Link>
        <ThemeToggle />
        <MobileMenu />
      </div>
    </header>
  );
}
