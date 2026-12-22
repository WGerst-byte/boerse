"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock,
  GraduationCap,
  Info,
  Library,
  Pencil,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { SearchBar } from "@/components/SearchBar";
import { RecommendationCard } from "@/components/cards/RecommendationCard";
import { useStoreHydrated } from "@/components/StoreHydrator";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  etfs,
  getLessonModule,
  glossaryEntries,
  lessons,
  quizQuestions,
  totalLessons,
} from "@/lib/content";
import {
  getHorizontLabel,
  getPrioritaetenLabels,
  getRisikoLabel,
  getZielLabel,
} from "@/lib/profile-options";
import {
  describeRecommendationLogic,
  getRecommendations,
} from "@/lib/recommendations";
import {
  useProfileStore,
  useProgressStore,
  useWatchlistStore,
} from "@/lib/store";
import type { Ziel } from "@/lib/types";
import { cn, formatSparrate } from "@/lib/utils";

const LESSON_IDS = new Set(lessons.map((lektion) => lektion.id));

const ZIEL_HEADLINES: Record<Ziel, string> = {
  vermoegen: "Schritt für Schritt ein Polster aufbauen.",
  altersvorsorge: "Heute an morgen denken – mit einem klaren Plan.",
  dividenden: "Regelmäßige Erträge verstehen und einordnen.",
  nachhaltig: "Geld anlegen, das zu deinen Werten passt.",
  breite_streuung: "Breit aufgestellt in die Zukunft.",
  einzelaktien: "Unternehmen verstehen. Chancen und Risiken erkennen.",
};

const ZIEL_SUBTEXTE: Record<Ziel, string> = {
  vermoegen:
    "Dein Fokus liegt auf dem schrittweisen Aufbau von Vermögen. Lerne zuerst die Grundlagen und entscheide dann in deinem Tempo.",
  altersvorsorge:
    "Du möchtest langfristig vorsorgen. Deshalb steht bei dir das ruhige, kontinuierliche Dranbleiben im Mittelpunkt.",
  dividenden:
    "Du interessierst dich für regelmäßige Ausschüttungen. Lerne, wie sie entstehen, was sie kosten und warum sie keine Garantie sind.",
  nachhaltig:
    "Ökologische und soziale Kriterien sind dir wichtig. Lerne, was Nachhaltigkeits-Siegel bedeuten und wo ihre Grenzen liegen.",
  breite_streuung:
    "Du möchtest möglichst breit investieren. Lerne, warum Streuung über Länder, Branchen und Anlageklassen so wichtig ist.",
  einzelaktien:
    "Du möchtest Unternehmen und ihre Aktien besser verstehen. Starte mit den Grundlagen – eine konkrete Aktienanalyse folgt in einer späteren Phase.",
};

function DashboardSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      data-testid="dashboard-loading"
      aria-busy="true"
      aria-label="Dashboard wird geladen"
    >
      <Skeleton className="h-[420px] w-full rounded-xl sm:h-[360px]" />
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
      <div className="mt-10">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="mt-3 h-4 w-full max-w-xl" />
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-72 w-full rounded-xl lg:col-span-2" />
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
  linkLabel,
  testId,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  href: string;
  linkLabel: string;
  testId?: string;
}) {
  return (
    <div
      className="flex h-full flex-col rounded-xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
      data-testid={testId}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
          aria-hidden="true"
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums text-foreground">
        {value}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{hint}</p>
      <Link
        href={href}
        className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-2 text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-blue-300 dark:hover:text-blue-200"
      >
        {linkLabel}
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

function ProfileSummaryCard({
  profile,
}: {
  profile: NonNullable<ReturnType<typeof useProfileStore.getState>["profile"]>;
}) {
  const prioritaeten = getPrioritaetenLabels(profile.prioritaeten);

  return (
    <div
      className="rounded-xl border border-border/80 bg-card/95 p-5 shadow-card backdrop-blur-sm"
      data-testid="profile-summary"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
            aria-hidden="true"
          >
            <UserRound className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-muted-foreground">
              Dein Anlegerprofil
            </p>
            <p className="truncate text-sm font-semibold text-foreground">
              {getZielLabel(profile.ziel)}
            </p>
          </div>
        </div>
        <Link
          href="/onboarding"
          data-testid="profile-edit-link"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-blue-300 dark:hover:bg-blue-500/10"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          Anpassen
        </Link>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/60 pt-4">
        <div className="min-w-0">
          <dt className="text-[11px] text-muted-foreground">Risikoprofil</dt>
          <dd className="mt-0.5 text-sm font-semibold text-foreground">
            {getRisikoLabel(profile.risiko)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] text-muted-foreground">Horizont</dt>
          <dd className="mt-0.5 text-sm font-semibold text-foreground">
            {getHorizontLabel(profile.horizont)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] text-muted-foreground">Sparrate</dt>
          <dd className="mt-0.5 text-sm font-semibold text-foreground">
            {formatSparrate(profile.sparplan)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-[11px] text-muted-foreground">Vorwissen</dt>
          <dd className="mt-0.5 text-sm font-semibold text-foreground">
            {profile.vorwissen === "anfaenger"
              ? "Anfänger"
              : profile.vorwissen === "grundkenntnisse"
                ? "Grundkenntnisse"
                : "Fortgeschritten"}
          </dd>
        </div>
      </dl>

      <div className="mt-4 border-t border-border/60 pt-4">
        <p className="text-[11px] text-muted-foreground">Deine Prioritäten</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {prioritaeten.length > 0 ? (
            prioritaeten.map((label) => (
              <Badge key={label} variant="secondary">
                {label}
              </Badge>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">
              Keine besonderen Prioritäten
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function HowItWorksCard() {
  const schritte = [
    {
      titel: "6 Fragen beantworten",
      text: "Vorwissen, Ziel, Horizont, Risiko, Prioritäten und Sparrate.",
    },
    {
      titel: "Passende Empfehlungen sehen",
      text: "Fünf ETFs mit je einem nachvollziehbaren Satz Begründung.",
    },
    {
      titel: "In deinem Tempo lernen",
      text: "Module, Lexikon und Quiz – jederzeit und ohne Verkaufsdruck.",
    },
  ];

  return (
    <div className="rounded-xl border border-border/80 bg-card/95 p-5 shadow-card backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <Sparkles
          className="h-4 w-4 text-blue-600 dark:text-blue-400"
          aria-hidden="true"
        />
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          So funktioniert&apos;s
        </p>
      </div>
      <ol className="mt-4 space-y-4">
        {schritte.map((schritt, index) => (
          <li key={schritt.titel} className="flex gap-3">
            <span
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {schritt.titel}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {schritt.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 flex items-center gap-1.5 border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Kein Konto nötig. Alles bleibt lokal in deinem Browser.
      </p>
    </div>
  );
}

function ExploreCard({
  icon: Icon,
  title,
  description,
  href,
  testId,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  testId?: string;
}) {
  return (
    <Link
      href={href}
      data-testid={testId}
      className="group flex min-h-[152px] flex-col rounded-xl border border-border/80 bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:border-blue-500/30"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:group-hover:bg-blue-500/20"
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </span>
        <ArrowUpRight
          className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-300"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-4 text-base font-semibold tracking-tight text-foreground">
        {title}
      </h3>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
        {description}
      </p>
    </Link>
  );
}

export function DashboardView() {
  const hydrated = useStoreHydrated();
  const profile = useProfileStore((state) => state.profile);
  const completedLessonIds = useProgressStore(
    (state) => state.completedLessonIds,
  );
  const quizBestScore = useProgressStore((state) => state.quizBestScore);
  const watchlistIds = useWatchlistStore((state) => state.ids);

  if (!hydrated) {
    return <DashboardSkeleton />;
  }

  const completedCount = completedLessonIds.filter((id) =>
    LESSON_IDS.has(id),
  ).length;
  const progressPercent =
    totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  const nextLesson = lessons.find(
    (lektion) => !completedLessonIds.includes(lektion.id),
  );
  const nextModule = nextLesson
    ? getLessonModule(nextLesson.modulId)
    : undefined;
  const nextLessonPosition = nextLesson
    ? (nextModule?.lektionen.findIndex((l) => l.id === nextLesson.id) ?? 0) + 1
    : 0;
  const continueHref = nextLesson
    ? `/lernen/${nextLesson.modulId}?lektion=${nextLesson.id}`
    : "/quiz";
  const continueLabel = nextLesson
    ? completedCount === 0
      ? "Erste Lektion starten"
      : "Weiterlernen"
    : "Quiz starten";
  const recommendations = profile ? getRecommendations(profile, 5) : [];
  const rules = profile ? describeRecommendationLogic(profile) : [];
  const watchlistCount = watchlistIds.filter((id) =>
    etfs.some((etf) => etf.id === id),
  ).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Hero */}
      <section
        className="relative overflow-hidden rounded-xl border border-blue-100/80 bg-gradient-to-br from-blue-50 via-card to-sky-50/70 p-5 shadow-card dark:border-blue-500/15 dark:from-blue-950/40 dark:via-card dark:to-slate-900 sm:p-8"
        aria-labelledby="dashboard-headline"
        data-testid="dashboard-hero"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-500/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10"
        />

        <div className="relative grid gap-6 lg:grid-cols-[1.3fr_0.7fr] lg:items-center lg:gap-8">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/80 px-3 py-1 text-[11px] font-semibold text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {profile
                ? "Dein persönlicher Finanzpfad"
                : "Finanzbildung für den Start"}
            </span>
            <h1
              id="dashboard-headline"
              data-testid="dashboard-headline"
              className="mt-4 max-w-2xl text-balance text-3xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-4xl lg:text-[42px]"
            >
              {profile
                ? ZIEL_HEADLINES[profile.ziel]
                : "Finanzen verstehen. Selbst entscheiden."}
            </h1>
            <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-muted-foreground sm:text-base">
              {profile
                ? ZIEL_SUBTEXTE[profile.ziel]
                : "Keine Fachsprache, keine Verkaufsgespräche: Lerne in deinem Tempo, wie Börse, Aktien und ETFs funktionieren – und was Risiko für dich bedeutet."}
            </p>

            {profile && (
              <p className="mt-3 max-w-xl text-xs leading-relaxed text-muted-foreground">
                Dein Profil: {getRisikoLabel(profile.risiko)}es Risiko ·{" "}
                {getHorizontLabel(profile.horizont)} · Ziel{" "}
                {getZielLabel(profile.ziel)}. Deine Empfehlungen unten richten
                sich danach.
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {profile ? (
                <>
                  <Button asChild>
                    <Link href={continueHref} data-testid="hero-continue">
                      <BookOpen aria-hidden="true" />
                      {continueLabel}
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="#empfehlungen">
                      <Sparkles aria-hidden="true" />
                      Meine Empfehlungen
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild>
                    <Link href="/onboarding" data-testid="hero-start-onboarding">
                      <Sparkles aria-hidden="true" />
                      Profil starten – 2 Minuten
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="#entdecken">
                      <BookOpen aria-hidden="true" />
                      Erst mal umsehen
                    </Link>
                  </Button>
                </>
              )}
            </div>

            <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Bildungsinhalte, keine Anlageberatung. Investitionen sind mit
              Risiken bis hin zum Totalverlust verbunden.
            </p>
          </div>

          <div className="min-w-0">
            {profile ? (
              <ProfileSummaryCard profile={profile} />
            ) : (
              <HowItWorksCard />
            )}
          </div>
        </div>
      </section>

      {profile ? (
        <>
          {/* Fortschritt */}
          <section
            aria-label="Dein Fortschritt"
            className="mt-6 grid gap-4 sm:grid-cols-3"
          >
            <StatCard
              icon={GraduationCap}
              label="Lernfortschritt"
              value={`${completedCount} / ${totalLessons}`}
              hint={`${progressPercent} % der Lektionen abgeschlossen`}
              href={continueHref}
              linkLabel={completedCount === 0 ? "Erste Lektion starten" : "Weiterlernen"}
              testId="stat-learning"
            />
            <StatCard
              icon={Trophy}
              label="Quiz"
              value={
                quizBestScore !== null
                  ? `${quizBestScore} / ${quizQuestions.length}`
                  : "Noch offen"
              }
              hint={
                quizBestScore !== null
                  ? `${quizQuestions.length} Fragen zu 5 Themengebieten`
                  : `Teste dein Wissen in ${quizQuestions.length} Fragen.`
              }
              href="/quiz"
              linkLabel={quizBestScore !== null ? "Nochmal spielen" : "Quiz starten"}
              testId="stat-quiz"
            />
            <StatCard
              icon={Bookmark}
              label="Watchlist"
              value={`${watchlistCount}`}
              hint="gemerkte ETFs – lokal in deinem Browser gespeichert"
              href="/watchlist"
              linkLabel="Watchlist öffnen"
              testId="stat-watchlist"
            />
          </section>

          {/* Empfehlungen */}
          <section
            id="empfehlungen"
            aria-labelledby="empfehlungen-titel"
            className="mt-10 scroll-mt-24"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                  Für dich ausgewählt
                </p>
                <h2
                  id="empfehlungen-titel"
                  className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
                >
                  Deine Top 5 ETFs
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Abgeleitet aus deinen Angaben. Die Reihenfolge zeigt die
                  Übereinstimmung mit deinem Profil – keine Kaufempfehlung und
                  keine Prognose.
                </p>
              </div>
              <Button asChild variant="outline" size="sm" className="self-start sm:self-auto">
                <Link href="/onboarding" data-testid="edit-profile-link">
                  <Pencil aria-hidden="true" />
                  Profil anpassen
                </Link>
              </Button>
            </div>

            <p className="mt-4 rounded-lg bg-muted/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">Kennzahlen kurz erklärt:</span>{" "}
              Kosten pro Jahr sind die laufenden Gebühren (TER). Die Rendite
              ist der historische Durchschnitt pro Jahr über fünf Jahre – keine
              Garantie für die Zukunft. Risiko: 1 = niedrig, 5 = hoch. Alle
              Werte sind illustrative Beispieldaten.
            </p>

            <div
              className="mt-5 grid gap-4 lg:grid-cols-2"
              data-testid="recommendation-list"
            >
              {recommendations.map((recommendation, index) => (
                <RecommendationCard
                  key={recommendation.etf.id}
                  recommendation={recommendation}
                  rank={index + 1}
                />
              ))}
            </div>

            <details
              className="group mt-4 rounded-xl border border-border/80 bg-card shadow-sm"
              data-testid="recommendation-method"
            >
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden sm:px-5">
                <span className="flex items-center gap-2">
                  <Info
                    className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  So entstehen deine Empfehlungen
                </span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="border-t border-border/60 px-4 py-4 sm:px-5">
                <ul className="space-y-2.5">
                  {rules.map((regel) => (
                    <li
                      key={regel}
                      className="flex items-start gap-2.5 text-[13px] leading-relaxed text-muted-foreground"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                      <span>{regel}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3.5 border-t border-border/60 pt-3 text-xs leading-relaxed text-muted-foreground">
                  Die Logik ist bewusst einfach und nachvollziehbar. Sie ist
                  keine Anlageberatung und ersetzt keine persönliche
                  Finanzplanung. Ein niedriges Risiko bedeutet nicht, dass kein
                  Verlust möglich ist. Alle Kennzahlen sind illustrative
                  Beispieldaten.
                </p>
              </div>
            </details>
          </section>
        </>
      ) : (
        /* Onboarding-CTA für neue Besucher */
        <section
          id="empfehlungen"
          aria-labelledby="onboarding-cta-titel"
          className="mt-8 scroll-mt-24 rounded-xl border border-border/80 bg-card p-5 shadow-card sm:p-7"
          data-testid="onboarding-cta"
        >
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                Deine Empfehlungen
              </p>
              <h2
                id="onboarding-cta-titel"
                className="mt-1.5 text-balance text-2xl font-bold tracking-tight sm:text-[28px]"
              >
                Welche ETFs zu dir passen? Finde es in zwei Minuten heraus.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Beantworte sechs kurze Fragen zu Ziel, Horizont und Risiko.
                Danach zeigen wir dir fünf passende Beispiele mit einer
                nachvollziehbaren Begründung – und du kannst dein Profil
                jederzeit ändern.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild>
                  <Link href="/onboarding" data-testid="start-onboarding-cta">
                    <Sparkles aria-hidden="true" />
                    Profil starten
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/lernen">
                    <BookOpen aria-hidden="true" />
                    Zuerst lernen
                  </Link>
                </Button>
              </div>
            </div>
            <div className="rounded-xl border border-border/70 bg-muted/40 p-4 sm:p-5">
              <p className="text-xs font-semibold text-foreground">
                Das bekommst du
              </p>
              <ul className="mt-3 space-y-3">
                {[
                  "Top 5 ETFs, passend zu deinen Angaben",
                  "Je ein Satz, der die Empfehlung erklärt",
                  "Ein Dashboard, das sich mit deinem Profil ändert",
                  "Alles lokal gespeichert – ohne Konto",
                ].map((punkt) => (
                  <li
                    key={punkt}
                    className="flex items-start gap-2.5 text-[13px] leading-relaxed text-muted-foreground"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                    {punkt}
                  </li>
                ))}
              </ul>
              <p className="mt-4 border-t border-border/60 pt-3 text-[11px] leading-relaxed text-muted-foreground">
                Keine Kaufempfehlung, keine Renditegarantie. Beispieldaten.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Weiterlernen */}
      <section
        aria-labelledby="weiterlernen-titel"
        className="mt-10 scroll-mt-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Dein Lernpfad
            </p>
            <h2
              id="weiterlernen-titel"
              className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
            >
              {nextLesson ? "Weiterlernen" : "Alles geschafft"}
            </h2>
          </div>
          <Link
            href="/lernen"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-blue-300 dark:hover:text-blue-200"
          >
            Alle Module ansehen
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <Card className="mt-4 overflow-hidden">
          {nextLesson ? (
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex min-w-0 items-start gap-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                  aria-hidden="true"
                >
                  <BookOpen className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-600 dark:text-blue-400">
                    {nextLesson.modulTitel}
                    {nextModule
                      ? ` · Lektion ${nextLessonPosition} von ${nextModule.lektionen.length}`
                      : ""}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold leading-snug tracking-tight text-foreground">
                    {nextLesson.titel}
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {nextLesson.merksatz}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {nextLesson.dauer_min} Min. Lesezeit
                  </p>
                </div>
              </div>
              <Button asChild className="shrink-0 self-start sm:self-auto">
                <Link href={continueHref}>
                  {completedCount === 0 ? "Erste Lektion öffnen" : "Lektion öffnen"}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-4">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                  aria-hidden="true"
                >
                  <Trophy className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground">
                    Du hast alle {totalLessons} Lektionen abgeschlossen.
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    Stark! Teste dein Wissen im Quiz oder wiederhole einzelne
                    Lektionen in deinem eigenen Tempo.
                  </p>
                </div>
              </div>
              <Button asChild className="shrink-0 self-start sm:self-auto">
                <Link href="/quiz">
                  Quiz starten
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          )}
        </Card>
      </section>

      {/* Entdecken & Suche */}
      <section
        id="entdecken"
        aria-labelledby="entdecken-titel"
        className="mt-10 scroll-mt-24"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
            Mehr entdecken
          </p>
          <h2
            id="entdecken-titel"
            className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
          >
            Wissen, das bleibt.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Suche direkt in Lektionen, Lexikon, ETFs und Quizfragen – oder
            stöbere in einem der Bereiche.
          </p>
        </div>

        <div className="mt-4">
          <SearchBar
            placeholder="Zum Beispiel: ETF, Zinseszins, Risiko oder Sparplan"
            ariaLabel="Alle Inhalte durchsuchen"
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <ExploreCard
            icon={Library}
            title="Finanzlexikon"
            description={`${glossaryEntries.length} Begriffe kurz und verständlich erklärt – von Aktie bis Zinseszins.`}
            href="/lexikon"
            testId="explore-lexikon"
          />
          <ExploreCard
            icon={CircleHelp}
            title="Quiz"
            description={`${quizQuestions.length} Fragen zu Börse, Aktien, ETFs, Fonds und Risiko – mit Erklärung nach jeder Antwort.`}
            href="/quiz"
            testId="explore-quiz"
          />
          <ExploreCard
            icon={Bookmark}
            title="Watchlist"
            description={
              watchlistCount > 0
                ? `${watchlistCount} ${watchlistCount === 1 ? "ETF" : "ETFs"} gemerkt – sie bleiben nach dem Neuladen erhalten.`
                : "Merke dir ETFs und behalte sie im Blick – lokal in deinem Browser gespeichert."
            }
            href="/watchlist"
            testId="explore-watchlist"
          />
        </div>
      </section>
    </div>
  );
}

