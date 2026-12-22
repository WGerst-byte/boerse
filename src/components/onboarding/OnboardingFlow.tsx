"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeEuro,
  BookOpen,
  Building2,
  CalendarRange,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Globe2,
  GraduationCap,
  HandCoins,
  Leaf,
  LockKeyhole,
  MapPin,
  PiggyBank,
  Scale,
  ShieldCheck,
  Sparkles,
  Sprout,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

import { Disclaimer } from "@/components/Disclaimer";
import { useStoreHydrated } from "@/components/StoreHydrator";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import {
  HORIZONT_OPTIONEN,
  PRIORITAET_OPTIONEN,
  RISIKO_OPTIONEN,
  VORWISSEN_OPTIONEN,
  ZIEL_OPTIONEN,
  type ProfileOption,
} from "@/lib/profile-options";
import { useProfileStore, type InvestorProfileInput } from "@/lib/store";
import type {
  Horizont,
  Prioritaet,
  Risikoprofil,
  Vorwissen,
  Ziel,
} from "@/lib/types";
import { cn, formatEuro } from "@/lib/utils";

/**
 * ANNAHME: Die Spezifikation spricht von „5 Fragen“, listet aber sechs
 * Onboarding-Schritte inklusive der monatlichen Sparrate. Alle sechs werden
 * umgesetzt – die Sparrate ist die sechste, optionale Angabe.
 */

const STEP_LABELS = [
  "Vorwissen",
  "Ziel",
  "Horizont",
  "Risiko",
  "Prioritäten",
  "Sparrate",
] as const;

const LAST_STEP = STEP_LABELS.length - 1;

interface Answers {
  vorwissen: Vorwissen | null;
  ziel: Ziel | null;
  horizont: Horizont | null;
  risiko: Risikoprofil | null;
  prioritaeten: Prioritaet[];
  sparplan: number;
}

const INITIAL_ANSWERS: Answers = {
  vorwissen: null,
  ziel: null,
  horizont: null,
  risiko: null,
  prioritaeten: [],
  sparplan: 150, // ANNAHME: sanfter Startwert; 0 € ist jederzeit möglich.
};

const VORWISSEN_ICONS: LucideIcon[] = [Sprout, BookOpen, GraduationCap];
const ZIEL_ICONS: LucideIcon[] = [
  TrendingUp,
  PiggyBank,
  Coins,
  Leaf,
  Globe2,
  Building2,
];
const HORIZONT_ICONS: LucideIcon[] = [Clock, CalendarRange, TrendingUp];
const RISIKO_ICONS: LucideIcon[] = [ShieldCheck, Scale, Flame];
const PRIORITAET_ICONS: LucideIcon[] = [
  BadgeEuro,
  HandCoins,
  Leaf,
  Globe2,
  MapPin,
];

function RadioOption<T extends string>({
  option,
  icon: Icon,
  name,
  checked,
  onSelect,
}: {
  option: ProfileOption<T>;
  icon: LucideIcon;
  name: string;
  checked: boolean;
  onSelect: (value: T) => void;
}) {
  return (
    <label
      className={cn(
        "group flex min-h-[72px] cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 transition-all focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
        checked
          ? "border-primary bg-accent/60 shadow-sm ring-1 ring-primary dark:bg-blue-500/[0.08]"
          : "border-border hover:border-blue-300 hover:bg-muted/50 dark:hover:border-blue-500/40",
      )}
    >
      <input
        type="radio"
        name={name}
        value={option.value}
        checked={checked}
        onChange={() => onSelect(option.value)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
          checked
            ? "bg-primary text-white"
            : "bg-muted text-muted-foreground group-hover:text-foreground",
        )}
      >
        <Icon className="h-[19px] w-[19px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-snug text-foreground">
          {option.label}
        </span>
        <span className="mt-1 block text-[13px] leading-relaxed text-muted-foreground">
          {option.beschreibung}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          checked ? "border-primary" : "border-slate-300 dark:border-slate-600",
        )}
      >
        {checked && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
      </span>
    </label>
  );
}

