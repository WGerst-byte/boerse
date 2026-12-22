"use client";

import { ThemeProvider } from "next-themes";

import { StoreHydrator } from "@/components/StoreHydrator";

/**
 * ThemeProvider (next-themes) + lokale Store-Hydration.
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
      <StoreHydrator>{children}</StoreHydrator>
    </ThemeProvider>
  );
}
