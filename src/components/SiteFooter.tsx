import Link from "next/link";

import { Brand } from "@/components/Brand";
import { Disclaimer } from "@/components/Disclaimer";
import { DATA_NOTE, SITE_TAGLINE } from "@/lib/constants";

const entdeckenLinks = [
  { href: "/lernen", label: "Lernbereich" },
  { href: "/vergleichen", label: "ETF-Vergleich" },
  { href: "/lexikon", label: "Finanzlexikon" },
  { href: "/quiz", label: "Quiz" },
];

const bereichLinks = [
  { href: "/watchlist", label: "Watchlist" },
  { href: "/suchen", label: "Suche" },
  { href: "/profil", label: "Profil & Einstellungen" },
  { href: "/onboarding", label: "Anlegerprofil starten" },
];

export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-border/70 bg-card/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-[1.4fr_0.8fr_0.9fr]">
          <div>
            <Brand />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              {SITE_TAGLINE} Verständlich erklärt, ehrlich eingeordnet und
              ohne Verkaufsdruck.
            </p>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted-foreground">
              {DATA_NOTE}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
              Entdecken
            </p>
            <ul className="mt-2">
              {entdeckenLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
              Dein Bereich
            </p>
            <ul className="mt-2">
              {bereichLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 min-w-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Disclaimer className="mt-8" />

        <div className="mt-6 flex flex-col gap-2 border-t border-border/60 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Finanzpfad · Finanzbildung für den Start.</p>
          <p>Kein Login · Keine Analytics · Alle Angaben bleiben lokal.</p>
        </div>
      </div>
    </footer>
  );
}
