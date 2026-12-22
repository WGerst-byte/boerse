# Changelog

Alle wesentlichen Änderungen an Finanzpfad werden in dieser Datei festgehalten.
Das Format orientiert sich an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/);
die Versionierung folgt [Semantic Versioning](https://semver.org/lang/de/).

## [1.0.0] – 2026-12-22

Erste vollständige MVP-Iteration der deutschsprachigen Finanzbildungs-App.

### Hinzugefügt

- **Onboarding** mit sechs Fragen zu Vorwissen, Ziel, Horizont, Risiko, Prioritäten und Sparrate; persistiertes Anlegerprofil
- **Personalisiertes Dashboard** mit Top-5-ETF-Empfehlungen, je einem Satz Begründung, Profilzusammenfassung, Fortschritt und nachvollziehbarer Empfehlungslogik
- **Lernbereich** mit 5 Modulen, 15 Lektionen (200–400 Wörter), Merksätzen, Mini-Quizzen, Begriffsdefinitionen und persistentem Fortschritt
- **ETF-Vergleich** mit 15 illustrativen ETFs, Filtern, Sortierung, 2–4-Auswahl, Desktop-Tabelle, mobilen Wischkarten und 15 Detailseiten inklusive Kennzahlen-Erklärungen
- **Finanzlexikon** mit 30 Begriffen (Kurz- und Lang-Erklärung, Beispiel, Stolperfalle, verwandte Begriffe)
- **Fuse.js-Suche** über 80 Inhalte mit Tippfehlertoleranz, deutscher Normalisierung, 19 Synonymgruppen, Typfiltern und Deep-Links
- **Quiz** mit 20 Fragen, sofortigem Feedback samt Erklärung, Kategorieauswertung, Review und persistentem Bestwert
- **Watchlist** mit Merken/Entfernen, Reload-Persistenz und Vergleich bis zu vier gemerkter ETFs
- **Profil & Einstellungen** mit Profil-Reset, Theme-Auswahl (Automatisch/Hell/Dunkel) und getrenntem Zurücksetzen lokaler Daten
- Responsive App-Shell mit Sidebar, Bottom-Navigation, mobilem Menü, 404-/Fehlerseite und Disclaimer auf jeder Seite
- Mock-Daten: 15 ETFs, 30 Lexikon-Begriffe, 5 Module/15 Lektionen, 20 Quizfragen, 5 Aktien (nur Phase-2-Vorbereitung)
- GitHub-Vorbereitung: CI-Workflow mit Lint, Typecheck, Unit-Tests, Build und E2E; Dependabot; Issue- und PR-Templates; Contributing-, Security- und Verhaltensrichtlinien; MIT-Lizenz; EditorConfig; GitAttributes; Social-Preview und Veröffentlichungsleitfaden

### Geändert

- Node.js-Anforderung auf ≥ 20.19 präzisiert; `.nvmrc` pinnt 22.24.0 (CI-Paritätslauf mit Node 22.24.0 und npm 10.9.9)
- Playwright von 1.49.1 auf 1.66.1 aktualisiert (behebt eine bekannte Advisory); E2E-Suite erneut vollständig grün
- `.gitignore` um Umgebungsdateien, Coverage und Editor-/Deployment-Artefakte ergänzt

### Tests und Qualität

- 67 Unit-/Daten-/Logiktests und 15 Playwright-Akzeptanztests
- Mobile-Audit (375 px): kein horizontales Überlaufen, Touch-Ziele ≥ 44 px; Dark-Mode-Prüfung auf allen Kernrouten
- Datenvalidierung für Bestände, Wertebereiche, Wortzahlen und Satzanzahlen
- Dokumentation: README, QA-Abschlussbericht, Build-Protokoll und Screenshots

### Sicherheit

- Kein Backend, kein Login, keine Analytics, keine echten Marktdaten; alle Nutzerdaten bleiben im `localStorage`
- Bekannte Next.js-14-Advisories sind in [SECURITY.md](SECURITY.md) dokumentiert; ein Upgrade auf eine unterstützte Next.js-Major-Version wird vor öffentlichem Produktivbetrieb empfohlen

### Bewusst nicht enthalten

- Aktienanalyse, Fondsvergleich, Login/Sync, PWA/Offline, echte Marktdaten, Broker-Anbindung, Analytics
