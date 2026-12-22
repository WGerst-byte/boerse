# QA-Abschlussbericht – Finanzpfad MVP

**Prüfstand:** finaler Stand nach Schritt 12, Dezember 2026
**Umgebung:** Windows; Erstlauf mit Node.js 20.18.3/npm 10.8.2, finale CI-Paritätsprüfung mit **Node.js 22.24.0/npm 10.9.9**; Next.js 14.2.35, React 18.3.1, TypeScript 5.9.3, **Playwright 1.66.1 mit Chromium 161.0.8219.4** (headless)
**Daten:** 15 illustrative ETFs, 30 Lexikon-Begriffe, 5 Module mit 15 Lektionen, 20 Quizfragen, 5 Aktien (nur Phase 2). Keine echten Marktdaten.

## 1. Automatisierte Prüfungen

| Prüfung | Befehl | Ergebnis |
|---|---|---|
| Production-Build (inkl. Next-Lint und Typprüfung) | `npm run build` | ✅ 63/63 Seiten, 0 Fehler/Warnungen |
| ESLint | `npm run lint` | ✅ „No ESLint warnings or errors“ |
| TypeScript strict | `npm run typecheck` | ✅ 0 Fehler |
| Unit-/Daten-/Logiktests | `npm test` | ✅ 67/67 |
| Playwright-Akzeptanzsuite | `npm run test:e2e` | ✅ 15/15, 0 Retries, Laufzeit ca. 1,3 min |
| Mobiles Audit hell (12 Kernrouten, 375 × 812) | Playwright-Zusatzskript | ✅ 0 horizontales Überlaufen, 0 sichtbare Touch-Ziele < 44 px |
| Mobiles Audit dunkel (10 befüllte Zustände, 375 × 812) | Playwright-Zusatzskript | ✅ 0 Overflow, 0 Touch-Ziele < 44 px; `html.dark` aktiv |
| Browser-Konsole/Seitenfehler | Playwright-Zusatzskript | ✅ 0 `pageerror`/Console-Errors auf den Kernrouten (Stand finaler Build) |

**CI-Paritätslauf (Node 22.24.0, Playwright 1.66.1):** Lint, Typecheck, 67/67 Unit-Tests, Build (63/63 Seiten) und 15/15 E2E-Tests erneut grün. Der CI-Workflow selbst ist mit actionlint 1.7.12 validiert; der erste GitHub-Actions-Lauf erfolgt nach dem Push.

### Testumfang nach Dateien

| Datei | Tests | Inhalt |
|---|---:|---|
| `tests/data.test.ts` | 7 | ETF-Pflichtfelder/Wertebereiche/Beispiele, Lexikon-Vollständigkeit und Satzanzahlen, 5 Module/15 Lektionen inkl. Wortzahl 200–400, 20 Quizfragen, 5 Aktien, URL-Tauglichkeit |
| `tests/recommendations.test.ts` | 13 | Niedrigrisiko-Filter, Nachhaltigkeits-Boost, Kosten-Boost, Horizont-Gewichtung, Ausschüttungen, Streuung, Schwellenländer, Determinismus, Ein-Satz-Begründungen, keine Renditeversprechen |
| `tests/search.test.ts` | 15 | Tippfehler „ETV“, Synonyme, Umlaute/Normalisierung, Typtfilter, Limit, Statistik 15/15/30/20, Synonym-Hinweise, Vorschläge, Stabilität, Mehrwort-Queries |
| `tests/learn-logic.test.ts` | 6 | Modul-/Gesamtfortschritt, nächste Lektion, Deep-Link-Auflösung, unbekannte IDs |
| `tests/compare-logic.test.ts` | 19 | Filter, Sortierung, Auswahl 2–4, URL-Parsing, ähnliche ETFs (3, deterministisch), 16 Vergleichszeilen, Erklärtexte, Chancen/Risiken |
| `tests/quiz-logic.test.ts` | 7 | Auswertung, Kategorien, falsche Antworten, Bestwertlogik, Feedback, perfekter Lauf |
| **Summe** | **67** | |

