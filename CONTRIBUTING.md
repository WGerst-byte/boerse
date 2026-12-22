# Mitwirken bei Finanzpfad

Danke für dein Interesse! Finanzpfad ist eine deutschsprachige Web-App zur Finanzbildung für Anfänger:innen. Beiträge sind willkommen – egal ob Fehlerbericht, Inhaltskorrektur, Designverbesserung, Barrierefreiheit oder Code.

Bitte lies diese Hinweise, bevor du einen Pull Request öffnest. Für ein respektvolles Miteinander gilt der [Verhaltenskodex](CODE_OF_CONDUCT.md). Sicherheitslücken meldest du bitte vertraulich gemäß [SECURITY.md](SECURITY.md) – nicht als öffentliches Issue.

## Entwicklungsumgebung

Voraussetzungen:

- **Node.js 22 LTS** (getestet mit 22.24.0; mindestens 20.19) und npm ≥ 10
- Git
- Für E2E-Tests: Chromium über Playwright (`npx playwright install chromium`)

```bash
nvm use            # oder Node 22.x manuell installieren; .nvmrc pinnt 22.24.0
npm ci
npm run dev        # http://localhost:3000
```

Wichtige Befehle:

| Befehl | Zweck |
|---|---|
| `npm run dev` | Lokale Entwicklung |
| `npm run lint` | ESLint (`next lint`) |
| `npm run typecheck` | TypeScript strict ohne Emit |
| `npm test` | 67 Unit-/Daten-/Logiktests (Node Test Runner via tsx) |
| `npm run build` | Production-Build inkl. Lint und Typprüfung |
| `npm run start` | Production-Server nach dem Build |
| `npm run test:e2e` | 15 Playwright-Akzeptanztests (benötigt `npm run build` und Chromium) |
| `npm run verify` | lint + typecheck + tests |

Der Playwright-Webserver startet `npm run start` automatisch auf Port `3200`; ein bereits laufender Server auf diesem Port wird wiederverwendet. Auf Windows kann statt des heruntergeladenen Chromium auch Edge genutzt werden:

```powershell
$env:PLAYWRIGHT_CHANNEL="msedge"; npm run test:e2e
```

## Projektleitlinien

### Stack und Architektur

- **Next.js 14 App Router**, TypeScript strict, Tailwind CSS + shadcn/ui-Komponenten, Zustand mit `persist`, Fuse.js, next-themes.
- Kein Backend, keine Datenbank, keine echten APIs oder Marktdaten. Alle Inhalte liegen als JSON/TS unter `src/data/`.
- Persistierte Stores werden wegen SSR erst im Client hydriert. Neue Ansichten, die Profil, Watchlist oder Fortschritt lesen, müssen `useStoreHydrated()` berücksichtigen und vorher einen Skeleton-/Ladezustand zeigen.
- Der Root-Layout-Footer enthält den Disclaimer auf jeder Seite. Der Text in `src/lib/constants.ts` darf nicht gekürzt oder umformuliert werden.
- Der MVP umfasst neun Bereiche: Onboarding, Dashboard, Lernbereich, ETF-Vergleich, Finanzlexikon, Suche, Quiz, Watchlist, Profil/Einstellungen. Themen wie Aktienanalyse, Fondsvergleich, Login, Analytics, PWA oder echte Marktdaten gehören bewusst zu Phase 2 und werden nicht nebenbei eingeführt.

### Design und Barrierefreiheit

- Mobile-first; Breakpoints: Mobile < 768 px, Tablet 768–1023 px, Desktop ≥ 1024 px.
- Touch-Ziele mindestens **44 × 44 px**; sichtbare Fokusringe; Tastaturbedienung; semantisches HTML und sinnvolle ARIA-Zustände.
- Farben und Flächen über die semantischen Tokens in `src/app/globals.css` und `tailwind.config.ts`; neue Komponenten müssen Dark Mode und ausreichende Kontraste mitbringen.
- Karten `rounded-xl`, Buttons/Inputs `rounded-lg`; Icons aus `lucide-react`; Inter über `next/font`.
- Bei UI-Änderungen: 375 px, 1440 px, hell und dunkel prüfen und nach Möglichkeit Screenshots im PR ergänzen.

### Inhalte und Finanzethik

