# Build- und Integrationsprotokoll

Jeder Entwicklungsschritt wurde als eigener Commit festgehalten und anschließend
mit `npm run build` (Next.js 14.2.35, inklusive Lint- und Typprüfung) geprüft.
Die Feature-Teams für Lernen/Lexikon/Quiz, Vergleich/Watchlist und Suche arbeiteten
in isolierten Git-Worktrees auf Basis von Commit `36b1a0d`. Ihre Commits wurden in
der Reihenfolge der Lieferstufen integriert und nach jedem Cherry-Pick erneut
gebaut.

## Umgebung

- Windows; Entwicklung ursprünglich mit Node.js 20.18.3/npm 10.8.2; finale CI-Paritätsprüfung mit **Node.js 22.24.0/npm 10.9.9** (portable Runtimes unter `.tools/`, nicht versioniert)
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
| 6 | Lernbereich + persistenter Fortschritt | `a8ea2ed` | ✅ | Cherry-Pick aus dem Feature-Worktree; 13 Seiten zum Integrationszeitpunkt; 15 Lektionen, 5 Module |
| 7 | ETF-Vergleich + ETF-Detailseite | `722ae66` | ✅ | Cherry-Pick aus dem Feature-Worktree; 15 Detailseiten, 16 Kennzahlen |
| 8 | Finanzlexikon | `fa4e1b4` | ✅ | Cherry-Pick; 30 Detailseiten; enthält den QA-Fix für doppelte Satzpunkte im Quiz-Feedback |
| 9 | Suche (Fuse.js, Synonyme) | `eaf9791` | ✅ | Cherry-Pick; 80 indexierte Inhalte, 19 Synonymgruppen, 15 Tests |
| 10 | Quiz | `1dddec1` | ✅ | Cherry-Pick; 20 Fragen, 5 Kategorien, Auswertung, Review |
| 11 | Watchlist | `b0c1918` | ✅ | Cherry-Pick; leer/gefüllt, Reload-Persistenz, Entfernen, Alle-entfernen-Dialog |
| 12 | QA, E2E, visuelle Prüfung, Doku | `e7aff02` | ✅ | 63/63 Seiten; 67/67 Unit-Tests; 15/15 E2E; Mobile- und Dark-Mode-Audit; Screenshots; Doku |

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
(6, 7, 8, 9, 10, 11) ist vollständig abgedeckt. Die ursprünglichen
Feature-Branches und -Worktrees wurden nach der Integration entfernt; die
veröffentlichte Historie auf `main` enthält alle Änderungen. Alle in diesem
Protokoll genannten Commit-Hashes beziehen sich auf `main`.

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

## Repository-Vorbereitung für GitHub

Anschließend wurde das Repository für eine Veröffentlichung auf GitHub
vorbereitet:

- **Lizenz & Metadaten:** MIT-Lizenz, `license`/`engines`/`keywords` in
  `package.json`, `.nvmrc` auf Node 22.24.0, `.editorconfig`, `.gitattributes`,
  `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`,
  Issue-Formulare, PR-Template, Dependabot-Konfiguration.
- **CI:** `.github/workflows/ci.yml` führt auf Ubuntu mit Node 22.24.0
  `npm ci`, Lint, Typprüfung, 67 Unit-Tests, Build, Playwright-Installation und
  15 E2E-Tests aus. Der Workflow wurde mit **actionlint 1.7.12** geprüft
  (0 Befunde); alle YAML-Dateien wurden zusätzlich per PyYAML geparst.
  Der erste echte Actions-Lauf erfolgt nach dem Push auf GitHub.
- **Playwright:** von 1.49.1 auf **1.66.1** aktualisiert (behebt eine bekannte
  Advisory); Chromium 161.0.8219.4 installiert. Alle 15 E2E-Tests laufen mit
  der neuen Version grün.
- **CI-Paritätslauf mit Node 22.24.0/npm 10.9.9:** Lint ✅, Typecheck ✅,
  67/67 Unit-Tests ✅, Build ✅ (63/63 Seiten), 15/15 E2E ✅.
