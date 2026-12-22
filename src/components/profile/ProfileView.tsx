"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Bookmark,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Monitor,
  Moon,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  Trophy,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useStoreHydrated } from "@/components/StoreHydrator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { lessons, quizQuestions, totalLessons } from "@/lib/content";
import {
  getHorizontLabel,
  getPrioritaetenLabels,
  getRisikoLabel,
  getVorwissenLabel,
  getZielLabel,
} from "@/lib/profile-options";
import {
  useProfileStore,
  useProgressStore,
  useWatchlistStore,
} from "@/lib/store";
import type { InvestorProfile } from "@/lib/types";
import { cn, formatDatum, formatSparrate } from "@/lib/utils";

type DialogKind = "profil" | "fortschritt" | "watchlist" | null;

const THEME_OPTIONS: {
  value: "system" | "light" | "dark";
  label: string;
  beschreibung: string;
  icon: LucideIcon;
}[] = [
  {
    value: "system",
    label: "Automatisch",
    beschreibung: "Folgt der Einstellung deines Geräts.",
    icon: Monitor,
  },
  {
    value: "light",
    label: "Hell",
    beschreibung: "Helle Flächen und dunkle Schrift.",
    icon: Sun,
  },
  {
    value: "dark",
    label: "Dunkel",
    beschreibung: "Dunkle Flächen, angenehm für abends.",
    icon: Moon,
  },
];

function ProfileSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      data-testid="profile-loading"
      aria-busy="true"
    >
      <Skeleton className="h-5 w-28" />
      <Skeleton className="mt-4 h-10 w-72" />
      <Skeleton className="mt-3 h-5 w-full max-w-xl" />
      <Skeleton className="mt-7 h-80 w-full rounded-xl" />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}

function ProfilDetails({ profile }: { profile: InvestorProfile }) {
  const prioritaeten = getPrioritaetenLabels(profile.prioritaeten);

  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
      <div className="min-w-0">
        <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Vorwissen
        </dt>
        <dd className="mt-1 text-sm font-semibold text-foreground">
          {getVorwissenLabel(profile.vorwissen)}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Ziel
        </dt>
        <dd className="mt-1 text-sm font-semibold text-foreground">
          {getZielLabel(profile.ziel)}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Anlagehorizont
        </dt>
        <dd className="mt-1 text-sm font-semibold text-foreground">
          {getHorizontLabel(profile.horizont)}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Risikoprofil
        </dt>
        <dd className="mt-1 text-sm font-semibold text-foreground">
          {getRisikoLabel(profile.risiko)}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Monatliche Sparrate
        </dt>
        <dd className="mt-1 text-sm font-semibold text-foreground">
          {formatSparrate(profile.sparplan)}
        </dd>
      </div>
      <div className="min-w-0">
        <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          Prioritäten
        </dt>
        <dd className="mt-1.5 flex flex-wrap gap-1.5">
          {prioritaeten.length > 0 ? (
            prioritaeten.map((label) => (
              <Badge key={label} variant="secondary">
                {label}
              </Badge>
            ))
          ) : (
            <span className="text-sm font-semibold text-foreground">
              Keine besonderen Prioritäten
            </span>
          )}
        </dd>
      </div>
    </dl>
  );
}

