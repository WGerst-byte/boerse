![Finanzpfad – Finanzwissen, das Schritt für Schritt trägt.](docs/github-social-preview.png)

# Finanzpfad

[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-2563EB.svg)](LICENSE)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A520.19%20%C2%B7%2022%20LTS-339933?logo=nodedotjs&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14.2-000000?logo=nextdotjs&logoColor=white)
[![CI](https://github.com/WGerst-byte/boerse/actions/workflows/ci.yml/badge.svg)](https://github.com/WGerst-byte/boerse/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/WGerst-byte/boerse?display_name=tag&sort=semver)](https://github.com/WGerst-byte/boerse/releases/tag/v1.0.0)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-finanzpfad--jet.vercel.app-10B981?logo=vercel&logoColor=white)](https://finanzpfad-jet.vercel.app)

**Finanzwissen, das Schritt für Schritt trägt.**

Finanzpfad ist eine deutschsprachige Web-App zur Finanzbildung für Anfänger:innen. Sie verbindet ein persönliches Anlegerprofil mit verständlichen Lerninhalten, einem nachvollziehbaren ETF-Vergleich, einem Finanzlexikon, einem Quiz und einer lokalen Watchlist. Es gibt kein Backend, keine Anmeldung, keine Analytics und keine echten Marktdaten.

**Repository:** [github.com/WGerst-byte/boerse](https://github.com/WGerst-byte/boerse) (öffentlich)

**Live-Demo:** [finanzpfad-jet.vercel.app](https://finanzpfad-jet.vercel.app) – gehostet im kostenlosen Vercel-Hobby-Tarif (persönliches, nicht-kommerzielles Projekt).

> **Wichtig:** Inhalte dienen ausschließlich Bildungszwecken. Dies ist keine Finanzberatung und keine Empfehlung zum Kauf oder Verkauf von Wertpapieren. Investitionen sind mit Risiken verbunden – bis hin zum Totalverlust. Entscheidungen triffst du eigenverantwortlich.

## Inhalt

1. [Features](#features)
2. [Tech-Stack](#tech-stack)
3. [Schnellstart](#schnellstart)
4. [Projektstruktur](#projektstruktur)
5. [Daten & inhaltliche Annahmen](#daten--inhaltliche-annahmen)
6. [Akzeptanzkriterien](#akzeptanzkriterien)
7. [Tests & Qualitätssicherung](#tests--qualitätssicherung)
8. [Bewusst nicht gebaut (Phase 2)](#bewusst-nicht-gebaut-phase-2)
9. [Bekannte Limitierungen & nächste Schritte](#bekannte-limitierungen--nächste-schritte)
10. [GitHub, Beitragen & Lizenz](#github-beitragen--lizenz)
11. [Entwicklungsverlauf](#entwicklungsverlauf)

## Features

Die MVP-Iteration umfasst genau neun Bereiche:

| # | Bereich | Route(n) | Kernfunktionen |
|---|---|---|---|
| 1 | **Onboarding** | `/onboarding` | Sechs Schritte (Vorwissen, Ziel, Horizont, Risiko, Prioritäten, Sparrate 0–2.000 €), eine Frage pro Screen, Fortschritt, Profil lokal gespeichert |
| 2 | **Dashboard** | `/` | Personalisierter Hero, Top-5-ETFs mit je einem Satz Begründung, Profilzusammenfassung, Lernfortschritt, Quiz- und Watchlist-Statistik, „So entstehen deine Empfehlungen“, nächste Lektion, Suche |
| 3 | **Lernbereich** | `/lernen`, `/lernen/[modul]` | 5 Module mit 15 Lektionen (200–400 Wörter), Merksatz, Mini-Quiz mit Erklärung, wichtige Begriffe, Lektionsfortschritt persistent |
| 4 | **ETF-Vergleich** | `/vergleichen`, `/vergleichen/[id]` | 15 ETFs, Suche, Filter, Sortierung, Karten mobil / Tabelle Desktop, Auswahl von 2–4 Produkten, Vergleichstabelle bzw. -karten, Detailseite mit Kennzahlen-Erklärungen und ähnlichen ETFs |
| 5 | **Finanzlexikon** | `/lexikon`, `/lexikon/[begriff]` | 30 Begriffe mit Kurz- und Lang-Erklärung, Beispiel, Stolperfalle, verwandten Begriffen, Kategorie-Filter und lokaler Suche |
| 6 | **Suche** | `/suchen` | Fuse.js über ETFs, Lektionen, Lexikon und Quizfragen; Tippfehlertoleranz („ETV“ → ETF), Synonyme („Börsenfonds“ → ETF), Typfilter, Vorschläge |
| 7 | **Quiz** | `/quiz` | 20 Fragen in 5 Kategorien, eine Frage pro Screen, sofortiges Feedback mit Erklärung, Auswertung je Kategorie, Review falscher Antworten, persistenter Bestwert |
| 8 | **Watchlist** | `/watchlist` | ETFs über den Merken-Button vormerken, lokal persistent, leere und gefüllte Zustände, Vergleich von bis zu vier gemerkten ETFs |
| 9 | **Profil & Einstellungen** | `/profil` | Profilübersicht, Profil bearbeiten/zurücksetzen, Theme (Automatisch/Hell/Dunkel), Lernfortschritt/Quiz und Watchlist getrennt zurücksetzen |

Zusätzlich: responsives App-Shell mit Sidebar (≥ 768 px) und Bottom-Navigation (< 768 px), mobiles Vollmenü, Theme-Umschalter, 404- und Fehlerseite. Der Disclaimer ist im Footer jeder Seite und zusätzlich im Onboarding sichtbar.

## Tech-Stack

- **Next.js 14** (App Router, `14.2.35`) mit **TypeScript strict**
- **Tailwind CSS 3.4** + shadcn/ui-Komponenten (Radix UI Primitive, `class-variance-authority`, `tailwind-merge`)
- **Zustand 5** mit `persist`-Middleware und `localStorage`
- **Fuse.js 7** für die Fuzzy-Suche inklusive Synonym-Erweiterung
- **next-themes** für Hell/Dunkel/Automatisch
- **lucide-react** für Icons
- **next/font/google** für Inter
- Kein Backend, keine echten APIs, keine Datenbank
- Tests: Node Test Runner via `tsx`, Playwright für E2E

## Schnellstart

Voraussetzungen: **Node.js ≥ 20.19** (empfohlen und in der CI getestet: **22 LTS**, gepinnt auf `22.24.0` in `.nvmrc`) und **npm ≥ 10**.

```bash
nvm use            # optional; .nvmrc pinnt Node 22.24.0
npm ci
npm run dev
```

Die App läuft dann unter [http://localhost:3000](http://localhost:3000).

```bash
npm run build       # Production-Build (inkl. Lint & Typprüfung)
npm run start       # Production-Server
npm run lint        # ESLint (next lint)
npm run typecheck   # tsc --noEmit
npm test            # Unit-/Daten-/Such-/Logiktests
npm run verify      # lint + typecheck + tests
```

### E2E-Tests

```bash
npm run build
npx playwright install chromium   # einmalig; Playwright 1.66.1
npm run test:e2e
```

Auf Windows kann alternativ das installierte Microsoft Edge verwendet werden:

```powershell
$env:PLAYWRIGHT_CHANNEL="msedge"; npm run test:e2e
```

Der Playwright-Webserver startet automatisch `npm run start` auf Port `3200`. Der HTML-Report landet unter `playwright-report/` (nicht versioniert).

## Projektstruktur

Der gesamte Quellcode liegt unter `src/` (Next.js-Konvention; die Vorgabe „Mock-Daten in `src/data/`“ ist damit erfüllt):

```text
src/
  app/
    layout.tsx                 # Inter, ThemeProvider, App-Shell, Footer-Disclaimer
    page.tsx                   # Dashboard
    onboarding/page.tsx
    lernen/page.tsx
    lernen/[modul]/page.tsx
    vergleichen/page.tsx
    vergleichen/[id]/page.tsx
    lexikon/page.tsx
    lexikon/[begriff]/page.tsx
    quiz/page.tsx
    watchlist/page.tsx
    suchen/page.tsx
    profil/page.tsx
    not-found.tsx, error.tsx, icon.svg, globals.css
  components/
    ui/                        # shadcn/ui: Button, Card, Badge, Input, Label, Progress, Slider, Checkbox, Dialog, Skeleton
    nav/                       # Sidebar, BottomNav, MobileHeader, MobileMenu, nav-items
    cards/                     # EtfCard, LessonCard, RecommendationCard
    dashboard/, onboarding/, learn/, compare/, lexikon/, quiz/, profile/, search/
    Disclaimer.tsx, SearchBar.tsx, QuizQuestion.tsx, WatchlistButton.tsx,
    ConfirmDialog.tsx, StoreHydrator.tsx, Brand.tsx, ThemeToggle.tsx,
    SiteFooter.tsx, providers.tsx
  lib/
    types.ts                   # alle TypeScript-Typen
    content.ts                 # typisierter Zugriff auf die JSON-Inhalte
    store.ts                   # Zustand-Stores: profile, watchlist, progress
    recommendations.ts         # Profil → Top-5-Empfehlungen + Begründungen
    profile-options.ts         # Labels und Hilfetexte für Onboarding/Profil
    search.ts                  # Fuse.js-Index, Normalisierung, Synonyme
    etfs.ts                    # Filter-, Sortier- und Detail-Helfer
    utils.ts                   # cn + deutsche Formatierungen
    constants.ts               # Disclaimer, Site-Texte, Beispieldaten-Hinweis
  data/
    etfs.json                  # 15 ETFs
    glossary.json              # 30 Lexikon-Begriffe
    lessons.json               # 5 Module, 15 Lektionen
    quiz.json                  # 20 Quizfragen
    stocks.json                # 5 Aktien (nur Phase-2-Vorbereitung, nicht sichtbar)
tests/                         # Node-Tests: Daten, Empfehlungen, Suche, Lernlogik, …
e2e/                           # Playwright-Akzeptanztests
```

## Daten & inhaltliche Annahmen

- **Alle Inhalte sind illustrative Beispieldaten** (Stand: Dezember 2026), keine echten Marktdaten oder Kurse. Das wird an mehreren Stellen in der UI und im Footer transparent gemacht.
- **ETF-Daten:** 15 Produkte (10 Aktien-ETFs, 5 Anleihen-ETFs), alle physisch replizierend; genau zwei nachhaltige Produkte (MSCI World SRI, € Green Bond); alle fünf Anleihen-ETFs haben Risikostufe ≤ 2. Das ermöglicht ein konsistentes Top-5 auch für das niedrige Risikoprofil.
- **Marken & Produktnamen:** Die genannten ETF-Bezeichnungen, ISINs und Anbieter sind Beispiele; Marken und Produktnamen gehören den jeweiligen Anbietern. Die Nennung ist rein illustrativ und stellt keine Empfehlung oder Partnerschaft dar.
- **Renditen:** `rendite_5j_pa` ist die historische Wertentwicklung pro Jahr über fünf Jahre. Sie wird immer als historischer Wert und nie als Prognose bezeichnet.
- **Tracking-Differenz:** positive Abweichung zum Index in Prozentpunkten pro Jahr; je kleiner, desto näher am Index.
- **Mini-Quizze:** je Lektion eine Frage mit vier Optionen und Erklärung. Die korrekten Antworten sind über die Daten definiert; die Oberfläche verrät sie nicht vor der Auswahl.
- **Sparrate:** freiwillige Angabe (0–2.000 €). Sie wird im Profil gespeichert und angezeigt, beeinflusst die Empfehlungslogik aber nicht. Standardwert im Onboarding ist 150 €, damit der Slider nicht bei 0 startet; 0 € ist jederzeit möglich.
- **„5 Fragen“ vs. 6 Schritte:** Die Aufgabenbeschreibung nennt fünf Fragen, listet aber sechs Schritte inklusive Sparrate. Alle sechs werden umgesetzt; die Sparrate ist die sechste Angabe. Im Code ist dies als `ANNAHME` dokumentiert.
- **„Einzelaktien verstehen“:** Als Ziel wählbar; die Empfehlungslogik bevorzugt dann breit gestreute Aktien-ETFs als Fundament. Eine Aktienanalyse ist bewusst nicht Teil dieser Iteration.
- **Deutsche Sprache:** Einfache, direkte Ansprache; Kennzahlen werden im Klartext erklärt, Fachbegriffe im Lexikon verlinkt und in Lektionen bzw. auf Detailseiten erläutert.

### Empfehlungslogik (Kurzfassung)

`src/lib/recommendations.ts` ist deterministisch und regelbasiert:

1. **Risiko niedrig:** ausschließlich Anleihen-ETFs mit Risikostufe ≤ 2 (genau fünf Produkte).
2. **Risiko mittel/hoch:** alle ETFs, gewichtet nach Passung zum Risikoniveau; bei kurzem Horizont werden ruhigere Bausteine stärker gewichtet.
3. **Nachhaltigkeit** (Priorität oder Ziel): nachhaltige ETFs erhalten einen starken Bonus.
4. **Geringe Kosten** (Priorität): die TER wird stark gewichtet; ETFs unter 0,25 % werden bevorzugt.
5. **Horizont 10+ Jahre:** die historische Rendite wird höher gewichtet, bleibt aber klar als historischer Wert gekennzeichnet.
6. **Weitere Faktoren:** Ausschüttungen/Dividenden, weltweite Streuung, Schwellenländer, Ziel und Vorwissen fließen in Gewichtung und Begründung ein.

Jede Empfehlung enthält genau einen Satz Begründung. Das Dashboard erklärt die wirksamen Regeln unter „So entstehen deine Empfehlungen“. Die Ausgabe ist ein Ranking der Übereinstimmung mit den Angaben – keine Kaufempfehlung.

### Lokale Speicherung

Drei persistierte Zustand-Stores (localStorage, versioniert):

| Store | Key | Inhalt |
|---|---|---|
| Profil | `finanzpfad-profil-v1` | Profil inkl. Zeitstempel |
| Watchlist | `finanzpfad-watchlist-v1` | ETF-IDs |
| Fortschritt | `finanzpfad-fortschritt-v1` | abgeschlossene Lektions-IDs, Quiz-Bestwert, letztes Ergebnis, Versuche |

Das Theme wird von `next-themes` unter dem Key `theme` gespeichert. Die Stores werden wegen SSR erst nach dem Mounten hydriert (`skipHydration` + `StoreHydrator`), damit es keine Hydration-Fehler oder falschen Anfangszustände gibt. Es werden keine Daten an einen Server übertragen.

## Akzeptanzkriterien

Alle Punkte wurden am finalen Stand (Commit „Schritt 12“) selbst geprüft. Details und Rohbefehle stehen in [`docs/QA_REPORT.md`](docs/QA_REPORT.md).

- [x] **`npm run build` läuft fehlerfrei durch** – 63/63 Seiten generiert, keine Fehler oder Warnungen; Kompilierung, Lint und Typprüfung im Build grün.
- [x] **`npm run lint` ohne Errors** – „No ESLint warnings or errors“.
- [x] **Keine TypeScript-Fehler (`tsc --noEmit`)** – `npm run typecheck` ohne Ausgabe/Fehler.
- [x] **Jede Seite auf 375 px Breite nutzbar, Touch-Ziele ≥ 44 px** – Playwright-Audit über alle 12 Kernrouten im hellen Modus sowie 10 zusätzliche, befüllte Zustände (Profil, 3 gemerkte ETFs, 3/15 Lernen, 4er-Vergleich, Suche, Quiz, Profil, Onboarding) im dunklen Modus: kein horizontales Überlaufen, kein sichtbares interaktives Ziel unter 44 × 44 px. Versteckte `sr-only`-Inputs/der Skip-Link sind ausgenommen; die zugehörigen Labels/Buttons sind ≥ 44 px. Zusätzlich manuelle Sichtprüfung bei 375 px.
- [x] **Dark Mode auf allen Seiten funktioniert** – E2E wechselt per Theme-Toggle auf dunkel, prüft `html.dark` und dunklen Body-Hintergrund auf allen 12 Kernrouten, prüft Persistenz nach Reload und den Wechsel zurück auf hell. Zusätzlich Screenshots von Dashboard, Vergleich, Suche, Lexikon, Lektion, Profil und Mobile-Ansicht im dunklen Modus.
- [x] **Onboarding-Antworten ändern Dashboard-Empfehlungen sichtbar** – E2E: Niedriges Risiko → ausschließlich 5 Anleihen-ETFs (kein Aktien-ETF); danach Profil auf nachhaltig/hoch ändern → „iShares MSCI World SRI“ wird Platz 1, Headline und Profilkarte ändern sich, die Top-5-IDs unterscheiden sich. Zusätzlich Logiktests für Nachhaltigkeit, Kosten, Horizont, Ausschüttungen, Streuung und Schwellenländer.
- [x] **Suche findet „ETF“ mit Tippfehler „ETV“ (Fuse.js)** – Unit-Test und E2E: „ETV“ liefert 50 Treffer, darunter alle 15 ETFs; Top-Treffer ist der iShares Core MSCI World UCITS ETF. Der ETF-Filter zeigt ausschließlich ETFs.
- [x] **Suche findet Synonyme (z. B. „Börsenfonds“ → „ETF“)** – Unit-Test und E2E: „Börsenfonds“ liefert 61 Treffer, Top-Treffer ist das Lexikon „ETF“; Banner „Synonym erkannt: ‚Börsenfonds‘ wird als ‚ETF‘ gesucht.“ Deep-Link `/suchen?q=Börsenfonds` funktioniert. 19 Synonymgruppen, u. a. Risikostreuung → Diversifikation, Geldentwertung → Inflation.
- [x] **Watchlist persistiert nach Page-Reload** – E2E: zwei ETFs über Detailseiten merken, zur Watchlist wechseln, Reload → weiterhin 2 Einträge; Entfernen und „Alle entfernen“ mit Dialog werden ebenfalls geprüft.
- [x] **Lernfortschritt persistiert nach Page-Reload** – E2E: Lektion als gelernt markieren, Reload → weiterhin erledigt; `/lernen` zeigt „1 von 15 Lektionen“. Zusätzlich Unit-Tests für Fortschrittslogik und ein persistenter Quiz-Bestwert.
- [x] **Disclaimer auf jeder Seite sichtbar** – Root-Layout-Footer mit exaktem Text; E2E prüft den Footer-Disclaimer auf allen 12 Kernrouten. Im Onboarding erscheint er zusätzlich im Hauptbereich (Desktop in der Seitenleiste, mobil unter dem Formular) – insgesamt drei DOM-Vorkommen, davon jeweils eines sichtbar im Main und eines im Footer.
- [x] **Keine Fachbegriffe ohne Erklärung im sichtbaren Text** – Kennzahlen werden auf Dashboard, Vergleich und Detailseite in Klartext-Legenden erklärt; Abkürzungen (TER, ISIN, WKN, UCITS, SRI, Acc, DE, p. a.) sind in Vergleichslegende und Detailseite aufgeschlüsselt. Lektionen zeigen „Wichtige Begriffe“ mit sichtbarer Kurzdefinition und Lexikon-Link. Onboarding erklärt Ziel, Horizont, Risiko, Prioritäten und Sparrate in Hilfetexten. Manuelle Sichtprüfung aller Seiten; kein unerklärter Fachjargon in den Kernflows gefunden.
- [x] **Alle 30 Lexikon-Begriffe haben Kurz-, Lang-Erklärung + Beispiel** – Datenvalidierung: 30 Einträge, `kurz` genau 1 Satz, `lang` 3–5 Sätze, `beispiel` und `stolperfalle` nicht leer, 2–4 gültige verwandte Slugs; alle 30 Detailseiten werden im Build statisch erzeugt und im Lexikon angezeigt.
- [x] **Vergleich zeigt 2–4 Produkte nebeneinander** – E2E: 4 per Tabelle auf Desktop (5 Kopfzellen inkl. Kennzahlenspalte, 64 Kennzahlenzellen), 2 und 4 als horizontal wischbare Karten auf 375 px; fünfte Auswahl ist deaktiviert; 2–4-Auswahl wird erzwungen; `?ids=`-Deep-Link und Reload funktionieren. Mobile: zwei Karten vollständig nebeneinander sichtbar, bei 3–4 horizontaler Scroll-Snap.
- [x] **Quiz zeigt Erklärung nach Antwort** – E2E beantwortet alle 20 Fragen, prüft sofortiges Feedback mit Erklärung nach der ersten falschen Antwort, gesperrte Optionen, „Nächste Frage“/„Ergebnis ansehen“, 5 Kategorieauswertungen, 14 Review-Einträge bei 6/20, Bestwert-Persistenz nach Reload. Zusätzlich 7 Quiz-Logiktests.

## Tests & Qualitätssicherung

Letzter vollständiger Lauf auf dem finalen Build:

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| Production-Build inkl. Lint & Typprüfung | `npm run build` | ✅ 63/63 Seiten, 0 Fehler |
| ESLint | `npm run lint` | ✅ „No ESLint warnings or errors“ |
| TypeScript strict | `npm run typecheck` | ✅ keine Fehler |
| Unit-, Daten-, Empfehlungs-, Such-, Lern-, Vergleichs- & Quizlogik | `npm test` | ✅ **67/67** Tests |
| Browser-Akzeptanz (Playwright 1.66.1 / Chromium 161, Production-Server) | `npm run test:e2e` | ✅ **15/15** Tests, 0 Retries |
| Mobiles Audit (375 × 812) | Playwright-Zusatzskript | ✅ 12 Kernrouten hell + 10 befüllte Zustände dunkel: 0 Overflow, 0 Touch-Ziele < 44 px |
| Visuelle Prüfung | Screenshots | ✅ Desktop 1440 px & Mobile 375 px, hell & dunkel; alle Kernseiten gesichtet |

Die E2E-Suite deckt ab: Onboarding & Empfehlungswechsel, Onboarding-Pflichtauswahl, Dark Mode inkl. Reload, Profil-Reset, Disclaimer auf allen Kernrouten, Mobile-Overflow & Touch-Ziele, drei Suchfälle, Vergleich (4er-Tabelle, 2er/4er-Mobile, Deep-Link, fünfte Auswahl gesperrt), ETF-Detail, Lernfortschritt, vollständiges Quiz, Watchlist-Persistenz/Entfernen/Leeren.

**Datenvalidierung** (in `npm test` enthalten): 15 ETFs mit allen Pflichtfeldern und Wertebereichen, geforderte Beispiele, genau 5 Anleihen-ETFs mit Risiko ≤ 2, genau 2 nachhaltige ETFs; 30 Lexikon-Einträge mit gültigen Verweisen; 5 Module mit 15 Lektionen, 241–318 Wörter je Lektion (alle im Korridor 200–400); 20 Quizfragen mit 4 Optionen und gültigem Antwortindex, 4 pro Kategorie; 5 Aktien nur als Phase-2-Daten.

Die manuelle Prüfung umfasste außerdem: Tastaturfokus sichtbar, `aria-current` in der Navigation, `aria-pressed` an Filtern/Merkbuttons, Dialog-Fokus (Radix), Kontraste über semantische Tokens, keine kaputten Links in den Kernflows, keine Konsolen-/Seitenfehler in den E2E-Läufen.

### Screenshots

Ausgewählte Eindrücke aus dem finalen Build (weitere unter [`docs/screenshots/`](docs/screenshots/)):

**Dashboard – hell**
![Dashboard im hellen Modus mit Profil, Fortschritt und Top-5-Empfehlungen](docs/screenshots/dashboard-desktop-light.webp)

**Dashboard – dunkel**
![Dashboard im dunklen Modus](docs/screenshots/dashboard-desktop-dark.webp)

**ETF-Vergleich – Desktop (4 Produkte)**
![Vergleichstabelle mit vier ETFs und erklärten Kennzahlen](docs/screenshots/vergleich-board-desktop-light.webp)

**ETF-Vergleich – Mobile (4 Produkte, wischbare Karten)**
<img src="docs/screenshots/vergleich-board-mobile-light.webp" width="320" alt="Mobiler ETF-Vergleich mit vier Karten" />

**Quiz – Feedback und Erklärung nach Antwort**
![Quizfrage mit rot markierter falscher Antwort, grüner richtiger Antwort und Erklärung](docs/screenshots/quiz-feedback-desktop-light.webp)

**Onboarding – Mobile**
<img src="docs/screenshots/onboarding-mobile-light.webp" width="320" alt="Onboarding auf 375 px: erste Frage mit Antwortoptionen" />

Weitere Screenshots: [Suche](docs/screenshots/suche-desktop-light.webp) · [Watchlist](docs/screenshots/watchlist-desktop-light.webp) · [ETF-Detail](docs/screenshots/etf-detail-desktop-light.webp) · [Dashboard mobil](docs/screenshots/dashboard-mobile-light.webp)

## Bewusst nicht gebaut (Phase 2)

Die folgenden Themen sind bewusst **nicht** implementiert und im Code als `TODO (Phase 2)` bzw. in `src/data/stocks.json` dokumentiert:

- Aktien-Analyse, Aktien-Vergleich und Aktien-Watchlist (5 Aktien sind nur als minimale Datenbasis vorbereitet)
- Fonds-Vergleich (klassische Investmentfonds; nur im Lernbereich und Lexikon erklärt)
- Login, Benutzerkonten, geräteübergreifender Sync
- Analytics, Tracking, Werbung
- PWA/Offline-Modus/Service Worker
- Echte Marktdaten, Live-Kurse, Kurs-Charts, Broker-Anbindung
- Order-Funktion, Depotanbindung oder echte Geldanlage
- Steuerberatung, individuelle Finanzplanung, Anlageberatung
- Erweiterte Quizmodi (Zeitlimit, Zufallsauswahl, Zertifikate)
- Barrierefreiheits-Audit durch externe Prüfstelle; maschinelle Prüfungen und manuelle Reviews sind erfolgt (siehe Tests)

## Bekannte Limitierungen & nächste Schritte

- **Beispieldaten:** Kennzahlen sind erfunden bzw. illustrativ und nicht für Anlageentscheidungen geeignet. Für eine spätere Version bräuchte es eine verlässliche, lizenzierte Datenquelle mit klarem Aktualisierungsdatum.
- **Empfehlungslogik:** bewusst einfach und nachvollziehbar, aber kein Finanzplanungsmodell. Sie berücksichtigt z. B. keine Steuern, individuelle Liquiditätsbedarfe, bestehende Vermögenswerte oder Schulden.
- **Lokale Daten:** an einen Browser gebunden; privates Fenster oder gelöschter Speicher entfernt sie. Kein Export/Import (Phase 2).
- **Sprache:** nur Deutsch; keine Internationalisierung.
- **Barrierefreiheit:** Semantic HTML, Fokusringe, 44-px-Ziele, Kontraste über Tokens und `aria`-Attribute wurden umgesetzt und automatisiert geprüft. Ein vollständiger Screenreader-Test und externes WCAG-Audit stehen noch aus.
- **E2E-Tests:** decken die Akzeptanzkriterien im Chromium/Edge-Browser ab; weitere Browser (Firefox, Safari/WebKit) sind nicht eingerichtet.
- **Abhängigkeiten / Sicherheit:** Next.js 14.2.35 ist die letzte 14.x-Version; `npm audit` meldet weiterhin Advisories für Next.js 14 und das Dev-Tooling. Playwright wurde auf 1.66.1 aktualisiert. Vor einem öffentlichen Produktivbetrieb mit fremden Nutzer:innen wird ein Upgrade auf eine unterstützte Next.js-Major-Version empfohlen; Details und Kompensationen stehen in [SECURITY.md](SECURITY.md).
- **„Einzelaktien“:** Das Ziel ist wählbar, aber Aktienanalyse ist bewusst Phase 2. Die App erklärt diesen Umstand im Onboarding und in der Empfehlungslogik.
- **Weiterentwicklung:** fachliche Prüfung der Inhalte durch Finanzpädagog:innen, Usability-Tests mit Anfänger:innen, Ausbau der Lernpfade und ein Aktienmodul.

## GitHub, Beitragen & Lizenz

Das Repository ist für eine Veröffentlichung auf GitHub vorbereitet:

- **CI:** [`.github/workflows/ci.yml`](.github/workflows/ci.yml) führt auf Ubuntu mit Node 22 LTS Lint, Typprüfung, 67 Unit-Tests, Production-Build, Playwright-Installation und die 15 E2E-Tests aus; der Playwright-Report wird als Artifact hochgeladen. Der Workflow läuft bei Push/PR gegen `main` und manuell. Der erste Lauf auf `main` war erfolgreich; der Status-Badge ist oben eingebunden.
- **Automatische Updates:** [`.github/dependabot.yml`](.github/dependabot.yml) schlägt monatlich gebündelte npm-Minor-/Patch-Updates und GitHub-Actions-Updates vor; Major-Sprünge des festgelegten Stacks werden bewusst nicht automatisch als PR erzeugt.
- **Community:** [CONTRIBUTING.md](CONTRIBUTING.md) (Setup, Qualitätsregeln, Finanzethik, PR-Workflow), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [SECURITY.md](SECURITY.md) (vertrauliche Meldung, Geltungsbereich, bekannte Abhängigkeits-Advisories), Bug-/Feature-Formulare unter `.github/ISSUE_TEMPLATE/` und ein Pull-Request-Template.
- **Veröffentlichung & Deployment:** Das Repository ist öffentlich unter [WGerst-byte/boerse](https://github.com/WGerst-byte/boerse) verfügbar. Release [`v1.0.0`](https://github.com/WGerst-byte/boerse/releases/tag/v1.0.0) ist veröffentlicht; `main` ist per Branch-Protection-Regel geschützt und Private Vulnerability Reporting ist aktiviert. Die App läuft live unter [finanzpfad-jet.vercel.app](https://finanzpfad-jet.vercel.app) (Vercel Hobby). Der Leitfaden [docs/GITHUB_VEROEFFENTLICHUNG.md](docs/GITHUB_VEROEFFENTLICHUNG.md) dokumentiert die Einrichtung und die noch optionalen Schritte (Umgang mit Dependabot-PRs, optionale Umbenennung, Kostenhinweise).
- **Lizenz:** Der Code und die selbst erstellten Inhalte stehen unter der [MIT-Lizenz](LICENSE). Marken und Produktnamen Dritter sind davon ausgenommen (siehe oben).
- **Sicherheitsstatus:** Bitte vor einem öffentlichen Produktivbetrieb die Hinweise in [SECURITY.md](SECURITY.md) beachten. Das Projekt ist als Bildungsangebot, Portfolio-Demo und lokal betriebene App geeignet; es ist keine Anlageberatung.

## Entwicklungsverlauf

Die Entwicklung erfolgte in kleinen, thematisch getrennten Commits. Der vollständige Verlauf inklusive Build-Prüfungen steht in [`docs/BUILD_LOG.md`](docs/BUILD_LOG.md). Die Feature-Teams arbeiteten in isolierten Git-Worktrees; die Integration erfolgte schrittweise per Cherry-Pick mit anschließendem Build. Die zwölf Lieferstufen sind vollständig umgesetzt; Profil/Einstellungen (Bereich 9) kamen als eigener Commit `5f7dcd5` hinzu, QA-Infrastruktur und Fehlerseiten als `f390f11`. Der finale QA-Commit `e7aff02` dokumentiert Tests, fachliche Klarstellungen und Screenshots. Der anschließende Repository-Vorbereitungscommit ergänzt CI, Community-Dateien, Lizenz, Social Preview und aktualisiert Playwright; Details stehen im [Build-Protokoll](docs/BUILD_LOG.md). Nach der Veröffentlichung wurde der versehentliche Initial-Commit des Online-Repositories per Merge zusammengeführt und der Stand auf `main` gepusht; der erste CI-Lauf war grün.