- **Lockfile:** mit npm 10.9.9 synchronisiert; `npm ci`-Kompatibilität geprüft.
- **Sicherheitsaudit:** `npm audit --omit=dev` meldet weiterhin Next.js 14 und
  das darunter gebündelte PostCSS als zwei Einträge (High/Critical). Ein Fix
  erfordert laut Audit einen Next.js-Major-Sprung und ist wegen der
  Stack-Vorgabe „Next.js 14“ bewusst nicht Teil dieses Commits. Der Stand ist
  in `SECURITY.md` dokumentiert; für öffentlichen Produktivbetrieb wird das
  Upgrade vor dem Deployment empfohlen.
- **Social Preview:** `docs/github-social-preview.png` (1280 × 640) erzeugt.
- **Git-Housekeeping:** Feature-Worktrees und -Branches nach der Integration
  entfernt; `main` ist der einzige Branch; Tag `v1.0.0`.

Die GitHub-Veröffentlichung wurde anschließend durchgeführt; der aktuelle
Stand und die noch offenen Einstellungen stehen im Leitfaden
[`GITHUB_VEROEFFENTLICHUNG.md`](GITHUB_VEROEFFENTLICHUNG.md).

## Veröffentlichung auf GitHub

- **Repository:** <https://github.com/WGerst-byte/boerse> (öffentlich,
  Standardbranch `main`, GitHub Pages bewusst nicht aktiviert).
- **Remote:** `origin` ist lokal verbunden; der erste Push erfolgte über
  GitHub Desktop.
- **Besonderheit:** Beim ersten Veröffentlichungsversuch wurde versehentlich
  das leere Ersatz-Repository unter dem Namen `boerse` angelegt. Der
  vollständige Stand wurde anschließend lokal mit dem Initial-Commit
  `a2f2de0` des Online-Repositories zusammengeführt (Merge-Commit `28c3b5d`);
  es wurde kein Force-Push verwendet. Der alte leere Ordner liegt als Backup
  unter `C:\Users\Walter\Downloads\boerse-leer-backup` (nicht Teil des Repos).
- **Erster CI-Lauf auf `main`:** [Lauf #51169780081](https://github.com/WGerst-byte/boerse/actions/runs/51169780081)
  – alle Schritte erfolgreich: Lint, TypeScript, 67 Unit-Tests, Build,
  Chromium-Installation, 15 E2E-Tests und Report-Upload.
- **Dependabot:** aktiv; vier PRs (GitHub-Actions-Gruppe sowie je ein
  Major-Update für `lucide-react`, `tailwind-merge` und `@types/node`) wurden
  angelegt; die CI-Läufe dazu waren ebenfalls erfolgreich.
- **Doku-Commit & CI:** Der Doku-Commit `6f64174` (CI-Badge, echte
  Repository-URLs, Metadaten) wurde gepusht; [CI-Lauf #51172897790](https://github.com/WGerst-byte/boerse/actions/runs/51172897790)
  war erfolgreich.
- **Tag/Release:** GitHub-Release [`v1.0.0`](https://github.com/WGerst-byte/boerse/releases/tag/v1.0.0)
  („Finanzpfad v1.0.0 – MVP“) ist veröffentlicht; der Tag zeigt auf `6f64174`.
- **About & Social Preview:** Beschreibung und 10 Topics gesetzt; das eigene
  Social-Preview-Bild (`docs/github-social-preview.png`) ist aktiv.
- **Branch-Schutz & Security:** Branch-Protection-Regel für `main` aktiv
  (`protected: true`); Private Vulnerability Reporting aktiviert; Dependabot
  alerts/security updates aktiv (vier PRs offen, CI jeweils grün).
- **Noch optional:** Umgang mit den Dependabot-PRs und optionale Umbenennung
  des Repositories. Die Anleitung dazu steht im Leitfaden.
- **Vercel-Deployment:** Die App ist live unter
  <https://finanzpfad-jet.vercel.app> (Vercel Hobby, Projektname
  `finanzpfad-jet`; `finanzpfad.vercel.app` war bereits vergeben). Der Deploy
  dauerte 58 Sekunden. Live-Smoke-Test: alle 12 Kernrouten HTTP 200,
  Footer-Disclaimer vorhanden, 0 Konsolen-/Seitenfehler, Suche und
  Synonym-Hinweis funktionieren. Zukünftige Pushes auf `main` deployen
  automatisch, sofern die Vercel-GitHub-Integration aktiv bleibt.
