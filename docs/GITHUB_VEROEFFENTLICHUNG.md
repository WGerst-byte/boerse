# GitHub-Veröffentlichung & Deployment

Dieses Repository ist lokal vollständig für GitHub vorbereitet: `main` ist sauber, die zwölf Lieferstufen sind committet, `v1.0.0` ist getaggt, und die üblichen Community-, CI- und Sicherheitsdateien sind vorhanden. Ein Remote ist bewusst noch nicht gesetzt – die Veröffentlichung unter deinem GitHub-Konto bleibt dein Schritt.

## 1. Vor dem ersten Push prüfen

```powershell
git status
git log --oneline -15
git tag -n
```

- Es dürfen **keine** Secrets, `.env`-Dateien, persönlichen Finanzdaten oder lokalen Pfade im Diff sein. `.tools/`, `node_modules/`, `.next/`, Reports und `.env*.local` sind ignoriert.
- Die Commits verwenden deine lokale Git-Identität (Name/E-Mail aus `git config`). GitHub zeigt die E-Mail abhängig von deinen Kontoeinstellungen. Prüfe vor dem Push, ob du sie öffentlich zeigen möchtest:

  ```powershell
  git log -1 --format="%an <%ae>"
  ```

  Für mehr Privatsphäre kannst du in GitHub eine Noreply-Adresse aktivieren und deine E-Mail-Einstellungen anpassen. Die bestehende Historie müsste für eine nachträgliche Änderung umgeschrieben werden – lieber **vor** dem ersten Push entscheiden.
- Die enthaltenen Screenshots zeigen nur fiktive Profildaten („Anfänger“, 150 € Sparrate) und keine personenbezogenen Informationen.

## 2. Repository auf GitHub anlegen

1. Auf GitHub **New repository** wählen.
2. Name z. B. `finanzpfad`, Sichtbarkeit **Public** (oder privat), **kein** README, **keine** `.gitignore`, **keine** Lizenz automatisch hinzufügen – diese Dateien sind bereits vorhanden.
3. Repository anlegen und die angezeigte URL kopieren.

### Empfohlene Angaben im „About“-Bereich

**Description**

> Finanzpfad – deutschsprachige Finanzbildungs-App für Anfänger:innen: Onboarding, Lernbereich, ETF-Vergleich, Lexikon, Suche, Quiz und Watchlist. Next.js 14, TypeScript, Tailwind, Zustand, Fuse.js.

**Topics**

`nextjs` · `typescript` · `tailwindcss` · `shadcn-ui` · `zustand` · `fusejs` · `finance-education` · `finanzbildung` · `etf` · `german`

**Website:** nach dem Deployment die Vercel-URL eintragen (siehe Abschnitt 5).

**Social Preview:** unter *Settings → General → Social preview* die Datei [`github-social-preview.png`](github-social-preview.png) (1280 × 640) hochladen.

## 3. Remote verbinden und pushen

```powershell
git remote add origin https://github.com/<DEIN-GITHUB-NAME>/finanzpfad.git
git push -u origin main
git push origin v1.0.0
```

Alternativ per SSH:

```powershell
git remote add origin git@github.com:<DEIN-GITHUB-NAME>/finanzpfad.git
git push -u origin main
git push origin v1.0.0
```

> Bitte nur `main` und die Tags pushen – nicht `git push --all`. Die ursprünglichen Feature-Branches wurden nach der Integration bewusst entfernt; die Historie auf `main` enthält alle Änderungen.

Nach dem ersten Push:

- Unter **Actions** prüfen, ob der Workflow „CI“ (Job „Qualität & E2E“) grün durchläuft.
- Optional den CI-Badge oben in die README aufnehmen:

  ```markdown
  [![CI](https://github.com/<DEIN-GITHUB-NAME>/finanzpfad/actions/workflows/ci.yml/badge.svg)](https://github.com/<DEIN-GITHUB-NAME>/finanzpfad/actions/workflows/ci.yml)
  ```

