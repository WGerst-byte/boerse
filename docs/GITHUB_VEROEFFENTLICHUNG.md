# GitHub-Veröffentlichung & Deployment

## Aktueller Stand

| Punkt | Status |
|---|---|
| Repository | [WGerst-byte/boerse](https://github.com/WGerst-byte/boerse) – **öffentlich**, Standardbranch `main` |
| Code auf GitHub | ✅ vollständig (134 Dateien, README, CI, Doku, Screenshots) |
| Remote lokal | ✅ `origin` → `https://github.com/WGerst-byte/boerse.git` |
| Erster CI-Lauf auf `main` | ✅ erfolgreich – [Lauf #51169780081](https://github.com/WGerst-byte/boerse/actions/runs/51169780081) |
| CI-Badge in README | ✅ eingebunden |
| GitHub Pages | bewusst **nicht** aktiviert (die App ist kein statischer Export) |
| Tag/Release `v1.0.0` | ✅ [Release veröffentlicht](https://github.com/WGerst-byte/boerse/releases/tag/v1.0.0); Tag zeigt auf `6f64174` |
| About / Topics / Social Preview | ✅ Beschreibung, 10 Topics und eigenes Vorschaubild aktiv |
| Branch-Schutz | ✅ Regel für `main` aktiv (`protected: true`) |
| Security-Optionen | ✅ Private Vulnerability Reporting aktiviert; Dependabot alerts/security updates aktiv |
| Vercel-Deployment | optional (Schritt 6) |

**Hinweis zur Entstehung:** Beim ersten Veröffentlichungsversuch wurde versehentlich das leere Ersatz-Repository als `boerse` veröffentlicht. Der vollständige Stand wurde danach lokal mit dem Initial-Commit des Online-Repositories zusammengeführt (Merge-Commit `28c3b5d`) und per normalem Push – **ohne Force-Push** – übertragen. Der alte leere Ordner liegt als Backup unter `C:\Users\Walter\Downloads\boerse-leer-backup`.

> **Hinweis:** Die Schritte 1–5 sind bereits durchgeführt und bleiben hier als
> Referenz bzw. für eine spätere Wiederholung dokumentiert. Aktuell optional
> sind nur noch das Vercel-Deployment (Schritt 6) und der Umgang mit den
> Dependabot-PRs.

## 1. Doku-Update hochladen

Nach diesem Doku-Update gibt es lokal einen weiteren Commit (README mit CI-Badge, echte Repository-URLs, package.json-Metadaten).

1. **GitHub Desktop** öffnen. Falls das Repository nicht ausgewählt ist: oben links **Current repository → Boerse** wählen.
2. Unter **Changes** sollte der neue Commit `docs: Repository-URLs, CI-Badge …` erscheinen (falls schon committed: unter History).
3. Oben rechts auf **Push origin** klicken. Warte, bis der Button wieder **Fetch origin** anzeigt.

Kontrolle: Auf [github.com/WGerst-byte/boerse](https://github.com/WGerst-byte/boerse) steht im README oben jetzt der CI-Badge.

## 2. Release `v1.0.0` anlegen – ✅ erledigt

Der lokale Tag `v1.0.0` zeigt auf den finalen Doku-Commit. Der Online-Tag wird beim Anlegen des Releases erzeugt.

1. Diese Seite öffnen: <https://github.com/WGerst-byte/boerse/releases/new>
2. Bei **Choose a tag** `v1.0.0` eintippen und **Create new tag: v1.0.0 on publish** wählen.
3. **Target:** `main`.
4. **Release title:** `Finanzpfad v1.0.0 – MVP`
5. Beschreibung (kannst du so einfügen):

   ```markdown
   Erste vollständige MVP-Iteration von Finanzpfad – der deutschsprachigen Finanzbildungs-App für Anfänger:innen.

   - Onboarding mit sechs Fragen und personalisierten Top-5-ETF-Empfehlungen
   - Dashboard, Lernbereich (5 Module, 15 Lektionen), ETF-Vergleich (15 ETFs), Finanzlexikon (30 Begriffe)
   - Fuse.js-Suche mit Tippfehlertoleranz und Synonymen, Quiz (20 Fragen), Watchlist, Profil & Einstellungen
   - Dark Mode, responsive Mobile-Ansicht, 44-px-Touch-Ziele, Disclaimer auf jeder Seite
   - 67 Unit-Tests, 15 Playwright-E2E-Tests, CI mit Lint, Typprüfung, Build und E2E

   Alle ETF-Kennzahlen sind illustrative Beispieldaten – keine Anlageberatung. Details und bekannte Abhängigkeits-Advisories: siehe README und SECURITY.md.
   ```

6. **Publish release** klicken.
7. Kontrolle: Auf der Repository-Seite rechts unter **Releases** erscheint `Finanzpfad v1.0.0 – MVP`, oben unter **Tags** steht `v1.0.0`.

> Bitte Schritt 2 erst ausführen, **nachdem** der Doku-Commit aus Schritt 1 gepusht wurde – sonst zeigt der Tag auf einen älteren Stand.

## 3. About-Bereich und Social Preview – ✅ erledigt

### Beschreibung und Themen

1. Repository-Startseite öffnen.
2. Rechts oben im **About**-Bereich auf das **Zahnrad** klicken.
3. **Description** einfügen:

   ```text
   Finanzpfad – deutschsprachige Finanzbildungs-App für Anfänger:innen: Onboarding, Lernbereich, ETF-Vergleich, Lexikon, Suche, Quiz und Watchlist. Next.js 14, TypeScript, Tailwind, Zustand, Fuse.js.
   ```

4. **Topics** (einzeln eintippen, jeweils Enter):
   `nextjs`, `typescript`, `tailwindcss`, `shadcn-ui`, `zustand`, `fusejs`, `finance-education`, `finanzbildung`, `etf`, `german`
5. **Save changes** klicken.
6. Die **Website** trägst du erst ein, wenn die App deployed ist (Schritt 6).

### Social Preview

1. GitHub-Repository → **Settings** → links **General**.
2. Im Bereich **Social preview** auf **Edit** klicken.
3. Die Datei `C:\Users\Walter\Downloads\Boerse\docs\github-social-preview.png` hochladen.
4. **Save** klicken.

## 4. Branch-Schutz für `main` – ✅ erledigt

1. Repository → **Settings** → links **Branches**.
2. Bei **Branch protection rules** auf **Add branch protection rule** (bzw. **Add classic branch protection rule**) klicken.
3. **Branch name pattern:** `main`
4. Empfohlene Optionen:
   - **Require a pull request before merging** – nur nötig, wenn weitere Personen mitschreiben; als Einzelentwickler:in kannst du das leer lassen.
   - **Require status checks to pass before merging** → in der Suche `Qualität & E2E` suchen und den Check auswählen.
   - **Do not allow force pushes** aktivieren.
   - **Do not allow deletions** aktivieren.
5. **Create** / **Save changes** klicken.

## 5. Security-Optionen – ✅ erledigt

1. Repository → **Settings** → **Security and quality**.
2. **Private vulnerability reporting** aktivieren (falls dort vorhanden; alternativ unter **Advanced Security** / **Code security**).
3. **Dependabot alerts** und **Dependabot security updates** aktivieren.
4. **Secret scanning** und **Push protection** sind bei öffentlichen Repositories sinnvoll und oft bereits aktiv.

**Dependabot-PRs:** Dependabot hat vier PRs angelegt; die CI-Läufe waren erfolgreich. Empfehlung:

- PR #1 (GitHub-Actions-Gruppe) ist ein unkritisches Update und kann über **Merge pull request** übernommen werden.
- PR #2–#4 sind Major-Updates (`tailwind-merge`, `lucide-react`, `@types/node`). Sie können warten, geprüft oder geschlossen werden – für diese MVP nicht erforderlich.

**Wichtig:** Die bekannten Next.js-14-Advisories sind in [SECURITY.md](../SECURITY.md) dokumentiert. Vor einem öffentlichen Produktivbetrieb mit fremden Nutzer:innen sollte ein Upgrade auf eine unterstützte Next.js-Major-Version erfolgen.

## 6. Deployment mit Vercel (optional)

1. Auf [vercel.com/new](https://vercel.com/new) mit GitHub anmelden und das Repository `WGerst-byte/boerse` importieren.
2. Framework Preset: **Next.js**; Build Command `npm run build`; Install Command `npm ci`; Output `.next`.
3. Node.js-Version: **22.x**.
4. **Keine Environment Variables** nötig – es gibt kein Backend, keine Datenbank, keine Secrets.
5. **Deploy** klicken.
6. Nach erfolgreichem Deploy die Vercel-URL im GitHub-**About**-Bereich als **Website** eintragen.

Alternativer Node-Host:

```bash
npm ci --no-audit --no-fund
npm run build
npm run start -- -p "$PORT"
```

Hinweis: Die App speichert Profil, Watchlist und Fortschritt nur im Browser (localStorage). Es werden keine Nutzerdaten an einen Server übertragen.

## 7. Täglicher Workflow & optionale Umbenennung

- **Änderungen:** In GitHub Desktop das Repository **Boerse** wählen → Dateien bearbeiten → unten links Beschreibung eingeben → **Commit to main** → oben rechts **Push origin**.
- **Neue Features/größere Änderungen:** Branch anlegen → Pull Request → CI abwarten → mergen.
- **Repository umbenennen:** Falls du `boerse` lieber `finanzpfad` nennen möchtest:
  1. GitHub → **Settings** → **General** → **Repository name** → `finanzpfad` → **Rename**.
  2. Danach die Remote-URL anpassen (GitHub leitet die alte URL zwar weiter, aber sauberer ist):

     ```powershell
     cd C:\Users\Walter\Downloads\Boerse
     git remote set-url origin https://github.com/WGerst-byte/finanzpfad.git
     ```

  3. README-Links, Badge-URL und `package.json` (`repository`, `bugs`) müssten dann von `boerse` auf `finanzpfad` angepasst werden. Sag Bescheid, dann übernehme ich das.

## 8. Hinweise zu Git-Identität und Backups

- Die Commits verwenden deine lokale Git-Identität (Name/E-Mail aus `git config`). Da das Repository jetzt öffentlich ist, ist die E-Mail-Adresse in der Commit-Historie sichtbar. Falls du das nicht möchtest, sag Bescheid – eine nachträgliche Änderung erfordert ein Umschreiben der Historie und einen abgestimmten Push.
- Backups auf deinem Rechner: `C:\Users\Walter\Downloads\boerse-leer-backup` (altes leeres Ersatz-Repo) und `C:\Users\Walter\Downloads\boerse-repo-backup-20261222-220017.bundle` (vollständiges Git-Bundle vor dem Merge). Beide kannst du löschen, sobald du mit dem Online-Stand zufrieden bist.
