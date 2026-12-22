import Link from "next/link";
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Info,
  Landmark,
  Leaf,
  ListChecks,
  Scale,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { EtfCard } from "@/components/cards/EtfCard";
import { WatchlistButton } from "@/components/WatchlistButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { etfs } from "@/lib/content";
import {
  COMPARE_DATA_NOTE,
  DETAIL_KENNZAHLEN_HILFE,
  buildCompareHref,
  getAnlageklasseLabel,
  getAusschuettungLabel,
  getChancenUndRisiken,
  getReplikationLabel,
  getRisikoLabel,
  getSimilarEtfs,
  isBondEtf,
} from "@/lib/etfs";
import type { Etf } from "@/lib/types";
import { formatProzent, formatVolumen } from "@/lib/utils";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

interface DetailFeld {
  label: string;
  value: string;
  hint?: string;
}

interface Kpi {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
}

function buildKpis(etf: Etf): Kpi[] {
  const renditeZeichen = etf.rendite_5j_pa > 0 ? "+" : "";
  return [
    {
      label: "Kosten pro Jahr (TER)",
      value: formatProzent(etf.ter, 2),
      hint: "Laufende Gebühren des Fonds",
      icon: Wallet,
    },
    {
      label: "Rendite 5 Jahre",
      value: `${renditeZeichen}${formatProzent(etf.rendite_5j_pa, 1)}`,
      hint: "pro Jahr, historischer Durchschnitt – keine Prognose",
      icon: TrendingUp,
    },
    {
      label: "Risiko",
      value: `${etf.risiko} / 5`,
      hint: `${getRisikoLabel(etf.risiko)} · 1 = niedrig, 5 = hoch`,
      icon: Scale,
    },
    {
      label: "Fondsvolumen",
      value: formatVolumen(etf.fondsvolumen_mio),
      hint: "Gesamtes angelegtes Geld im Fonds",
      icon: Landmark,
    },
  ];
}

function buildFelder(etf: Etf): DetailFeld[] {
  return [
    { label: "Anbieter", value: etf.anbieter },
    {
      label: "ISIN",
      value: etf.isin,
      hint: "Internationale Kennnummer des Fonds",
    },
    {
      label: "WKN",
      value: etf.wkn,
      hint: "Deutsche Wertpapierkennnummer",
    },
    {
      label: "Anlageklasse",
      value: getAnlageklasseLabel(etf),
      hint: isBondEtf(etf)
        ? "Anleihen-ETFs halten festverzinsliche Wertpapiere."
        : "Aktien-ETFs halten Anteile an vielen Unternehmen.",
    },
    { label: "Region", value: etf.region },
    { label: "Sektor", value: etf.sektor },
    {
      label: "Kosten pro Jahr (TER)",
      value: formatProzent(etf.ter, 2),
      hint: "Laufende Gebühren, die jährlich dem Fondsvermögen entnommen werden.",
    },
    {
      label: "Fondsvolumen",
      value: formatVolumen(etf.fondsvolumen_mio),
      hint: "Gesamtes angelegtes Geld im Fonds.",
    },
    {
      label: "Alter",
      value: `${etf.alter_jahre} Jahre`,
      hint: "Seit Auflage des Fonds.",
    },
    {
      label: "Replikation",
      value: getReplikationLabel(etf.replikation),
      hint:
        etf.replikation === "physisch"
          ? "Physisch = der Fonds kauft die echten Wertpapiere des Index."
          : "Synthetisch = der Index wird über Tauschgeschäfte mit einer Bank nachgebildet.",
    },
    {
      label: "Ausschüttung",
      value: getAusschuettungLabel(etf.ausschuettung),
      hint:
        etf.ausschuettung === "thesaurierend"
          ? "Thesaurierend = Erträge werden automatisch wieder im Fonds angelegt."
          : "Ausschüttend = Erträge werden an dich ausgezahlt.",
    },
    {
      label: "Nachhaltigkeit",
      value: etf.nachhaltig
        ? "Ja – berücksichtigt Nachhaltigkeitskriterien"
        : "Nein – kein Nachhaltigkeitsfilter",
      hint: etf.nachhaltig
        ? "Kann das Anlageuniversum einschränken und zu anderen Ergebnissen führen."
        : undefined,
    },
    {
      label: "Sparplanfähig",
      value: etf.sparplanfaehig ? "Ja" : "Nein",
      hint: etf.sparplanfaehig
        ? "Kann regelmäßig über einen Sparplan bespart werden – Verfügbarkeit bei deiner Bank prüfen."
        : "Nicht als Sparplan ausgewiesen – Verfügbarkeit bei deiner Bank prüfen.",
    },
    {
      label: "Währung",
      value: etf.waehrung,
      hint: "Fondswährung – Wechselkurse können das Ergebnis beeinflussen.",
    },
    {
      label: "Risiko",
      value: `${etf.risiko} / 5 · ${getRisikoLabel(etf.risiko)}`,
      hint: "Skala 1 = niedrig bis 5 = hoch. Beschreibt, wie stark der Wert schwanken kann (Volatilität).",
    },
    {
      label: "Rendite 5 Jahre",
      value: `${etf.rendite_5j_pa > 0 ? "+" : ""}${formatProzent(etf.rendite_5j_pa, 1)} pro Jahr`,
      hint: "Historischer Durchschnitt pro Jahr, keine Prognose.",
    },
    {
      label: "Tracking-Differenz",
      value: formatProzent(etf.tracking_difference, 2),
      hint: "Abweichung vom Index in Prozentpunkten pro Jahr – je kleiner, desto näher.",
    },
  ];
}