- **Deutsch, einfache Sprache, keine unerklärten Fachbegriffe.** Kennzahlen im Klartext erklären, Abkürzungen auflösen, bei Bedarf im Lexikon verlinken.
- **Keine Anlageberatung, keine Kaufaufforderungen, keine Renditeversprechen.** Risiken stets nennen – bis hin zum Totalverlust. Historische Renditen ausdrücklich als historisch kennzeichnen.
- **Alle ETF-Daten sind illustrative Beispieldaten.** Keine echten Marktdaten oder Kurse als aktuell darstellen; neue Werte müssen plausibel und im vorgegebenen Wertebereich bleiben.
- Änderungen an `src/data/` nur mit gültigem Schema und grünen Daten-/Logiktests. Die Wortzahlvorgaben der Lektionen (200–400 Wörter) und die 30/20/15/5-Bestände sind Teil der Abnahme.
- Der Disclaimer muss sichtbar bleiben; „Einzelaktien“ ist als Ziel wählbar, eine Aktienanalyse gehört aber nicht in diese Iteration.
- Keine personenbezogenen Daten, keine echten Finanzdaten, keine Analytics oder Drittanbieter-Tracker einbauen. Alles bleibt im `localStorage`.

### Code

- TypeScript strict; keine `any`-Fluchtwege ohne guten Grund. Wiederverwendbare Logik in `src/lib/` oder bereichsspezifischen `*-logic.ts`-Dateien mit Unit-Tests.
- Vorhandene UI-Komponenten (`src/components/ui/`) und gemeinsame Bausteine (`WatchlistButton`, `SearchBar`, `ConfirmDialog`, `StoreHydrator`, …) bevorzugen statt Duplikate.
- Keine Secrets, Tokens oder `.env`-Dateien einchecken; `.env*.local` ist ignoriert. Es werden derzeit keine Umgebungsvariablen benötigt.
- Keine ungefragten Dependency-Major-Upgrades oder Stack-Wechsel. Abhängigkeitsupdates werden von Dependabot vorgeschlagen und müssen die komplette CI bestehen.
- Bewusste Annahmen im Code als `// ANNAHME: …` dokumentieren; ausgelagerte Themen als `// TODO (Phase 2): …`.

## Workflow

1. **Issue zuerst:** Für größere Änderungen bitte ein Issue öffnen bzw. einen bestehenden Vorschlag abstimmen. Kleine Fehlerkorrekturen und Doku-Verbesserungen können direkt als PR kommen.
2. **Branch:** `feat/…`, `fix/…`, `docs/…`, `chore/…` von `main` abzweigen.
3. **Kleine Commits:** Aussagekräftige Nachrichten (z. B. `fix: Fokusring im mobilen Menü ergänzen`). Die bestehende Historie nutzt beschreibende deutsche Nachrichten.
4. **Tests ergänzen:** Logikänderungen brauchen Unit-Tests; Akzeptanz-/UI-Änderungen möglichst E2E-Tests. Bestehende Tests nicht ohne sachlichen Grund abschwächen.
5. **Pull Request:** PR-Template ausfüllen, Screenshots bei UI-Änderungen, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` und bei Bedarf `npm run test:e2e` lokal ausführen.
6. **Review:** Mindestens ein Review; die CI muss grün sein. Bitte auf Feedback eingehen oder begründen, warum eine Änderung nicht sinnvoll ist.

### Commit- und PR-Checkliste

- [ ] Kleine, fokussierte Änderung mit klarer Beschreibung
- [ ] Tests/Lint/Typecheck/Build grün
- [ ] Keine Fachbegriffe ohne Erklärung; kein Anlageversprechen; Disclaimer intakt
- [ ] Keine echten Marktdaten, Secrets oder persönlichen Daten
- [ ] Mobile, Dark Mode und Touch-Ziele berücksichtigt
- [ ] Doku aktualisiert, falls sich Verhalten, Daten oder Setup ändern

## Lizenz

Mit dem Einreichen eines Beitrags stimmst du zu, dass dein Beitrag unter der [MIT-Lizenz](LICENSE) veröffentlicht wird. Die Marken und Produktnamen der genannten ETF-Anbieter gehören den jeweiligen Rechteinhabern; die Nennung erfolgt ausschließlich illustrativ.

