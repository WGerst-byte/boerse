import { ShieldAlert } from "lucide-react";

import { DISCLAIMER_TEXT } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface DisclaimerProps {
  className?: string;
}

/**
 * Verbindlicher Bildungs-Disclaimer.
 * Wird im Root-Layout (Footer jeder Seite) und zusätzlich im Onboarding gerendert.
 */
export function Disclaimer({ className }: DisclaimerProps) {
  return (
    <div
      role="note"
      aria-label="Wichtiger Hinweis zu Bildungsinhalten"
      data-testid="disclaimer"
      className={cn(
        "flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/80 px-4 py-3.5 text-[13px] leading-relaxed text-amber-950 dark:border-amber-400/20 dark:bg-amber-400/[0.07] dark:text-amber-100",
        className,
      )}
    >
      <ShieldAlert
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
      <p>{DISCLAIMER_TEXT}</p>
    </div>
  );
}

