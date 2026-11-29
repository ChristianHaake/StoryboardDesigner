# Mitwirken

Dieses Repository heißt `StoryboardDesigner`; die App heißt Storyboard-Creator.
Die Anwendung verarbeitet Projekte ausschließlich lokal. Verwende in Issues,
Tests und Pull Requests nur synthetische Projektdaten, keine Arbeiten oder Bilder
von Lernenden.

## Branches und Freigabe

- `main` ist der Produktionsstand auf `https://sbc.haak3.de`.
- `stage` ist der Integrationsstand auf
  `https://stage-storyboard-creator.notionsworker.workers.dev/`.
- Arbeite pro Änderung auf einem kurzen Branch (`codex/…`, `feature/…` oder
  `fix/…`) und öffne einen Pull Request gegen `stage`.
- Nach erfolgreicher CI und Prüfung auf Stage führt ein eigener Pull Request
  `stage` nach `main`. Verwende Merge-Commits; lösche erledigte Arbeitsbranches.
- Ein Merge nach `main` kann die öffentliche App aktualisieren. Prüfe deshalb
  vor dem Merge die Release-Checkliste in `docs/review-checklist.md`, die
  dokumentierten Ausnahmen und die Betreiberfreigaben.

Das ist das angestrebte Branch-Modell. GitHub-Branch-Schutz und Auto-Merge sind
separate Repository-Einstellungen; diese Datei behauptet nicht, dass sie bereits
aktiv sind.

## Lokale Prüfung

Nutze die in `.node-version` festgelegte Node-Version und installiere mit
`npm ci`. Führe vor einem Pull Request aus:

```bash
npm run typecheck
npm run lint -- --max-warnings=0
npm test
npm run build
npm run test:e2e
```

Browser-Tests benötigen die Playwright-Browser; bei einer frischen Installation
hilft `npx playwright install chromium webkit firefox`. Die CI führt dieselben
Kernprüfungen aus. Dokumentiere zusätzliche manuelle Prüfungen im Pull Request.

## Änderungen an Projektdaten und Texten

- Bewahre den IndexedDB-Schlüssel und bestehende `.storyboard`-Dateien. Eine
  Schemaänderung braucht Migration und Tests mit älteren Dateien.
- Ergänze neue Oberflächentexte in allen unterstützten Sprachen. Inhaltsseiten
  und exportierte Beschriftungen gehören zur Sprachprüfung.
- Aktualisiere bei Verhaltensänderungen Hilfe, Changelog und gegebenenfalls
  Architektur- und Standarddokumentation.
- Änderungen an Datenschutz, Impressum und AGB benötigen eine gesonderte
  Betreiberprüfung vor Veröffentlichung.

Sicherheitslücken bitte nicht als öffentliches Issue melden. Der Meldeweg steht
in [SECURITY.md](SECURITY.md).

## Integration und Branch-Schutz

`main` ist produktiv. Redesign-Kandidaten bleiben auf `codex/*` und werden als
Cloudflare-Preview `stage` zum Test bereitgestellt; ein Stage-Test benötigt
keinen Merge nach `main`. Der historische Git-Branch `stage` ist kein
zusätzlicher Freigabeschritt und wird für diesen Kandidaten nicht automatisch
weitergeschoben.

GitHub verlangt einen aktuellen PR-Branch sowie `static`, `e2e (chromium)`,
`e2e (webkit)`, `e2e (firefox)`, `Node LTS (24)` und `Node LTS (26)`.
Force-Push und Löschen von `main` sind gesperrt; offene Review-Gespräche müssen
aufgelöst werden. Es wird ausschließlich per Squash integriert. Auto-Merge ist
als Repository-Funktion verfügbar, muss aber je PR nach Freigabe ausdrücklich
aktiviert werden.

Dokumentierte Einzel-Maintainer-Ausnahme: keine fremde Pflichtfreigabe
(`required_approving_review_count=0`), Admin-Bypass bleibt verfügbar. Er ist
kein regulärer Releaseweg. Ein Bypass benötigt einen dokumentierten Grund und
Prüfnachweis im PR. Die fachliche und rechtliche Produktionsfreigabe bleibt
unabhängig von dieser GitHub-Einstellung erforderlich. GitHub CodeQL läuft über die automatische Repository-Konfiguration (ohne
lokale Workflowdatei); der aggregierte Check `CodeQL` ist ebenfalls erforderlich.