- Unter **Releases → Draft a new release** den Tag `v1.0.0` auswählen und die passende Sektion aus [CHANGELOG.md](../CHANGELOG.md) einfügen.

## 4. Empfohlene Repository-Einstellungen

### Branches schützen

*Settings → Branches → Add branch protection rule* für `main`:

- Require a pull request before merging (mind. 1 Review, sobald mehrere Personen mitwirken)
- Require status checks to pass: **`Qualität & E2E`** auswählen
- Require conversation resolution
- Do not allow force pushes / deletions

Der Check-Name entspricht dem Job in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Der Workflow läuft bei Push auf `main`, bei Pull Requests gegen `main` und manuell per `workflow_dispatch`.

### Security

*Settings → Security* bzw. *Code security*:

- **Private vulnerability reporting** aktivieren (für [SECURITY.md](../SECURITY.md))
- **Dependabot alerts** und **Dependabot security updates** aktivieren
- **Secret scanning** und **Push protection** aktivieren (öffentliche Repositories)
- Dependabot-Version-Updates sind über [`.github/dependabot.yml`](../.github/dependabot.yml) monatlich eingerichtet; Major-Sprünge von Next.js, React, Tailwind, TypeScript und ESLint werden bewusst nicht automatisch als PR erzeugt, weil der Stack festgelegt ist.

### Weitere Einstellungen

- **Issues:** aktiviert; Bug- und Feature-Formulare liegen unter `.github/ISSUE_TEMPLATE/`.
- **Discussions:** optional; für Fragen und Ideen sinnvoll.
- **Wiki / Projects:** nicht erforderlich; Dokumentation liegt im Repository.
- **Actions → General:** Workflow-Berechtigungen auf „Read repository contents“ belassen (im Workflow selbst ist `contents: read` gesetzt); keine Drittanbieter-Actions außer den offiziellen `actions/*`.
- **Pages:** nicht aktivieren – die App nutzt serverseitiges Rendering für `/suchen` und ist kein statischer Export.

## 5. Deployment

### Empfohlen: Vercel (ohne Umgebungsvariablen)

1. In Vercel **Add New → Project** und das GitHub-Repository importieren.
2. Framework Preset: **Next.js** (wird automatisch erkannt). Build Command `npm run build`, Install Command `npm ci`, Output `.next`.
3. Node.js-Version: **22.x** (passend zu `.nvmrc`).
4. Keine Environment Variables nötig – es gibt kein Backend, keine Datenbank, keine Secrets.
5. Deploy starten und anschließend die URL im GitHub-About-Bereich als Website eintragen.

### Anderer Node-Host

```bash
npm ci --no-audit --no-fund
npm run build
npm run start -- -p "$PORT"
```

Erforderlich ist Node.js ≥ 20.19 (empfohlen 22 LTS). Die App speichert alle Nutzerdaten nur im Browser; es gibt keine persistente Serverkomponente.

### Wichtig vor öffentlichem Produktivbetrieb

Next.js 14.2.35 ist die letzte 14.x-Version und hat weiterhin bekannte Advisories; siehe [SECURITY.md](../SECURITY.md). Für eine öffentliche Demo mit fiktiven Daten ist das Risiko überschaubar, für einen Produktivbetrieb mit fremden Nutzer:innen sollte zuerst ein Upgrade auf eine aktuell unterstützte Next.js-Major-Version erfolgen (nach aktuellem Audit Next.js 16.x). Das Projekt ist ein Bildungsangebot, keine Anlageberatung.

## 6. Nach der Veröffentlichung

- CI-Lauf und Badge prüfen.
- Release `v1.0.0` veröffentlichen.
- Social Preview kontrollieren.
- Optional: Repository-Beschreibung, Topics und Website im About-Bereich ergänzen.
- Bei Änderungen: Branch von `main`, PR mit ausgefüllter Checkliste, grüne CI abwarten.
