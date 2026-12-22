"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

export interface SearchBarProps {
  /** Kontrollierter Wert. Ohne `value` verwaltet die Komponente ihren Wert selbst. */
  value?: string;
  onChange?: (value: string) => void;
  /** Wenn gesetzt, wird die Navigation nicht automatisch ausgeführt. */
  onSubmit?: (value: string) => void;
  initialValue?: string;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
  size?: "md" | "lg";
  ariaLabel?: string;
}

/**
 * Wiederverwendbare Suche.
 * Ohne onSubmit wird beim Absenden zur Suchseite navigiert.
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  initialValue = "",
  placeholder = "Wonach suchst du? Zum Beispiel ETF, Risiko oder Sparplan",
  autoFocus = false,
  className,
  size = "md",
  ariaLabel = "Inhalte durchsuchen",
}: SearchBarProps) {
  const router = useRouter();
  const generatedId = useId();
  const inputId = `suche-${generatedId.replace(/:/g, "")}`;
  const [internalValue, setInternalValue] = useState(initialValue);
  const currentValue = value !== undefined ? value : internalValue;

  function handleChange(next: string) {
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = currentValue.trim();
    if (onSubmit) {
      onSubmit(query);
      return;
    }
    router.push(query ? `/suchen?q=${encodeURIComponent(query)}` : "/suchen");
  }

  const large = size === "lg";

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("relative w-full", className)}
    >
      <label htmlFor={inputId} className="sr-only">
        {ariaLabel}
      </label>
      <input
        id={inputId}
        name="q"
        type="search"
        value={currentValue}
        onChange={(event) => handleChange(event.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete="off"
        enterKeyHint="search"
        className={cn(
          "w-full rounded-lg border border-input bg-card text-foreground shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&::-webkit-search-cancel-button]:hidden",
          large ? "h-14 pl-4 pr-16 text-base" : "h-12 pl-4 pr-14 text-sm",
        )}
      />
      <button
        type="submit"
        aria-label="Suchen"
        className={cn(
          "absolute right-1 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          large ? "h-12 w-12" : "h-11 w-11",
        )}
      >
        <Search className={large ? "h-5 w-5" : "h-[18px] w-[18px]"} aria-hidden="true" />
      </button>
    </form>
  );
}
