"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { Brand } from "@/components/Brand";
import { useStoreHydrated } from "@/components/StoreHydrator";
import { ThemeToggle } from "@/components/ThemeToggle";
import { dashboardItem, isNavActive, sidebarGroups } from "@/components/nav/nav-items";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { lessons, totalLessons } from "@/lib/content";
import { useProgressStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function SidebarProgress() {
  const hydrated = useStoreHydrated();
  const completedLessonIds = useProgressStore(
    (state) => state.completedLessonIds,
  );

  if (!hydrated) {
    return (
      <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="mt-3 h-2 w-full" />
        <Skeleton className="mt-3 h-4 w-28" />
      </div>
    );
  }

  const validIds = new Set(lessons.map((lektion) => lektion.id));
  const completedCount = completedLessonIds.filter((id) =>
    validIds.has(id),
  ).length;
  const percent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const nextLesson = lessons.find(
    (lektion) => !completedLessonIds.includes(lektion.id),
  );
  const allDone = completedCount >= totalLessons;
  const href = allDone
    ? "/quiz"
    : nextLesson
      ? `/lernen/${nextLesson.modulId}?lektion=${nextLesson.id}`
      : "/lernen";

  return (
    <div className="rounded-xl border border-border/70 bg-muted/40 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <CheckCircle2
            className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
          Dein Lernfortschritt
        </span>
        <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
          {completedCount}/{totalLessons}
        </span>
      </div>
      <Progress
        value={percent}
        className="mt-2.5"
        aria-label={`Lernfortschritt: ${completedCount} von ${totalLessons} Lektionen`}
      />
      <Link
        href={href}
        className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-blue-300 dark:hover:text-blue-200"
      >
        {allDone
          ? "Weiter zum Quiz"
          : completedCount === 0
            ? "Erste Lektion starten"
            : "Weiterlernen"}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const dashboardActive = isNavActive(pathname, dashboardItem);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-border/80 bg-card md:flex">
      <div className="flex h-20 shrink-0 items-center border-b border-border/60 px-5">
        <Brand />
      </div>

      <nav
        aria-label="Hauptnavigation"
        className="flex-1 overflow-y-auto px-3 py-5"
      >
        <Link
          href={dashboardItem.href}
          aria-current={dashboardActive ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            dashboardActive
              ? "bg-accent text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <dashboardItem.icon
            className={cn(
              "h-[18px] w-[18px] shrink-0",
              dashboardActive ? "text-blue-600 dark:text-blue-400" : undefined,
            )}
            aria-hidden="true"
          />
          {dashboardItem.label}
        </Link>

        {sidebarGroups.map((group) => (
          <div key={group.label} className="mt-6">
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/80">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isNavActive(pathname, item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        active
                          ? "bg-accent text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-[18px] w-[18px] shrink-0",
                          active
                            ? "text-blue-600 dark:text-blue-400"
                            : undefined,
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-border/60 p-4">
        <SidebarProgress />
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[11px] leading-tight text-muted-foreground">
            Lokal gespeichert.
            <br />
            Kein Konto nötig.
          </span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
