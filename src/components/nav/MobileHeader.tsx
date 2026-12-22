"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";

import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MobileMenu } from "@/components/nav/MobileMenu";

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/90 px-4 backdrop-blur-md md:hidden">
      <Brand compact />
      <div className="flex items-center gap-0.5">
        <Link
          href="/watchlist"
          aria-label="Watchlist öffnen"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />
        </Link>
        <ThemeToggle />
        <MobileMenu />
      </div>
    </header>
  );
}