### E2E-Tests (`e2e/acceptance.spec.ts`)

15 Tests, alle grün auf dem finalen Production-Build:

1. Profiländerung ändert Empfehlungen sichtbar (niedriges Risiko → nachhaltig/hoch).
2. Onboarding: eine Frage pro Screen, Pflichtauswahl, Disclaimer.
3. Dark Mode auf allen Kernseiten inkl. Reload-Persistenz und Rückwechsel.
4. Profil zurücksetzen löscht Personalisierung, behält Lernfortschritt.
5. Footer-Disclaimer auf allen 12 Kernrouten.
6. 375 px: kein horizontales Überlaufen, alle Touch-Ziele ≥ 44 px.
7. Suche: „ETV“ findet ETFs, ETF-Filter greift.
8. Suche: „Börsenfonds“ findet ETFs mit Synonym-Hinweis, Deep-Link.
9. Suche: Umlauttoleranz, Lexikon-Filter, Empty State, Reset.
10. Vergleich: 4 Produkte auswählen, fünftes gesperrt, Tabelle mit 4 ETFs + Deep-Link + Reload.
11. Vergleich mobil: 2 Karten nebeneinander, 4 per Deep-Link, horizontales Scrollen enthalten.
12. ETF-Detail: Kennzahlen, Erklärungen, Abkürzungen, 3 ähnliche ETFs, Watchlist, Vergleichslink.
13. Lernbereich: Mini-Quiz-Erklärung, Lektion abschließen, Reload-Persistenz, Übersicht 1/15.
14. Quiz: 20 Fragen, Erklärung nach Antwort, Auswertung, Review, Bestwert-Persistenz.
15. Watchlist: leer, 2 ETFs merken, Reload, Entfernen, „Alle entfernen“.

## 2. Nachweise je Akzeptanzkriterium

### Build, Lint, TypeScript

- `npm run build` kompiliert 63 Seiten; Routenliste: 15 ETF-Detailseiten, 30 Lexikon-Detailseiten, 5 Modul-Reader, Dashboard, Onboarding, Lernen, Lexikon, Quiz, Vergleich, Suche, Watchlist, Profil, Fehlerseiten.
- Build-Log (Auszug) unter `.tools/build-step-12-final.log` (lokal, nicht versioniert); Zusammenfassung in [`BUILD_LOG.md`](BUILD_LOG.md).

### 375 px & Touch-Ziele

- Hell: `/`, `/onboarding`, `/lernen`, `/lernen/boerse-basics`, `/vergleichen`, `/vergleichen/ishares-core-msci-world`, `/lexikon`, `/lexikon/etf`, `/quiz`, `/watchlist`, `/suchen`, `/profil`.
- Dunkel mit befülltem Zustand: `/` (5 Empfehlungen), 4er-Vergleich, ETF-Detail, Lektion, Lexikon-Detail, gefüllte Watchlist, Suche „ETV“, Quiz-Start, Profil, Onboarding.
- Geprüft wurden alle sichtbaren `a`, `button`, `input`, `select`, `textarea`, `summary` und ARIA-Buttons/Checkboxen/Radios; versteckte `sr-only`-Elemente und `display:none`/`aria-hidden`-Elemente ausgenommen. Die zugehörigen Labels/Buttons sind ≥ 44 px.
- Kein Dokument-Overflow (`scrollWidth <= innerWidth + 1`). Die horizontale Vergleichsleiste mobil ist bewusst innerhalb eines `overflow-x-auto`-Containers und verursacht kein Seiten-Overflow.
- Onboarding mobil: erster Screen zeigt Frage und erste Antwortoption ohne Scrollen; nach „Weiter“ scrollt die Seite zur Frage (Sticky-Header-Abstand).

### Dark Mode

