# Build- und Integrationsprotokoll

Jeder Entwicklungsschritt wurde als eigener Commit festgehalten und anschließend
mit `npm run build` (Next.js 14.2.35, inklusive Lint- und Typprüfung) geprüft.
Die Feature-Teams für Lernen/Lexikon/Quiz, Vergleich/Watchlist und Suche arbeiteten
in isolierten Git-Worktrees auf Basis von Commit `36b1a0d`. Ihre Commits wurden in
der Reihenfolge der Lieferstufen integriert und nach jedem Cherry-Pick erneut
gebaut.

## Umgebung

- Windows, Node.js 20.18.3, npm 10.8.2 (portabel unter `.tools/`, nicht versioniert)
- Git 2.56.1 (MinGit, portabel unter `.tools/`, nicht versioniert)
- Next.js 14.2.35, React 18.3.1, TypeScript 5.9.3, Tailwind CSS 3.4.19
- Datenstand der Beispieldaten: Dezember 2026; alle Werte illustrativ

## Schrittprotokoll

| Schritt | Inhalt | Commit | Build | Notizen |
|---|---|---|---|---|
| 1 | Projekt-Setup, Design-Tokens, Layout, Navigation, Disclaimer | `f2801bc` | ✅ | Lint ohne Warnungen/Errors; 3 Routen |
| 2 | Typen, Mock-Daten, Datenzugriff, Datenvalidierung | `34e2273` | ✅ | 15 ETFs, 30 Lexikon-Begriffe, 15 Lektionen, 20 Quizfragen, 5 Aktien; 20/20 Tests grün |
| 3 | Zustand-Stores + Persistenz + Hydration | `4315926` | ✅ | Profil, Watchlist, Fortschritt; `skipHydration` + `StoreHydrator` |
| 4 | Onboarding (6 Schritte) + Empfehlungslogik | `3dbb7cd` | ✅ | 20/20 Tests (Empfehlungen) grün |
| 5 | Personalisiertes Dashboard | `36b1a0d` | ✅ | Top-5, Profilzusammenfassung, Methodenerklärung, Suche |
| 5b | Profil & Einstellungen (Bereich 9) | `5f7dcd5` | ✅ | Profil-Reset, Theme-Auswahl, lokale Datenverwaltung |
| 6 | Lernbereich + persistenter Fortschritt | `a8ea2ed` | ✅ | Cherry-Pick aus `feature/lernen-lexikon-quiz` (`642dbb8`); 13 Seiten zum Integrationszeitpunkt; 15 Lektionen, 5 Module |
| 7 | ETF-Vergleich + ETF-Detailseite | `722ae66` | ✅ | Cherry-Pick aus `feature/vergleich-watchlist` (`3a96b77`); 15 Detailseiten, 16 Kennzahlen |
| 8 | Finanzlexikon | `fa4e1b4` | ✅ | Cherry-Pick (`2b348fc`); 30 Detailseiten; enthält den QA-Fix für doppelte Satzpunkte im Quiz-Feedback |
| 9 | Suche (Fuse.js, Synonyme) | `eaf9791` | ✅ | Cherry-Pick (`1d36a59`); 80 indexierte Inhalte, 19 Synonymgruppen, 15 Tests |
| 10 | Quiz | `1dddec1` | ✅ | Cherry-Pick (`6841c66`); 20 Fragen, 5 Kategorien, Auswertung, Review |
| 11 | Watchlist | `b0c1918` | ✅ | Cherry-Pick (`c3108f5`); leer/gefüllt, Reload-Persistenz, Entfernen, Alle-entfernen-Dialog |
| 12 | QA, E2E, visuelle Prüfung, Doku | `HEAD` (finaler Commit) | ✅ | 63/63 Seiten; 67/67 Unit-Tests; 15/15 E2E; Mobile- und Dark-Mode-Audit; Screenshots; Doku |

## Hinweise zur Nachvollziehbarkeit

- Während der Feature-Entwicklung lagen die späteren Arbeiten in separaten
  Worktrees außerhalb des Hauptverzeichnisses. Dadurch enthielt der Haupt-Worktree
  beim Bauen keine halbfertigen Feature-Dateien.
- Die ROHTEXTE der Build-Ausgaben liegen nicht im Repository (`.tools/` ist
  ignoriert); die Ergebnisse und relevanten Kennzahlen sind hier dokumentiert.
- Die finale Prüfung umfasst zusätzlich `npm run lint`, `npm run typecheck`,
  `npm test` und `npm run test:e2e` sowie manuelle Sichtprüfungen bei 375 px und
  1440 px in Hell und Dunkel.

## Integrationsreihenfolge der Feature-Worktrees

Die drei Feature-Teams arbeiteten parallel auf isolierten Branches. Die
Integration in `main` erfolgte per Cherry-Pick in dieser Reihenfolge:

1. `feature/lernen-lexikon-quiz`: Lernbereich → (Zwischenstand) → Finanzlexikon → Quiz
2. `feature/vergleich-watchlist`: ETF-Vergleich → Watchlist
3. `feature/suche`: Suche

Tatsächliche Commit-Reihenfolge in `main`: Schritt 6 → Schritt 8 → Schritt 7 →
Schritt 9 → Schritt 10 → Schritt 11. Jeder Cherry-Pick wurde einzeln gebaut;
alle sechs Integrations-Builds waren grün. Die inhaltliche Lieferreihenfolge
(6, 7, 8, 9, 10, 11) ist vollständig abgedeckt.

## Abschlussprüfung (Schritt 12)

| Prüfung | Ergebnis |
|---|---|
| `npm run build` | ✅ 63/63 Seiten, 0 Fehler |
| `npm run lint` | ✅ 0 Warnungen/Errors |
| `npm run typecheck` | ✅ 0 Fehler |
| `npm test` | ✅ 67/67 |
| `npm run test:e2e` | ✅ 15/15 (0 Retries, ca. 1,3 min) |
| Mobile-Audit 375 px (hell, 12 Routen) | ✅ 0 Overflow, 0 sichtbare Ziele < 44 px |
| Mobile-Audit 375 px (dunkel, 10 befüllte Zustände) | ✅ 0 Overflow, 0 Ziele < 44 px |
| Konsolen-/Seitenfehler-Audit (12 Routen) | ✅ 0 Fehler, 0 HTTP-Fehler |
| Visuelle Prüfung | ✅ Screenshots unter `docs/screenshots/` |

Details: [`QA_REPORT.md`](QA_REPORT.md). Der finale QA-Commit enthält die
zusätzlichen E2E-Tests, die fachlichen Klarstellungen zu Abkürzungen und
Tabellenüberschriften, die Screenshots sowie diese Dokumentation.
