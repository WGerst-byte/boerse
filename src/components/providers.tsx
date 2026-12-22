"use client";

import { ThemeProvider } from "next-themes";

/**
 * Schritt 3 ergänzt hier die Store-Hydration für Profil, Watchlist und Fortschritt.
 * TODO (Phase 2): optionaler Server-Sync / Login – bewusst nicht in dieser Iteration.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}

