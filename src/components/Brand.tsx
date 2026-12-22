import Link from "next/link";

import { cn } from "@/lib/utils";

interface BrandProps {
  href?: string;
  compact?: boolean;
  className?: string;
  onClick?: () => void;
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 text-white shadow-sm ring-1 ring-inset ring-white/20",
        className,
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="h-6 w-6"
        aria-hidden="true"
      >
        <path
          d="M5 23.5C9.5 23.5 10.5 19 13.3 15.8C15.7 13.1 18.2 13.2 20.2 11.2C22.3 9.1 24.1 7.2 27 7"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M5 26.5H27"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="14.2" cy="14.7" r="2.15" fill="currentColor" />
        <circle cx="27" cy="7" r="2.15" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Brand({
  href = "/",
  compact = false,
  className,
  onClick,
}: BrandProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label="Finanzpfad – zur Startseite"
      className={cn(
        "inline-flex min-h-11 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <BrandMark className={compact ? "h-9 w-9 rounded-lg" : undefined} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-bold tracking-tight text-foreground",
            compact ? "text-[17px]" : "text-lg",
          )}
        >
          Finanz<span className="text-blue-600 dark:text-blue-400">pfad</span>
        </span>
        {!compact && (
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
            Wissen, das trägt
          </span>
        )}
      </span>
    </Link>
  );
}

