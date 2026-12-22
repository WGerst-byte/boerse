import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CircleHelp,
  GraduationCap,
  Library,
  type LucideIcon,
} from "lucide-react";

import { HighlightText } from "@/components/search/Highlight";
import { SEARCH_TYPE_LABELS } from "@/lib/search";
import type { SearchItem, SearchType } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_ICONS: Record<SearchType, LucideIcon> = {
  etf: BarChart3,
  lektion: GraduationCap,
  lexikon: Library,
  quiz: CircleHelp,
};

interface SearchResultCardProps {
  item: SearchItem;
  /** Normalisierte Suchbegriffe für die Hervorhebung (leer = keine). */
  terms?: readonly string[];
  className?: string;
}

/**
 * Eine komplette Trefferkarte ist ein Link: Typ-Icon, Typ-Label, Titel,
 * Kontext aus dem Untertitel, Auszug und Pfeil. Titel und Auszug werden sicher
 * über React-Segmente hervorgehoben.
 */
export function SearchResultCard({
  item,
  terms = [],
  className,
}: SearchResultCardProps) {
  const Icon = TYPE_ICONS[item.type];
  const label = SEARCH_TYPE_LABELS[item.type];

  // Der Untertitel beginnt mit dem Typ-Label (z. B. „ETF · iShares · Welt“).
  // Das Label steht bereits als Eyebrow über dem Titel; hier zeigen wir den
  // restlichen Kontext ohne Dopplung.
  const subtitleParts = item.untertitel.split(" · ");
  const context = subtitleParts.slice(1).join(" · ");

  const excerpt = item.auszug.trim();
  const showExcerpt =
    excerpt.length > 0 && excerpt !== item.titel.trim();

  return (
    <Link
      href={item.href}
      data-testid="search-result"
      data-type={item.type}
      className={cn(
        "group flex h-full min-h-11 items-start gap-3 rounded-xl border border-border/80 bg-card p-4 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:border-blue-500/30 sm:gap-4 sm:p-5",
        className,
      )}
    >
      <span
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:group-hover:bg-blue-500/20 sm:h-11 sm:w-11"
        aria-hidden="true"
      >
        <Icon className="h-5 w-5" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300">
          {label}
        </span>
        <span className="mt-1 block break-words text-[15px] font-semibold leading-snug tracking-tight text-foreground sm:text-base">
          <HighlightText text={item.titel} terms={terms} />
        </span>
        {context && (
          <span className="mt-0.5 block break-words text-xs font-medium leading-relaxed text-muted-foreground">
            {context}
          </span>
        )}
        {showExcerpt && (
          <span className="mt-1.5 line-clamp-2 break-words text-[13px] leading-relaxed text-muted-foreground sm:line-clamp-3 sm:text-sm">
            <HighlightText text={excerpt} terms={terms} />
          </span>
        )}
      </span>

      <ArrowRight
        className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-300 sm:mt-1.5"
        aria-hidden="true"
      />
    </Link>
  );
}