- Theme-Toggle im Sidebar-Footer (Desktop) bzw. Mobile-Header; Einstellungen unter `/profil` mit System/Hell/Dunkel.
- E2E: `html` erhält `.dark`, `body`-Hintergrund `rgb(8, 13, 25)`, auf allen 12 Kernrouten; nach Reload bleibt dunkel; Wechsel zurück auf hell funktioniert.
- Screenshots: Dashboard, Vergleich, Suche, Lexikon, Lektion, Profil, Dashboard mobil (siehe [`screenshots/`](screenshots/)).

### Personalisierung

- Testprofil 1: Anfänger, Altersvorsorge, >10 Jahre, niedriges Risiko → 5 Empfehlungen, alle mit Badge „Anleihen-ETF“, keine „Aktien-ETF“-Badge; Headline „Heute an morgen denken – mit einem klaren Plan.“; Profilkarte zeigt „Niedrig“.
- Profil bearbeitet: Ziel Nachhaltig, Risiko Hoch, Priorität Nachhaltigkeit → Top-5-IDs ändern sich; Platz 1 ist `ishares-msci-world-sri` („iShares MSCI World SRI UCITS ETF (Acc)“); Begründung nennt Nachhaltigkeitskriterien; Headline „Geld anlegen, das zu deinen Werten passt.“; Profilkarte zeigt „Hoch“ und „Nachhaltigkeit“.
- Weitere Logiktests: Nachhaltigkeitsziel ohne Priorität hebt SRI ebenfalls auf Platz 1; Kostenpriorität macht die Top 5 im Schnitt günstiger, Top-Empfehlung TER 0,07 %; Ausschüttungsprofil → ausschüttende ETFs vorn; 10+-Horizont → renditestarke Titel vorn; Streuung → weltweite ETFs; Schwellenländer-Priorität → Emerging-Markets-ETFs steigen.

### Suche

- „ETV“: 50 Treffer (15 ETFs, 11 Lektionen, 19 Lexikon, 5 Quiz); Top-Treffer: iShares Core MSCI World UCITS ETF. E2E prüft ETF-Treffer und Filter.
- „Börsenfonds“: 61 Treffer; Top: Lexikon „ETF“, dann iShares Core MSCI World; Synonym-Hinweis: `original: "Börsenfonds"`, `kanonisch: "ETF"`; UI-Banner sichtbar.
- „ausschuettung“: Top Lexikon „Ausschüttung“; „boerse“ findet „Börse“. 
- Leere Query → []; Filter `etf`/`lektion`/`lexikon`/`quiz` schließen andere Typen aus; Limit funktioniert; keine Duplikate; XSS-Test mit `<img onerror>` wird nur als Text gerendert.

### Persistenz

- Watchlist: 2 ETFs über Detailseiten gemerkt → `/watchlist` zeigt 2 Karten, Profil-Zähler 2; Reload weiterhin 2. Entfernen → 1, Reload → 1. „Alle entfernen“ mit Dialog → leer, Reload → leer.
- Lernen: Lektion 1 in Modul „Börse Basics“ abschließen → URL `?lektion=boerse-basics-1`, Reload → weiterhin „Als ungelernt markieren“; `/lernen` zeigt 1/15 und Modul 1/3. 
- Quiz: kompletter 20-Fragen-Lauf (Option A) ergibt 6/20; 5 Kategorieauswertungen, 14 Review-Einträge (20 − 6). Reload `/quiz` zeigt Bestwert 6/20; „Noch kein Quiz gespielt“ verschwindet.
- Profil-Reset: löscht Profil und Personalisierung, lässt Lernfortschritt (1/15) intakt. Lernfortschritt/Quiz und Watchlist lassen sich in den Einstellungen separat zurücksetzen.

### Disclaimer

- Exakter Text zentral in `src/lib/constants.ts`; Footer im Root-Layout rendert ihn auf jeder Seite (auch 404). Onboarding rendert ihn zusätzlich im Main (responsiv einmal sichtbar). E2E prüft Footer auf allen Kernrouten.

### Fachbegriffe & Inhalt

