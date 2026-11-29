# Storyboard-Creator 2.0 — Integrations- und Release-Abnahme

Stand: 29. November 2026. Diese Akte beschreibt den lokalen Integrationsstand,
keine Produktionsfreigabe. App-Version: 2.0.0, Projektformat: 1.7.

Aktueller Stage-Stand nach vollständigem Vorgaben-/Issue-Audit:
`20df7c52-99be-4399-89bc-f577543abc92`.
[Unveränderliche Vorschau](https://20df7c52-storyboardcreator.notionsworker.workers.dev).
Korrekturen, aktueller Agent-Memory-Stand, Prüfnachweise und verbleibende Grenzen:
[Stage-Audit](stage-redesign-audit.md). Die folgende erste Bereitstellung bleibt
als historischer Nachweis erhalten.

## Stage-Bereitstellung am 29. November 2026

- Testadresse: https://stage-storyboardcreator.notionsworker.workers.dev
- Unveränderlicher Stand: https://ad78c964-storyboardcreator.notionsworker.workers.dev
- Deployment: `ad78c964-820d-4eca-a328-ae22ccfc3d1b` (Cloudflare Preview `stage`).
- Quelle: Arbeitskopie auf `codex/storyboard-2.0-integration`, Basis-Commit
  `5c6249bd2b505c445268db7dfaa351656fda2ec3` einschließlich uncommittierter
  Integrationsänderungen; kein ausschließlich aus diesem Commit gebautes Artefakt.
- Live-HTTP-Prüfung bestanden: 15 direkte Routen, Assets, PWA und Stage-noindex.
- Beim Live-Test wurde die CSP-Freigabe für lokale `data:`-Bildabrufe ergänzt,
  damit gebündelte Beispielbilder geladen werden. Die sechs CSP-Browsertests
  bestehen in Chromium, WebKit und Firefox.
- Produktion wurde nicht aktualisiert. Visuelle und Betreiberabnahme bleiben offen.

## Quellen und Integration

- Agent-Memory geprüft auf `5cb848a7cc5883f889dd198c2248b9702957436f`;
  lokaler Checkout und Remote-HEAD stimmen überein.
- Creator-Referenz: `d6d65ec5191edf233e68509419dbc42289eadfc2`, freigegebene
  Dateien unverändert gegenüber dem geprüften aktuellen Agent-Memory-Stand.
- Storyboard-PR #89 (`2abc858`) lieferte die geprüfte Shell-Adoption sowie
  die notwendigen direkten Routen und Blob-CSP-Korrekturen. Bestehende lokale
  Erweiterungen (fünf Sprachen, Shortcuts, Speicherfehler-Aktion, Inhaltsseiten,
  Formatvalidierung, Dokumentexport) bleiben erhalten.
- Aktueller Remote-Stage `39d8af1` und Main `5aae6de` wurden abgeglichen.
  Die Arbeitskopie integriert die Änderungen inhaltlich; ein Git-Merge und die
  PR-Aufteilung müssen vor Veröffentlichung den endgültigen Commit festhalten.
- Wiederholung des Referenz-Sync: `Changed files including ledger: 0`.
- Technische Anforderungen und Nachweise gehören nach GitHub; Jira führt
  Priorität, Zuständigkeit und Planung. Es wurden keine Issues geschlossen.

## Arbeitspakete und zugehörige Issues

| Paket                  | Bezug                   | Ergebnis / Abnahme                                                                       |
| ---------------------- | ----------------------- | ---------------------------------------------------------------------------------------- |
| Creator-Integration    | PR #89, #68             | Header, Footer, Sprache, Dialog, Status; lokale Adapter statt UI-Workspace-Paket         |
| Formatmodell und Daten | #61, #60                | Format 1.7, Custom-Medium, optionale Rollenspielbilder, getrennte Stop-Motion-Stabilität |
| Redesign               | #84, #67, #59           | Bestehender reduzierter Einstieg und progressive Felder; gemeinsame Dokumentvorschau     |
| Ausgabe                | #58                     | Vorschau/PDF/Druck aus einem Dokumentrenderer, eindeutige Instanz-IDs                    |
| Inhalte/Sprachen       | #56, #57, #85, #87, #88 | Fünf Sprachen, gemeinsame Navigation, KI-Rechtstexthinweise, aktualisierte Hilfe         |
| Betrieb                | #62–#66, #90            | CI-Verifikation, Creator-Prüfsummen, Deployment-Smokecheck, CSP und Analytics            |
| Roadmap                | #69                     | Diese Release-Akte und offene Abnahmen; Sync-Test #77 gehört nicht zum Produktrelease    |

## Bedienkonzept zur visuellen Abnahme

- Einstieg: Medienkategorien, zehn Formate und klar getrennte lokale Beispiele.
- Einrichtung: Projektname, passende Medienauswahl bei eigener Idee, optionale
  Projektdetails und aufklappbare Detailstufen.
- Editor: direkte Szenenbearbeitung mit kontextbezogenen Feldern. Bearbeiten,
  Vorschau und ab 1200 CSS-Pixeln geteilte Ansicht sind explizite Schalter.
- Vorschau: schreibgeschütztes Papier mit demselben Zustand wie Druck/PDF.
  Papier wird skaliert; Eingabefelder bleiben normal bedienbar.
- Prüfung/Export: verbleibende Angaben sind formatbezogen; Dateisicherung,
  PDF und Druck sind unterschiedliche Aktionen. Präsentation bleibt erhalten.
- Inhaltsseiten: gemeinsamer Rahmen, direkte Routen, Rückweg zum Projekt,
  sichtbare Pflichtlinks und interne Unterstützung.
- Dunkel-/Kontrastmodus, Schriftgröße, Fokus, Fehlermeldungen, Speicherstatus,
  Offline- und Updatehinweise gehören zur Abnahme, nicht nur der Idealzustand.

## Reproduzierbare Prüfung

```sh
npm ci
npm run verify
npm run test:e2e
npm run build:recovery
npm run verify:recovery
npm run verify:live -- https://VERIFIZIERTE-STAGE-ADRESSE --stage
```

`verify` umfasst Creator-Integrität, Release-Tooltests, Typen, Formatierung,
Formatmatrix, Lint, Unit-Tests/Abdeckung, Produktionsabhängigkeiten/Lizenzen und
Build. Browserprüfungen laufen separat in drei Engines. Die übernommenen
Creator-Dateien dürfen nicht automatisch umformatiert werden.

Der Smokecheck prüft tatsächliche HTTP-Antworten einschließlich direkter Routen,
CSP, PWA-Dateien und Stage-`noindex`. Der Vite-Previewserver wendet Cloudflare-
Header nicht an und ist kein Nachweis für Produktionsheader. Browsertests mit
synthetischem Beacon prüfen CSP/Fehlertoleranz, nicht den echten Cloudflare-Datenfluss.
Für den lokalen HTTP-Testserver wird ausschließlich `upgrade-insecure-requests`
aus der Testantwort entfernt; alle Quellfreigaben bleiben gleich. Die echte
Produktions-CSP enthält die HTTPS-Vorgabe weiterhin.

## Verbindlich offene Freigaben

- [ ] Visuelle Nutzerabnahme der integrierten Video-, Audio- und Bühnenabläufe.
- [ ] Neuer vollständiger Release-Kandidat auf einer unveränderlichen Stage-URL;
      App-Commit, Build-Kennung und konkrete Testergebnisse eintragen.
- [ ] Tatsächlicher Cloudflare-Beacon-Datenfluss und keine zusätzliche automatische
      Einbindung auf Stage; Hosting-/Analytics-Angaben vom Betreiber bestätigt.
- [ ] Betreiberprüfung der deutschen AGB, Datenschutz- und Impressumstexte sowie
      jeder Übersetzung; verständliche KI-Hinweise ersetzen diese Prüfung nicht.
- [ ] Aktuelle manuelle Screenreader-, echte 200-%-Zoom-, Safari-Offline- und
      Zwei-Build-Service-Worker-Abnahme auf dem integrierten Kandidaten.
- [ ] Kompatiblen Rückkehr-Build samt Artefakt und Datenpfad identifizieren und
      mit einer unter 2.0 gespeicherten Datei (Text, Medien, Custom-Medium) prüfen.
- [ ] Produktionsfreigabe des geprüften Builds durch den Betreiber.
- [ ] Physische Smartphones und verwaltete iPads nach Produktion prüfen;
      ausdrücklich vom Nutzer verschobene Prüfung, kein bereits bestandener Nachweis.

## Rückweg und Dateiformat

Die reine Creator-Migration ändert keine Speicherkeys. Projektformat 1.7 ist
hingegen eine fachliche Erweiterung. Frühere Produktionsbuilds, die zukünftige
Versionen zurückweisen, können diese Dateien nicht öffnen. Kein Downgrade durch
Umschreiben der Versionsnummer und kein Löschen lokaler Daten.

`npm run build:recovery` erstellt mit Vite-Modus `recovery` einen kompatiblen
Build ohne die neue Editor-/Vorschau-Aufteilung. Er verwendet denselben geprüften
1.7-Codec und dieselben fachlichen Adapter. Er ist kein unveränderter älterer
Produktionsbuild. `npm run verify:recovery` prüft in zwei lokal ausgelieferten
Builds Kandidatenexport, Recovery-Import, IndexedDB-Restore und erneuten Export.
Vollständige Daten-JSONs sowie alle Mediendateien werden verglichen.

Am 29. November bestanden beide Varianten (Custom-Audio und Custom-Bild).
Die geprüften Archive liegen unter `/private/tmp/storyboard-2.0-artifacts/`:

| Artefakt                          | SHA-256                                                            |
| --------------------------------- | ------------------------------------------------------------------ |
| `storyboard-2.0-candidate.tar.gz` | `b2049b70d75a7f802348e8748a46d430753a24c93db21a60765499f436c3cc89` |
| `storyboard-2.0-recovery.tar.gz`  | `1a86ce8945441b73c80e0a61e38de9f3d2e855ffc4d3adb011224e7819bf697f` |

Vor Veröffentlichung gehören die Artefakte in dauerhafte Release-Ablage;
`/tmp` ist keine solche Ablage. CI baut beide Varianten und prüft ihren
Dateiaustausch im Chromium-Job. Der tatsächliche Hosting-/Service-Worker-Rückweg
bleibt eine separate Stage-Abnahme.

## Lokale Nachweise

- Reproduzierbare Installation mit `npm ci` erfolgreich, ohne UI-Workspace-Paket.
- `npm run verify` bestanden: 148 Unit-Tests, Typen, Formatierung, Formatmatrix,
  Lint ohne Warnungen, Abdeckung, Lizenzprüfung, Audit und Build.
- Creator-Integrität: acht freigegebene Dateien stimmen mit dem Quellcommit
  überein; erneuter Sync ohne Änderung. Vier Referenz-Integrationstests für
  Konflikte, atomaren Abbruch, Rückweg und Pfadgrenzen bestanden.
- Vollständiger Browserlauf ohne Retries: 267 bestanden, 29 bewusst übersprungen,
  ein Fehler in der lokalen CSP-Testumgebung. WebKit erzwang dort HTTPS für den
  HTTP-Previewserver. Nach Korrektur ausschließlich des Testtransports bestanden
  alle sechs CSP-Fälle in Chromium, WebKit und Firefox; der App-Build blieb
  unverändert. Damit sind alle 268 ausgeführten Browserfälle abgedeckt.
  Die 29 Auslassungen sind 18 doppelte Axe-Läufe, zehn doppelte Screenshot-/
  Lastbeobachtungen und ein Playwright-WebKit-Offline-Navigationsfall. Die reale
  Safari-Offline-Abnahme bleibt offen. Es wurden keine fehlgeschlagenen Fälle
  durch automatische Retries verdeckt.
- Sechs gezielte Chromium-Tests zur Vorschau und zu großen Projekten bestanden.
  Bei synthetischen Textprojekten mit 50/200 Szenen lagen Beobachtungen für
  Rendern bei 384/575 ms, Bearbeiten/Vorschau bei 33/119 ms und Dateiexport bei
  73/93 ms. Das sind Messungen auf diesem Rechner, keine allgemeine Zusage und
  kein PDF-Lasttest.
- Neun visuelle Prüfansichten für Kurzfilm, Podcast und Bühne liegen unter
  `/private/tmp/storyboard-2.0-review/`. Nutzerabnahme bleibt offen.
- Nach `npm audit fix --ignore-scripts` bestehen keine hohen/kritischen
  Befunde. Vier moderate Entwicklungsabhängigkeitsbefunde in der
  Workbox-/glob-/minimatch-Kette bleiben offen. Ein erzwungener PWA-Downgrade
  wurde nicht durchgeführt; Produktionsabhängigkeiten haben keine Befunde.
- Der Build meldet weiterhin einen Haupt-Chunk über 500 kB (ca. 658 kB roh).
  PDF und Dokumentfunktionen sind separat geladen. Weitere Aufteilung ist
  Optimierungsarbeit, kein verdeckter Prüferfolg.

Die frühere Stage-Abnahme von PR #89 gilt für dessen alten Projektvertrag und
ist kein Kompatibilitätsnachweis für 1.7. Automatische Cloudflare-Preview-Builds
waren dort deaktiviert; ein grüner GitHub-Check belegt keine Bereitstellung.

Aktualisierung der technischen Restarbeiten und konkreten manuellen Freigaben: [Technischer Abschluss 29.11.2026](technical-completion-2026-11-29.md).
