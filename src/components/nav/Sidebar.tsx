"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { Brand } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { dashboardItem, isNavActive, sidebarGroups } from "@/components/nav/nav-items";
import { cn } from "@/lib/utils";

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
        <div className="rounded-xl border border-border/70 bg-muted/50 p-3.5">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold text-foreground">
                Deine Daten bleiben bei dir
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Profil, Fortschritt und Watchlist werden nur lokal in deinem
                Browser gespeichert.
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="text-xs text-muted-foreground">Darstellung</span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}

