# Sicherheitsrichtlinie

Finanzpfad ist eine rein clientseitige Finanzbildungs-App ohne Login, Backend-Datenbank, Zahlungen oder Analytics. Profil, Watchlist und Lernfortschritt bleiben im `localStorage` des Browsers. Das reduziert die Angriffsfläche, ersetzt aber keine Sicherheitsprüfung.

## Unterstützte Versionen

| Version | Sicherheitsupdates |
|---|---|
| 1.x (aktueller `main`-Stand) | ✅ ja |
| Ältere Stände / Forks | ❌ nein |

## Sicherheitslücke melden

Bitte **keine Sicherheitslücken als öffentliches Issue** posten.

1. Aktiviere bzw. nutze nach der Veröffentlichung die GitHub-Funktion **Private vulnerability reporting** unter *Security → Report a vulnerability* (muss in den Repository-Einstellungen eingeschaltet sein).
2. Ist diese Funktion nicht verfügbar, kontaktiere die Maintainer:innen vertraulich über die auf ihrem GitHub-Profil hinterlegte Kontaktmöglichkeit.
3. Hilfreich sind: kurze Beschreibung, betroffene Route/Komponente/Version, Schritte zum Nachstellen, mögliche Auswirkung und – falls vorhanden – ein Fixvorschlag.
4. Bitte keine echten personenbezogenen Daten, Zugangsdaten oder fremden Finanzdaten in die Meldung aufnehmen.

Wir bestätigen den Eingang nach Möglichkeit innerhalb weniger Werktage und stimmen einen verantwortungsvollen Offenlegungszeitpunkt ab. Es gibt keinen Bug-Bounty- oder Vergütungsanspruch.

## Geltungsbereich

Im Geltungsbereich liegen insbesondere:

- Cross-Site-Scripting (XSS), insbesondere in der Suche, in Hervorhebungen und in lokal gespeicherten Werten
- unerwartete Datenabflüsse aus dem Browser (Analytics, Drittanbieter, fehlerhafte Requests)
- Schwachstellen in unseren Abhängigkeiten, die die ausgelieferte App betreffen
- Umgehung von Sicherheitsgrenzen durch präparierte LocalStorage-Inhalte

Nicht im Geltungsbereich liegen:

- Angriffe auf die Infrastruktur von GitHub, Hosting-Anbietern, Browsern oder Betriebssystemen
- Social Engineering, Spam oder Phishing außerhalb der App
- fehlerhafte Beispieldaten oder inhaltliche Korrekturen (bitte als normales Issue melden)
- eine bewusste Manipulation des eigenen Browsers ohne Auswirkung auf andere

## Bekannte Abhängigkeits-Advisories

Stand: **22. Dezember 2026**. Bitte vor einem Deployment selbst `npm audit` ausführen; die Lage kann sich ändern.

- **Next.js 14.2.35 (Produktionsabhängigkeit):** Das ist die letzte 14.x-Version. `npm audit` meldet für Next.js 14 weiterhin mehrere Advisories (u. a. High/Critical); `npm audit --omit=dev` fasst dies aktuell als zwei Einträge (Next.js und das darunter gebündelte PostCSS) zusammen. Fixes erfordern nach aktuellem Audit ein Major-Upgrade (empfohlen wird Next.js 16.x); der genaue Mindeststand ist vor dem Upgrade erneut zu prüfen. Der Tech-Stack dieser MVP-Iteration ist ausdrücklich auf Next.js 14 festgelegt; ein Upgrade ist deshalb eine bewusste Migrationsentscheidung und nicht Teil dieses Repository-Vorbereitungscommits.
  - Viele der Advisories betreffen Funktionen, die diese App nicht einsetzt: keine `next/image`-Optimierung, keine Middleware, keine Server Actions, keine Rewrites, kein Custom Server, kein WebSocket-Upgrade, keine CSP-Nonces, kein Pages Router mit i18n, keine Nutzerkonten.
  - Die App wird statisch vorgerendert; lediglich `/suchen` wird serverseitig gerendert. Provisorische Kompensation: keine echten Nutzerdaten, keine Zahlungen, Betrieb nur mit vertrauenswürdigen Inhalten. Das ist **kein Ersatz** für ein Upgrade.
- **Dev-Tooling (`eslint-config-next@14.2.35`, `glob`, `minimatch`):** `npm audit` meldet Advisories im Entwicklungs-/Build-Tooling; sie sind nicht Teil des Browser-Bundles. Auch hier erfordert der Fix einen Major-Sprung von `eslint-config-next`.
- **Playwright:** wurde auf `1.66.1` aktualisiert; die zuvor gemeldete Advisory ist damit behoben.

**Empfehlung:** Dieses Repository eignet sich als Bildungsprojekt, Portfolio-Demo oder lokal betriebene App. Vor einem öffentlichen Produktivbetrieb mit fremden Nutzer:innen sollte zuerst ein Upgrade auf eine aktiv unterstützte Next.js-Version inklusive vollständiger Regressionstests erfolgen. Dependabot ist so konfiguriert, dass es auf Aktualisierungen hinweist; Major-Sprünge von Next.js werden bewusst nicht automatisch als PR erzeugt.

## Sicherheitspraktiken im Repository

- Keine Secrets oder Zugangsdaten im Repository; `.env*.local` ist von Git ausgeschlossen.
- Keine Drittanbieter-Skripte, keine Analytics, keine externen Requests zur Laufzeit (Ausnahme: Google Fonts wird zur Build-Zeit über `next/font/google` geladen).
- `dangerouslySetInnerHTML` wird nicht verwendet; Suchhervorhebung arbeitet mit React-Segmenten.
- Externe Links werden nicht dynamisch aus Nutzereingaben erzeugt.
- Abhängigkeiten werden über Dependabot überwacht; die CI führt Lint, Typprüfung, Unit-Tests, Build und E2E-Tests aus.