- Dashboard: Legende „Kennzahlen kurz erklärt“ (Kosten pro Jahr = TER; Rendite 5 Jahre = historischer Durchschnitt, keine Garantie; Risiko 1–5) + aufklappbare Empfehlungslogik.
- Vergleich: sichtbare Legende mit 10 Kennzahlen-Erklärungen, plus Abkürzungsblock (ISIN, WKN, UCITS, SRI, Acc, DE); Tabellenkopf jetzt „Kosten pro Jahr“ und „Ø pro Jahr, historisch“ statt „p. a.“.
- ETF-Detail: „Kennzahlen einfach erklärt“, „Chancen & Risiken“ in Alltagssprache, Abkürzungsblock, Beispieldaten-Hinweis, Totalverlust-Risiko.
- Lektionen: „Wichtige Begriffe“ zeigt zu jedem verlinkten Begriff die sichtbare Kurzdefinition; jede Lektion enthält Merksatz, Mini-Quiz mit Erklärung und Bildungs-/Risikohinweis.
- Onboarding: Vorwissen, Ziel, Horizont, Risiko, Prioritäten und Sparrate werden erklärt; Warnhinweis zu Risiko/Totalverlust; „Einzelaktien“-Hinweis auf Phase 2.
- 30 Lexikon-Begriffe: Kurz (1 Satz), Lang (3–5 Sätze), Beispiel, Stolperfalle, 2–4 gültige verwandte Begriffe; Tests und manuelle Stichproben.
- Manuelle Sichtprüfung der Kernseiten in hell/dunkel; kein unerklärter Fachjargon in den Kernflows gefunden. Produktnamen (z. B. „UCITS ETF (Acc)“) werden über den Abkürzungsblock eingeordnet.

### Vergleich

- Desktop: Tabelle; 4 Produkte = 4 ETF-Spalten + Kennzahlenspalte, 16 Kennzahlenzeilen × 4 = 64 Datenzellen; 4. Auswahl aktiviert CTA, 5. Checkbox deaktiviert; Reload mit `?ids=` öffnet Vergleich erneut.
- Mobil: 2 Karten vollständig nebeneinander; 4 Karten in horizontalem Scroll-Snap; `scrollWidth > clientWidth` im Container, aber kein Seiten-Overflow.
- Filter: Suche, Anlageklasse, Region, Ausschüttung, nur nachhaltig, max. TER, Sortierung, Reset; Empty State; Ergebniszähler. Sieben Filter-/Sortierlogik-Tests und Browserprüfung (Team + Lead).

### Quiz

- 20 Fragen, 5 Kategorien à 4; Antwortauswahl sperrt danach; richtige Antwort grün, falsche gewählte rot, Erklärung in ruhiger Callout-Box; „Nächste Frage“ erst nach Antwort.
- Ergebnis: Punktzahl, Prozent, Feedback, Kategorienauswertung, Review falscher Antworten, Bestwert; „Nochmal versuchen“ und „Zur Startansicht“; Abbrechen-Dialog verwirft nur laufenden Versuch.
- E2E-Beleg: erster Lauf mit Option A auf allen Fragen → 6/20, 5 Kategorien, 14 Reviews, Bestwert persistent.

## 3. Bewusste Grenzen der Prüfung

- E2E läuft in Chromium 161 (Playwright 1.66.1); Firefox/WebKit sind nicht eingerichtet. Edge wurde zusätzlich für manuelle Screenshots genutzt (gleiche Chromium-Engine).
- Ein vollständiger Screenreader-Test (NVDA/VoiceOver) und ein externes WCAG-Audit wurden nicht durchgeführt; geprüft wurden Semantik, Fokus, ARIA-Zustände, Kontraste über Tokens und Touch-Ziele.
- „Keine Fachbegriffe ohne Erklärung“ ist eine inhaltliche Qualitätsprüfung; sie wurde durch sichtbare Legenden, Abkürzungsblöcke, Begriffsboxen und manuelle Durchsicht belegt, nicht durch einen vollständig formalen Terminologie-Test.
- Die Beispieldaten sind fiktiv/illustrativ. Es wurden keine echten Marktdaten oder Anbieter-APIs abgefragt.