function CheckOption({
  option,
  icon: Icon,
  checked,
  onToggle,
}: {
  option: ProfileOption<Prioritaet>;
  icon: LucideIcon;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label
      className={cn(
        "group flex min-h-[68px] cursor-pointer items-start gap-3 rounded-xl border bg-card p-4 transition-all focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
        checked
          ? "border-primary bg-accent/60 shadow-sm ring-1 ring-primary dark:bg-blue-500/[0.08]"
          : "border-border hover:border-blue-300 hover:bg-muted/50 dark:hover:border-blue-500/40",
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors",
          checked
            ? "bg-primary text-white"
            : "bg-muted text-muted-foreground group-hover:text-foreground",
        )}
      >
        <Icon className="h-[19px] w-[19px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-snug text-foreground">
          {option.label}
        </span>
        <span className="mt-1 block text-[13px] leading-relaxed text-muted-foreground">
          {option.beschreibung}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
          checked
            ? "border-primary bg-primary text-white"
            : "border-slate-300 dark:border-slate-600",
        )}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
    </label>
  );
}

function OnboardingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <Skeleton className="h-5 w-40" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8">
        <div>
          <Skeleton className="h-7 w-52" />
          <Skeleton className="mt-4 h-11 w-full max-w-sm" />
          <Skeleton className="mt-3 h-5 w-full max-w-sm" />
          <Skeleton className="mt-6 h-56 w-full rounded-xl" />
        </div>
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="mt-5 h-8 w-4/5" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <div className="mt-6 space-y-3">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function OnboardingFlow() {
  const router = useRouter();
  const hydrated = useStoreHydrated();
  const profile = useProfileStore((state) => state.profile);
  const setProfile = useProfileStore((state) => state.setProfile);

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(INITIAL_ANSWERS);
  const [initialized, setInitialized] = useState(false);
  const [hasNavigated, setHasNavigated] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Vorhandenes Profil nur einmal beim Start übernehmen.
  useEffect(() => {
    if (!hydrated || initialized) return;
    if (profile) {
      setAnswers({
        vorwissen: profile.vorwissen,
        ziel: profile.ziel,
        horizont: profile.horizont,
        risiko: profile.risiko,
        prioritaeten: profile.prioritaeten,
        sparplan: profile.sparplan,
      });
    }
    setInitialized(true);
  }, [hydrated, initialized, profile]);

  useEffect(() => {
    if (!initialized) return;
    headingRef.current?.focus({ preventScroll: true });
    if (hasNavigated) {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      sectionRef.current?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
    }
  }, [step, initialized, hasNavigated]);

  if (!hydrated || !initialized) {
    return <OnboardingSkeleton />;
  }

  const isEditing = Boolean(profile);
  const stepLabel = STEP_LABELS[step];
  const progressValue = ((step + 1) / STEP_LABELS.length) * 100;

  const canContinue =
    step === 0
      ? answers.vorwissen !== null
      : step === 1
        ? answers.ziel !== null
        : step === 2
          ? answers.horizont !== null
          : step === 3
            ? answers.risiko !== null
            : true;

  function goNext() {
    if (!canContinue || step >= LAST_STEP) return;
    setHasNavigated(true);
    setStep((current) => Math.min(LAST_STEP, current + 1));
  }

  function goBack() {
    setHasNavigated(true);
    setStep((current) => Math.max(0, current - 1));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canContinue) return;
    if (step < LAST_STEP) {
      goNext();
      return;
    }
    if (
      !answers.vorwissen ||
      !answers.ziel ||
      !answers.horizont ||
      !answers.risiko
    ) {
      return;
    }
    const input: InvestorProfileInput = {
      vorwissen: answers.vorwissen,
      ziel: answers.ziel,
      horizont: answers.horizont,
      risiko: answers.risiko,
      prioritaeten: answers.prioritaeten,
      sparplan: Math.min(2000, Math.max(0, Math.round(answers.sparplan))),
    };
    setProfile(input);
    router.push("/");
  }

  function selectSingle<K extends "vorwissen" | "ziel" | "horizont" | "risiko">(
    key: K,
    value: Answers[K],
  ) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }

  function togglePrioritaet(value: Prioritaet) {
    setAnswers((current) => ({
      ...current,
      prioritaeten: current.prioritaeten.includes(value)
        ? current.prioritaeten.filter((item) => item !== value)
        : [...current.prioritaeten, value],
    }));
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Zurück zum Dashboard
        </Link>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          6 kurze Fragen · etwa 2 Minuten
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8">
        <aside className="flex flex-col">
          <span className="hidden w-fit items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300 lg:inline-flex">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Dein Anlegerprofil
          </span>
          <h1 className="mt-3 text-balance text-2xl font-bold leading-tight tracking-tight lg:mt-4 lg:text-3xl xl:text-4xl">
            <span className="lg:hidden">Dein Anlegerprofil</span>
            <span className="hidden lg:inline">
              Finanzwissen, das zu dir passt.
            </span>
          </h1>
          <p className="mt-3 hidden max-w-md text-[15px] leading-relaxed text-muted-foreground lg:block">
            Beantworte ein paar Fragen zu deinen Zielen und deinem Umgang mit
            Risiko. Daraus entsteht dein persönlicher Startpunkt – ohne
            richtig oder falsch.
          </p>

          <div className="mt-6 rounded-xl border border-border/80 bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-foreground">
                Schritt {step + 1} von {STEP_LABELS.length}
              </p>
              <span className="text-[11px] font-medium text-muted-foreground">
                {stepLabel}
              </span>
            </div>
            <Progress
              value={progressValue}
              className="mt-3"
              aria-label={`Onboarding-Fortschritt: Schritt ${step + 1} von ${STEP_LABELS.length}`}
            />
            <ol className="mt-4 hidden space-y-0.5 lg:block">
              {STEP_LABELS.map((label, index) => {
                const done = index < step;
                const current = index === step;
                return (
                  <li
                    key={label}
                    aria-current={current ? "step" : undefined}
                    className={cn(
                      "flex min-h-9 items-center gap-2.5 rounded-lg px-2 text-[13px]",
                      current
                        ? "bg-accent/70 font-semibold text-blue-800 dark:bg-blue-500/10 dark:text-blue-200"
                        : done
                          ? "text-muted-foreground"
                          : "text-muted-foreground/70",
                    )}
                  >
                    {done ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold",
                          current
                            ? "border-primary bg-primary text-white"
                            : "border-border",
                        )}
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                    )}
                    {label}
                    {done && <span className="sr-only">(erledigt)</span>}
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-4 hidden rounded-xl border border-border/70 bg-muted/40 p-4 lg:block">
            <div className="flex items-start gap-2.5">
              <LockKeyhole
                className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Deine Antworten bleiben in diesem Browser gespeichert. Es gibt
                kein Konto und keine Übertragung an Dritte.
              </p>
            </div>
          </div>

          <Disclaimer className="mt-4 hidden lg:flex" />
        </aside>

        <section
          ref={sectionRef}
          aria-labelledby="onboarding-frage"
          className="scroll-mt-20 rounded-xl border border-border/80 bg-card p-5 shadow-card sm:p-7 lg:scroll-mt-6"
        >
          <form onSubmit={handleSubmit} noValidate>
            <div key={step} className="animate-rise-in">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
                Frage {step + 1}
              </p>

              {step === 0 && (
                <>
                  <h2
                    id="onboarding-frage"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight focus:outline-none sm:text-[26px]"
                  >
                    Wie viel Erfahrung hast du schon mit Geldanlage?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Es gibt keine falsche Antwort. Wähle das, was gerade am
                    besten passt.
                  </p>
                  <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Vorwissen">
                    {VORWISSEN_OPTIONEN.map((option, index) => (
                      <RadioOption
                        key={option.value}
                        option={option}
                        icon={VORWISSEN_ICONS[index] ?? BookOpen}
                        name="vorwissen"
                        checked={answers.vorwissen === option.value}
                        onSelect={(value) => selectSingle("vorwissen", value)}
                      />
                    ))}
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h2
                    id="onboarding-frage"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight focus:outline-none sm:text-[26px]"
                  >
                    Was möchtest du mit deinem Geld erreichen?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Dein Ziel gibt die Richtung vor. Du kannst es später
                    jederzeit ändern.
                  </p>
                  <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Anlageziel">
                    {ZIEL_OPTIONEN.map((option, index) => (
                      <RadioOption
                        key={option.value}
                        option={option}
                        icon={ZIEL_ICONS[index] ?? TrendingUp}
                        name="ziel"
                        checked={answers.ziel === option.value}
                        onSelect={(value) => selectSingle("ziel", value)}
                      />
                    ))}
                  </div>
                  {answers.ziel === "einzelaktien" && (
                    <p className="mt-3 rounded-lg border border-border/70 bg-muted/50 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                      Hinweis: In dieser Version lernst du die Grundlagen rund
                      um Aktien und ETFs. Eine Analyse einzelner Unternehmen ist
                      für eine spätere Phase vorgesehen.
                    </p>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <h2
                    id="onboarding-frage"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight focus:outline-none sm:text-[26px]"
                  >
                    Wie lange kannst du dein Geld investiert lassen?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Der Anlagehorizont ist die Zeit, in der du dein Geld nicht
                    brauchst. Je länger er ist, desto eher kannst du
                    Kursschwankungen aussitzen.
                  </p>
                  <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Anlagehorizont">
                    {HORIZONT_OPTIONEN.map((option, index) => (
                      <RadioOption
                        key={option.value}
                        option={option}
                        icon={HORIZONT_ICONS[index] ?? Clock}
                        name="horizont"
                        checked={answers.horizont === option.value}
                        onSelect={(value) => selectSingle("horizont", value)}
                      />
                    ))}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h2
                    id="onboarding-frage"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight focus:outline-none sm:text-[26px]"
                  >
                    Wie viel Risiko passt zu dir?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Risiko bedeutet, dass du Geld verlieren kannst. Wähle, wie
                    viel Schwankung du aushalten könntest, ohne unruhig zu
                    werden.
                  </p>
                  <div className="mt-5 space-y-2.5" role="radiogroup" aria-label="Risikoprofil">
                    {RISIKO_OPTIONEN.map((option, index) => (
                      <RadioOption
                        key={option.value}
                        option={option}
                        icon={RISIKO_ICONS[index] ?? ShieldCheck}
                        name="risiko"
                        checked={answers.risiko === option.value}
                        onSelect={(value) => selectSingle("risiko", value)}
                      />
                    ))}
                  </div>
                  <p className="mt-4 rounded-lg border border-amber-200/70 bg-amber-50/70 px-3.5 py-3 text-xs leading-relaxed text-amber-950 dark:border-amber-400/20 dark:bg-amber-400/[0.07] dark:text-amber-100">
                    Wichtig: Auch vermeintlich sichere Anlagen können an Wert
                    verlieren. Ein Totalverlust ist bei riskanteren Anlagen
                    möglich. Deine Auswahl ist keine Garantie.
                  </p>
                </>
              )}

              {step === 4 && (
                <>
                  <h2
                    id="onboarding-frage"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight focus:outline-none sm:text-[26px]"
                  >
                    Was ist dir besonders wichtig?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Mehrfachauswahl möglich. Wähle alles, was für dich zählt –
                    oder lass die Frage offen.
                  </p>
                  <div className="mt-5 space-y-2.5">
                    {PRIORITAET_OPTIONEN.map((option, index) => (
                      <CheckOption
                        key={option.value}
                        option={option}
                        icon={PRIORITAET_ICONS[index] ?? Sparkles}
                        checked={answers.prioritaeten.includes(option.value)}
                        onToggle={() => togglePrioritaet(option.value)}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {answers.prioritaeten.length === 0
                      ? "Keine Priorität ausgewählt – das ist völlig in Ordnung."
                      : `${answers.prioritaeten.length} ${
                          answers.prioritaeten.length === 1
                            ? "Priorität ausgewählt"
                            : "Prioritäten ausgewählt"
                        }.`}
                  </p>
                </>
              )}

              {step === 5 && (
                <>
                  <h2
                    id="onboarding-frage"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-2 text-balance text-2xl font-semibold leading-tight tracking-tight focus:outline-none sm:text-[26px]"
                  >
                    Wie viel möchtest du monatlich sparen?
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Die Sparrate ist deine persönliche Einordnung. Sie ist keine
                    Aufforderung, genau diesen Betrag anzulegen – und 0 € ist
                    eine genauso gültige Antwort.
                  </p>

                  <div className="mt-6 rounded-xl border border-border/80 bg-muted/30 px-4 py-5 sm:px-6">
                    <p className="text-center">
                      <span className="text-4xl font-bold tracking-tight text-foreground tabular-nums sm:text-5xl">
                        {formatEuro(answers.sparplan)}
                      </span>
                      <span className="ml-2 text-sm text-muted-foreground">
                        pro Monat
                      </span>
                    </p>
                    <Slider
                      value={[answers.sparplan]}
                      onValueChange={(values) =>
                        setAnswers((current) => ({
                          ...current,
                          sparplan: values[0] ?? 0,
                        }))
                      }
                      min={0}
                      max={2000}
                      step={25}
                      aria-label="Monatliche Sparrate in Euro"
                      className="mt-5"
                    />
                    <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                      <span>0 €</span>
                      <span>2.000 €</span>
                    </div>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      {[0, 100, 250, 500].map((value) => (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={answers.sparplan === value}
                          onClick={() =>
                            setAnswers((current) => ({
                              ...current,
                              sparplan: value,
                            }))
                          }
                          className={cn(
                            "inline-flex min-h-11 items-center justify-center rounded-lg border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            answers.sparplan === value
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-foreground hover:bg-muted",
                          )}
                        >
                          {formatEuro(value)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 rounded-lg border border-border/70 bg-muted/30 px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
                    Deine Sparrate wird nur lokal in deinem Profil gespeichert.
                    Ob und wie viel du tatsächlich anlegst, entscheidest allein
                    du.
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
              {step > 0 ? (
                <Button type="button" variant="outline" onClick={goBack}>
                  <ArrowLeft aria-hidden="true" />
                  Zurück
                </Button>
              ) : (
                <Button asChild variant="ghost">
                  <Link href="/">
                    <ArrowLeft aria-hidden="true" />
                    Abbrechen
                  </Link>
                </Button>
              )}

              <Button
                type="submit"
                disabled={!canContinue}
                className="sm:min-w-[160px]"
                data-testid={step === LAST_STEP ? "onboarding-submit" : "onboarding-next"}
              >
                {step === LAST_STEP ? (
                  <>
                    {isEditing ? "Profil aktualisieren" : "Profil erstellen"}
                    <Check aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Weiter
                    <ArrowRight aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
              {isEditing
                ? "Du bearbeitest dein bestehendes Profil. Es wird erst mit dem Abschluss gespeichert."
                : "Deine Antworten werden erst am Ende gespeichert. Nichts wird übertragen."}
            </p>
          </form>
        </section>
      </div>

      <div className="mt-6 lg:hidden">
        <Disclaimer />
      </div>
    </div>
  );
}