export function ProfileView() {
  const hydrated = useStoreHydrated();
  const { theme, setTheme } = useTheme();

  const profile = useProfileStore((state) => state.profile);
  const resetProfile = useProfileStore((state) => state.resetProfile);
  const completedLessonIds = useProgressStore(
    (state) => state.completedLessonIds,
  );
  const quizAttempts = useProgressStore((state) => state.quizAttempts);
  const quizBestScore = useProgressStore((state) => state.quizBestScore);
  const resetProgress = useProgressStore((state) => state.resetProgress);
  const watchlistIds = useWatchlistStore((state) => state.ids);
  const clearWatchlist = useWatchlistStore((state) => state.clear);

  const [dialog, setDialog] = useState<DialogKind>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!hydrated) {
    return <ProfileSkeleton />;
  }

  const activeTheme = theme ?? "system";
  const validLessonIds = new Set(lessons.map((lektion) => lektion.id));
  const completedCount = completedLessonIds.filter((id) =>
    validLessonIds.has(id),
  ).length;
  const watchlistCount = watchlistIds.length;
  const hasProgress = completedCount > 0 || quizAttempts > 0;

  function handleProfileReset() {
    resetProfile();
    setStatusMessage(
      "Dein Anlegerprofil wurde zurückgesetzt. Lernfortschritt und Watchlist bleiben erhalten.",
    );
  }

  function handleProgressReset() {
    resetProgress();
    setStatusMessage(
      "Lernfortschritt und Quiz-Ergebnisse wurden zurückgesetzt.",
    );
  }

  function handleWatchlistClear() {
    clearWatchlist();
    setStatusMessage("Deine Watchlist wurde geleert.");
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
          Dein Bereich
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Profil &amp; Einstellungen
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
          Hier siehst du deine Angaben, passt dein Anlegerprofil an und
          entscheidest, wie Finanzpfad für dich aussieht. Alles bleibt lokal in
          deinem Browser.
        </p>
      </header>

      {statusMessage && (
        <div
          role="status"
          data-testid="profile-status-message"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200/70 bg-emerald-50/80 px-4 py-3 text-sm leading-relaxed text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p>{statusMessage}</p>
        </div>
      )}

      {/* Anlegerprofil */}
      <section aria-labelledby="profil-titel" className="mt-7">
        {profile ? (
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                    aria-hidden="true"
                  >
                    <UserRound className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle id="profil-titel" className="text-xl">
                        Dein Anlegerprofil
                      </CardTitle>
                      <Badge variant="success">Aktiv</Badge>
                    </div>
                    <CardDescription className="mt-1">
                      Erstellt am {formatDatum(profile.erstelltAm)}
                      {profile.aktualisiertAm
                        ? ` · Zuletzt aktualisiert am ${formatDatum(profile.aktualisiertAm)}`
                        : ""}
                    </CardDescription>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href="/onboarding" data-testid="edit-profile-button">
                      <Pencil aria-hidden="true" />
                      Profil bearbeiten
                    </Link>
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ProfilDetails profile={profile} />

              <div className="mt-5 rounded-lg border border-border/70 bg-muted/40 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                Dein Profil bestimmt die Reihenfolge und Auswahl der
                ETF-Beispiele auf dem Dashboard. Es ist keine Anlageberatung
                und du kannst es jederzeit ändern.
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Profil zurücksetzen? Lernfortschritt und Watchlist bleiben
                  dabei erhalten.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800 dark:border-red-500/30 dark:text-red-300 dark:hover:bg-red-500/10"
                  onClick={() => setDialog("profil")}
                  data-testid="reset-profile-button"
                >
                  <RotateCcw aria-hidden="true" />
                  Profil zurücksetzen
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card data-testid="empty-profile-card">
            <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                  aria-hidden="true"
                >
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h2
                    id="profil-titel"
                    className="text-xl font-semibold tracking-tight"
                  >
                    Noch kein Anlegerprofil
                  </h2>
                  <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
                    Mit sechs kurzen Fragen zu Ziel, Horizont, Risiko und
                    Sparrate bekommst du persönliche ETF-Beispiele und ein
                    Dashboard, das zu dir passt. Das dauert etwa zwei Minuten.
                  </p>
                </div>
              </div>
              <Button asChild className="shrink-0 self-start sm:self-auto">
                <Link href="/onboarding" data-testid="create-profile-button">
                  Profil starten
                  <ChevronRight aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        {/* Darstellung */}
        <section aria-labelledby="darstellung-titel">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                  aria-hidden="true"
                >
                  <Sun className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <CardTitle id="darstellung-titel" className="text-lg">
                    Darstellung
                  </CardTitle>
                  <CardDescription>
                    Hell, dunkel oder wie dein Gerät.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div
                role="radiogroup"
                aria-label="Farbschema auswählen"
                className="grid gap-2.5 sm:grid-cols-3"
              >
                {THEME_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const checked = activeTheme === option.value;
                  return (
                    <label
                      key={option.value}
                      className={cn(
                        "flex min-h-[92px] cursor-pointer flex-col items-start gap-2 rounded-xl border bg-card p-3 text-left transition-all focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                        checked
                          ? "border-primary bg-accent/60 shadow-sm ring-1 ring-primary dark:bg-blue-500/[0.08]"
                          : "border-border hover:border-blue-300 hover:bg-muted/50 dark:hover:border-blue-500/40",
                      )}
                    >
                      <input
                        type="radio"
                        name="theme"
                        value={option.value}
                        checked={checked}
                        onChange={() => setTheme(option.value)}
                        className="sr-only"
                        data-testid={`theme-option-${option.value}`}
                      />
                      <span className="flex w-full items-center justify-between gap-2">
                        <span
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-lg",
                            checked
                              ? "bg-primary text-white"
                              : "bg-muted text-muted-foreground",
                          )}
                          aria-hidden="true"
                        >
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        {checked && (
                          <CheckCircle2
                            className="h-4 w-4 text-blue-600 dark:text-blue-400"
                            aria-hidden="true"
                          />
                        )}
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-foreground">
                          {option.label}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted-foreground">
                          {option.beschreibung}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Die Auswahl wird lokal gespeichert und gilt auf allen Seiten.
                „Automatisch“ übernimmt die Einstellung deines Betriebssystems.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Lokale Daten */}
        <section aria-labelledby="daten-titel">
          <Card className="h-full">
            <CardHeader>
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                  aria-hidden="true"
                >
                  <ShieldCheck className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <CardTitle id="daten-titel" className="text-lg">
                    Lokale Daten
                  </CardTitle>
                  <CardDescription>
                    Was in diesem Browser gespeichert ist.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-border/70 bg-muted/30 p-2.5 text-center">
                  <GraduationCap
                    className="mx-auto h-4 w-4 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                    {completedCount}/{totalLessons}
                  </p>
                  <p className="text-[10px] leading-tight text-muted-foreground">
                    Lektionen
                  </p>
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/30 p-2.5 text-center">
                  <Trophy
                    className="mx-auto h-4 w-4 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                    {quizBestScore !== null
                      ? `${quizBestScore}/${quizQuestions.length}`
                      : "–"}
                  </p>
                  <p className="text-[10px] leading-tight text-muted-foreground">
                    Quiz-Bestwert
                  </p>
                </div>
                <div className="rounded-lg border border-border/70 bg-muted/30 p-2.5 text-center">
                  <Bookmark
                    className="mx-auto h-4 w-4 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <p className="mt-1 text-lg font-bold tabular-nums text-foreground">
                    {watchlistCount}
                  </p>
                  <p className="text-[10px] leading-tight text-muted-foreground">
                    Watchlist
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Profil, Fortschritt und Watchlist liegen ausschließlich im
                localStorage dieses Browsers. Es gibt kein Konto und keine
                Übertragung. Wenn du den Browser-speicher leerst, sind die
                Daten weg.
              </p>

              <div className="mt-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Lernfortschritt &amp; Quiz
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {completedCount} von {totalLessons} Lektionen ·{" "}
                      {quizAttempts}{" "}
                      {quizAttempts === 1 ? "Versuch" : "Versuche"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!hasProgress}
                    onClick={() => setDialog("fortschritt")}
                    data-testid="reset-progress-button"
                  >
                    <RotateCcw aria-hidden="true" />
                    Zurücksetzen
                  </Button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/70 px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      Watchlist
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {watchlistCount}{" "}
                      {watchlistCount === 1 ? "ETF gemerkt" : "ETFs gemerkt"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={watchlistCount === 0}
                    onClick={() => setDialog("watchlist")}
                    data-testid="clear-watchlist-button"
                  >
                    <Trash2 aria-hidden="true" />
                    Leeren
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>

      <div className="mt-6 rounded-xl border border-border/70 bg-muted/30 px-4 py-3.5">
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Über Finanzpfad:</span>{" "}
          Finanzpfad ist ein Bildungsangebot für Anfänger und keine
          Anlageberatung. Alle ETF-Kennzahlen sind illustrative Beispieldaten,
          keine aktuellen Marktdaten und keine Prognose. Investitionen sind mit
          Risiken bis hin zum Totalverlust verbunden.
        </p>
      </div>

      <ConfirmDialog
        open={dialog === "profil"}
        onOpenChange={(open) => setDialog(open ? "profil" : null)}
        title="Anlegerprofil zurücksetzen?"
        description="Deine Angaben zu Ziel, Risiko, Horizont, Prioritäten und Sparrate werden gelöscht. Dein Lernfortschritt und deine Watchlist bleiben erhalten. Das lässt sich nicht rückgängig machen."
        confirmLabel="Profil zurücksetzen"
        onConfirm={handleProfileReset}
        confirmTestId="confirm-reset-profile"
      />
      <ConfirmDialog
        open={dialog === "fortschritt"}
        onOpenChange={(open) => setDialog(open ? "fortschritt" : null)}
        title="Lernfortschritt zurücksetzen?"
        description="Alle als gelernt markierten Lektionen und dein Quiz-Bestwert werden gelöscht. Dein Anlegerprofil und deine Watchlist bleiben erhalten."
        confirmLabel="Fortschritt zurücksetzen"
        onConfirm={handleProgressReset}
        confirmTestId="confirm-reset-progress"
      />
      <ConfirmDialog
        open={dialog === "watchlist"}
        onOpenChange={(open) => setDialog(open ? "watchlist" : null)}
        title="Watchlist leeren?"
        description="Alle gemerkten ETFs werden aus deiner Watchlist entfernt. Dein Anlegerprofil und dein Lernfortschritt bleiben erhalten."
        confirmLabel="Watchlist leeren"
        onConfirm={handleWatchlistClear}
        confirmTestId="confirm-clear-watchlist"
      />
    </div>
  );
}

