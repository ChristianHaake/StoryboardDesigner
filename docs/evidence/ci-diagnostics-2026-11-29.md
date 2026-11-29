# CI-Report-Diagnostik (#63)

Der normale CI-Report wird mit `scripts/check-playwright-report.mjs` geprüft.
Fehlende/ungültige/leere Reports, Runnerfehler, unerwartete Fehlschläge und
Flakes führen zu Exitcode 1. Der Job-Summary nennt die Statusanzahlen; die
Konsole nennt betroffene Tests. Sechs Node-Tests prüfen diese Entscheidungen.

Der manuelle Workflow `.github/workflows/ci-diagnostics.yml` verwendet einen
separaten Playwright-Testordner und eine separate Konfiguration, ohne App-Build
oder Deployment. Er erzeugt genau einen bestandenen, einen dauerhaft fehlschlagenden
und einen beim Retry erfolgreichen Fall. Der Job ist nur erfolgreich, wenn
Playwright und Report-Prüfung jeweils erwartungsgemäß fehlschlagen und die
Kontrolle zusätzlich HTML-Report, Screenshot, Trace und Summary bestätigt.
Die Diagnosefälle gehören nicht zur normalen App-Browsersuite.

Lokaler Nachweis am 29. November 2026: Chromium erzeugte 1 passed, 1 failed,
1 flaky. Beide Exitcodes waren 1; `verify-ci-diagnostic.mjs` bestätigte alle
Artefakte und den Summary-Eintrag. Node-Tests: 6/6 bestanden; ESLint für die
neuen TypeScript-Dateien bestanden.

Dieser lokale Nachweis bestätigt noch keinen GitHub-Artefakt-Download. Dafür
muss der Workflow auf dem geprüften Branch ausgeführt und das Artefakt
`controlled-failure-evidence` aus dem tatsächlichen Run heruntergeladen werden.
Run-URL und Download-Nachweis gehören in den zentralen Releasebericht.

## Tatsächlicher GitHub-Nachweis

- Commit: `6d4eff9cdce9b1978816437f117112e9ef38e9a6`.
- Erfolgreicher Lauf: https://github.com/ChristianHaake/StoryboardDesigner/actions/runs/46271749284
- Artefakt `controlled-failure-evidence`, ID `15314815039`, 891435 Bytes, nicht abgelaufen; mit `gh run download` tatsächlich heruntergeladen.
- Download enthält HTML-Report, JSON, Fehler-Screenshots und Trace-ZIPs für absichtlichen Fehler sowie Flake. Validator bestätigt erwarteten Exitstatus und 1 Erfolg/1 Fehler/1 Flake. Report-Gate schreibt diese Zählung ins Job-Summary; der Diagnosejob ist erfolgreich, weil er das erwartete Fehlschlagen überprüft.