/**
 * Detailseite eines ETFs: Hero, Kernkennzahlen, alle Felder als
 * Definitionsliste, Erklärungen, Chancen & Risiken und ähnliche ETFs.
 * Rein serverseitig; interaktive Teile (Watchlist, Karten) sind Client-Inseln.
 */
export function EtfDetailView({ etf }: { etf: Etf }) {
  const istAnleihe = isBondEtf(etf);
  const kpis = buildKpis(etf);
  const felder = buildFelder(etf);
  const { chancen, risiken } = getChancenUndRisiken(etf);
  const aehnliche = getSimilarEtfs(etf, etfs, 3);
  const vergleichHref = buildCompareHref([etf.id]);

  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
      data-testid="etf-detail"
      data-etf-id={etf.id}
    >
      <nav aria-label="Brotkrumen">
        <ol className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
          <li className="min-w-0">
            <Link
              href="/vergleichen"
              className={`inline-flex min-h-11 items-center gap-1 rounded-lg px-1 transition-colors hover:text-foreground ${FOCUS_RING}`}
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              ETF-Vergleich
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight className="h-3.5 w-3.5" />
          </li>
          <li
            aria-current="page"
            className="min-w-0 break-words px-1 py-2 font-medium text-foreground"
          >
            {etf.name}
          </li>
        </ol>
      </nav>

      {/* Hero */}
      <section
        aria-labelledby="etf-name"
        className="relative mt-1 overflow-hidden rounded-xl border border-blue-100/80 bg-gradient-to-br from-blue-50 via-card to-sky-50/70 p-5 shadow-card dark:border-blue-500/15 dark:from-blue-950/40 dark:via-card dark:to-slate-900 sm:p-8"
        data-testid="etf-detail-hero"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-blue-200/40 blur-3xl dark:bg-blue-500/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10"
        />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={istAnleihe ? "secondary" : "default"}>
              {istAnleihe ? "Anleihen-ETF" : "Aktien-ETF"}
            </Badge>
            {etf.nachhaltig && (
              <Badge variant="success">
                <Leaf aria-hidden="true" />
                Nachhaltig
              </Badge>
            )}
            <Badge variant="outline">Beispieldaten</Badge>
          </div>

          <h1
            id="etf-name"
            className="mt-3 max-w-3xl break-words text-balance text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl"
          >
            {etf.name}
          </h1>

          <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
            <span>{etf.anbieter}</span>
            <span aria-hidden="true">·</span>
            <span>{etf.region}</span>
            <span aria-hidden="true">·</span>
            <span>{etf.sektor}</span>
          </p>

          <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
            {etf.beschreibung}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <WatchlistButton
              etfId={etf.id}
              etfName={etf.name}
              variant="labeled"
            />
            <Button asChild variant="outline">
              <Link href={vergleichHref} data-testid="detail-compare-link">
                <ArrowLeftRight aria-hidden="true" />
                Mit anderen vergleichen
              </Link>
            </Button>
          </div>

          <p className="mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            Illustrative Beispieldaten, keine echten Marktdaten und keine
            Anlageberatung. Renditen sind historisch und keine Prognose.
          </p>
        </div>
      </section>

      {/* Kernkennzahlen */}
      <section
        aria-label="Kernkennzahlen"
        className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              data-testid="etf-kpi"
              className="flex h-full flex-col rounded-xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium leading-snug text-muted-foreground">
                  {kpi.label}
                </p>
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-xl font-bold tracking-tight tabular-nums text-foreground sm:text-2xl">
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                {kpi.hint}
              </p>
            </div>
          );
        })}
      </section>

      {/* Auf einen Blick */}
      <section
        aria-labelledby="auf-einen-blick"
        className="mt-8 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
            aria-hidden="true"
          >
            <ListChecks className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Alle Fakten
            </p>
            <h2
              id="auf-einen-blick"
              className="mt-0.5 text-2xl font-bold tracking-tight sm:text-[28px]"
            >
              Auf einen Blick
            </h2>
          </div>
        </div>

        <Card className="mt-4 p-4 shadow-sm sm:p-6" data-testid="etf-facts">
          <dl className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {felder.map((feld) => (
              <div
                key={feld.label}
                className="min-w-0 rounded-lg border border-border/60 bg-background/60 p-3.5"
              >
                <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  {feld.label}
                </dt>
                <dd className="mt-1 break-words text-sm font-semibold leading-snug text-foreground">
                  {feld.value}
                </dd>
                {feld.hint && (
                  <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {feld.hint}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </Card>
      </section>

      {/* Kennzahlen einfach erklärt */}
      <section
        aria-labelledby="kennzahlen-erklaert"
        className="mt-8 scroll-mt-24"
      >
        <div className="rounded-xl border border-blue-100/80 bg-blue-50/50 p-5 shadow-sm dark:border-blue-500/20 dark:bg-blue-500/[0.06] sm:p-6">
          <div className="flex items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300"
              aria-hidden="true"
            >
              <BookOpen className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="kennzahlen-erklaert"
                className="text-lg font-semibold tracking-tight text-foreground sm:text-xl"
              >
                Kennzahlen einfach erklärt
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Damit du die Zahlen einordnen kannst – ohne Finanzjargon.
              </p>
            </div>
          </div>

          <dl className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {DETAIL_KENNZAHLEN_HILFE.map((eintrag) => (
              <div key={eintrag.begriff} className="min-w-0">
                <dt className="text-[13px] font-semibold text-foreground">
                  {eintrag.begriff}
                </dt>
                <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {eintrag.erklaerung}
                </dd>
              </div>
            ))}
          </dl>
          <p
            className="mt-5 border-t border-border/60 pt-3 text-xs leading-relaxed text-muted-foreground"
            data-testid="detail-abbreviations"
          >
            <span className="font-semibold text-foreground">
              Abkürzungen im Fondsnamen:
            </span>{" "}
            UCITS ist ein EU-weiter Standard für Investmentfonds. (Acc) steht
            für eine thesaurierende Anteilsklasse, (DE) für einen in Deutschland
            aufgelegten Fonds. SRI bedeutet Socially Responsible Investment –
            der Fonds wählt Unternehmen nach sozialen und ökologischen Kriterien
            aus. ISIN und WKN sind Kennnummern, mit denen du ein Wertpapier
            eindeutig identifizierst.
          </p>
        </div>
      </section>

      {/* Chancen & Risiken */}
      <section
        aria-labelledby="chancen-risiken"
        className="mt-8 scroll-mt-24"
      >
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
            aria-hidden="true"
          >
            <Scale className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
              Abwägen statt blind vertrauen
            </p>
            <h2
              id="chancen-risiken"
              className="mt-0.5 text-2xl font-bold tracking-tight sm:text-[28px]"
            >
              Chancen &amp; Risiken
            </h2>
          </div>
        </div>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Was für diesen ETF sprechen kann – und welche Risiken du im Blick
          behalten solltest. Die Punkte beziehen sich auf Anlageklasse, Region
          und Sektor und sind allgemeine Bildungshinweise.
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-5 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-500/[0.06] sm:p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-emerald-900 dark:text-emerald-200">
              <TrendingUp className="h-[18px] w-[18px]" aria-hidden="true" />
              Chancen
            </h3>
            <ul className="mt-3 space-y-2.5">
              {chancen.map((punkt) => (
                <li
                  key={punkt}
                  className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{punkt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-5 shadow-sm dark:border-amber-400/20 dark:bg-amber-400/[0.06] sm:p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-amber-900 dark:text-amber-200">
              <ShieldAlert
                className="h-[18px] w-[18px]"
                aria-hidden="true"
              />
              Risiken
            </h3>
            <ul className="mt-3 space-y-2.5">
              {risiken.map((punkt) => (
                <li
                  key={punkt}
                  className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200"
                >
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  <span>{punkt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          role="note"
          aria-label="Hinweis zu Beispieldaten"
          className="mt-4 flex items-start gap-2.5 rounded-lg bg-muted/50 px-3.5 py-3 text-[11px] leading-relaxed text-muted-foreground"
          data-testid="detail-data-note"
        >
          <Info
            className="mt-0.5 h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />
          <p>
            <span className="font-semibold text-foreground">Wichtig:</span>{" "}
            {COMPARE_DATA_NOTE} Die genannten Punkte sind allgemeine
            Bildungsinhalte und keine persönliche Anlageberatung.
          </p>
        </div>
      </section>

      {/* Ähnliche ETFs */}
      <section
        aria-labelledby="aehnliche-etfs"
        className="mt-8 scroll-mt-24"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400">
          Passt vielleicht auch
        </p>
        <h2
          id="aehnliche-etfs"
          className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]"
        >
          Ähnliche ETFs
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Ausgewählt nach gleicher Anlageklasse, Region oder Sektor – ohne
          Zufall und ohne Empfehlung. Alle Werte sind Beispieldaten.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
          {aehnliche.map((aehnlich) => (
            <EtfCard key={aehnlich.id} etf={aehnlich} />
          ))}
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button asChild variant="outline">
          <Link href="/vergleichen" data-testid="detail-back-link">
            <ArrowLeft aria-hidden="true" />
            Zurück zum Vergleich
          </Link>
        </Button>
        <Link
          href="/lernen"
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200 ${FOCUS_RING}`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Mehr über ETFs lernen
        </Link>
      </div>
    </div>
  );
}
