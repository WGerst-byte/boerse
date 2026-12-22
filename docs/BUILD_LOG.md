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
| 6 | Lernbereich + persistenter Fortschritt | _folgt_ | _folgt_ | Feature-Worktree |
| 7 | ETF-Vergleich + ETF-Detailseite | _folgt_ | _folgt_ | Feature-Worktree |
| 8 | Finanzlexikon | _folgt_ | _folgt_ | Feature-Worktree |
| 9 | Suche (Fuse.js, Synonyme) | _folgt_ | _folgt_ | Feature-Worktree |
| 10 | Quiz | _folgt_ | _folgt_ | Feature-Worktree |
| 11 | Watchlist | _folgt_ | _folgt_ | Feature-Worktree |
| 12 | QA, E2E, visuelle Prüfung, Doku | _folgt_ | _folgt_ | Abschlussprüfung |

## Hinweise zur Nachvollziehbarkeit

- Während der Feature-Entwicklung lagen die späteren Arbeiten in separaten
  Worktrees außerhalb des Hauptverzeichnisses. Dadurch enthielt der Haupt-Worktree
  beim Bauen keine halbfertigen Feature-Dateien.
- Die ROHTEXTE der Build-Ausgaben liegen nicht im Repository (`.tools/` ist
  ignoriert); die Ergebnisse und relevanten Kennzahlen sind hier dokumentiert.
- Die finale Prüfung umfasst zusätzlich `npm run lint`, `npm run typecheck`,
  `npm test` und `npm run test:e2e` sowie manuelle Sichtprüfungen bei 375 px und
  1440 px in Hell und Dunkel.

