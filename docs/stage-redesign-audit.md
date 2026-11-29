# Redesign: Stage-Abgleich am 29. November 2026

## Quellen und Prüfumfang

- Agent-Memory: `731fccc3d771fb15258bdd604e40e308d22df03f`, aktueller Remote-HEAD
  beim Abruf. Maßgeblich ist `25_Development/standards/haak3-webapps`, insbesondere
  Review-Checkliste, Komponentenverträge, UI-Muster, Kontakt/Feedback, Designsystem,
  Barrierefreiheit, Inhaltsseiten und Creator-Quellcodeverteilung.
- [Offene GitHub-Issues](https://github.com/ChristianHaake/StoryboardDesigner/issues):
  20 offene Issues abgerufen; #84, #61, #67 und #90 zusätzlich mit Kommentaren geprüft.
- Vergleich mit lokalen Implementierungen von SocialMediaCreator (Kontakt und
  Unterstützung) und Feedbackbogen-Generator (Sprachen und interne Unterstützung).
- Ausgangsdeployment: `ad78c964-820d-4eca-a328-ae22ccfc3d1b`.
- Stage: https://stage-storyboardcreator.notionsworker.workers.dev
- App-Version 2.0.0, Dateiformat 1.7. Frühere Release-Ziele 1.6/1.7/1.8 in Issues
  sind historische Planung; sie ersetzen nicht den freigegebenen 2.0-Plan.

Die Prüfung umfasst Code, automatisierte Browserabläufe direkt auf Stage,
reale Exportartefakte und Netzwerkbeobachtung. Sie ersetzt keine manuelle
Screenreader-, physische Geräte-, muttersprachliche oder rechtliche Freigabe.

## Bestätigte und korrigierte Abweichungen

| Befund                                                                                         | Korrektur                                                                                                                                           | Regression                                                                                   |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Kontakt ohne bestätigte Social-Profile; Hilfe/Unterstützung ohne zugewiesene Formulare         | Drei Profile mit lokalen Icons, Fehler-/Funktionsformular in fünf Sprachen, allgemeine E-Mail bleibt erreichbar                                     | `contact_feedback.spec.ts`, Kontakt-/Support-Komponententests                                |
| Hilfetexte nennen veraltete Kamera-Zuordnungen                                                 | Erklärvideo, Stop-Motion-Stabilität und Custom-Medium an die tatsächliche Matrix angeglichen                                                        | Inhaltsparität und Formatmatrix                                                              |
| Link „deutsche Fassung“ öffnet erneut die Übersetzung                                          | Explizite `?lang=de`-Adresse zeigt das Original und erhält die Oberflächensprache; Reload und Zurück funktionieren                                  | `legal_translations.spec.ts`, `MarkdownView.test.tsx`                                        |
| Gruppenmitglieder und Materialien gehen bei Reload mit fokussiertem Feld verloren              | Jede inhaltliche Änderung sofort im Projektzustand; Kommas und Leerzeichen bleiben als Eingabeentwurf erhalten                                      | `focused_autosave.spec.ts`, Hook-Test                                                        |
| Globales Undo plus Lösch-Undo erzeugt doppelte Szenen-ID                                       | Veralteten Löschhinweis beim Snapshotwechsel verwerfen; doppelte Wiederherstellung abweisen                                                         | Store-Regression                                                                             |
| Bild-Upload ohne sichtbaren Tastaturfokus; ungültiger Bildersatz ohne sichtbaren Fehler        | Fokus am sichtbaren Bildziel, zugeordneter Alarm, vorhandenes Bild bleibt erhalten                                                                  | `field_accessibility.spec.ts`                                                                |
| Zusatzfeld-Validierung fokussiert falsches Feld; ungültige Optionen können trotzdem umbenennen | Feldbezogene Fehler, Fokus auf erste Fehlerquelle, Prüfung vor Änderung                                                                             | Dialog-Komponententests und Browserregression                                                |
| Ausgeblendete Formatfelder blockieren die Obergrenze                                           | Nur aktive Felder für Zähler und Sperre berücksichtigen                                                                                             | Dialog-Komponententest                                                                       |
| Mobile Dokumentvorschau rendert 14-px-Text bei 390 px effektiv mit 4,07 px                     | Standardmäßig lesbarer Umbruch; A4-Seitenübersicht separat zuschaltbar; PDF/Druck bleiben A4                                                        | `editor_preview.spec.ts`                                                                     |
| Domain-Abhängigkeiten und maximale Dateigröße unvollständig abgesichert                        | ESLint sperrt React/i18next/Zustand und UI-Layer in Domain; 300-Zeilen-Regel für Editor/Shared-UI; isolierte Domain-Prüfung                         | `test:domain`, Lint                                                                          |
| Header-Test enthält vor der Stage-Bildkorrektur gültige CSP-Erwartung                          | Lokale `data:`- und `blob:`-Abrufe explizit abgedeckt                                                                                               | Header-Unit-Test und CSP-Browsertests                                                        |
| Unbekannte direkte URLs zeigen Cloudflares nacktes „Not found“                                 | Explizites `assets_navigation_prefers_asset_serving` aktiviert den SPA-Fallback auch beim Preview-Worker; HTTP-Check sendet echte Navigationsheader | `content_routes.spec.ts`, 16-Routen-Smokecheck                                               |
| PDF im Dunkelmodus enthält fast weißen Text auf weißem Papier                                  | Export-Frame verwendet unabhängig vom Editor helle Druckfarben                                                                                      | `pdf_appearance.spec.ts` prüft tatsächliche Titelpixel in drei Erscheinungsmodi und Browsern |

## Abgleich aller offenen Issues

„Technisch abgedeckt“ bezieht sich auf die implementierten Funktionen und die
benannten Prüfungen. Es bedeutet weder Issue-Schließung noch Produktionsfreigabe.

| Issue                   | Ergebnis und verbleibende Grenze                                                                                                                                                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| #90 Analytics           | Ein Skript, echte Beacon-Antworten 204, synthetischer Projekttext nicht in untersuchten Payloads. Rechtliche Betreiberfreigabe offen.                                                                                                                                                      |
| #88 Rechtsübersetzungen | KI-Hinweise in EN/ES/FR/NL und funktionierende Original-Links; Betreiberprüfung je Fassung offen.                                                                                                                                                                                          |
| #87 Weitere Apps        | Lokalisierter, sichtbarer Footer-Link mit sicherem externen Ziel und 44-px-Fläche; Reflow/Erhalt der Eingaben getestet.                                                                                                                                                                    |
| #85 Niederländisch      | Oberfläche, Inhalte und Exportbeschriftungen vorhanden; Schlüsselparität und Kernabläufe getestet. Sprachliche Freigabe nicht behauptet.                                                                                                                                                   |
| #84 Gesamtes Redesign   | Kernabläufe, fünf Sprachen, responsive Ansichten, Wiederherstellung und Export technisch geprüft. Menschliche Abnahmen bleiben gesondert offen.                                                                                                                                            |
| #77 Sync-Test           | Kein App- oder Redesign-Issue; Synchronisationsinfrastruktur unverändert.                                                                                                                                                                                                                  |
| #69 Roadmap             | Historische Releases durch 2.0-Plan zusammengeführt. Zugehörige technische Punkte einzeln unten bewertet.                                                                                                                                                                                  |
| #68 Gemeinsame UI       | Lokales Paket entfernt; acht bytegetreu geprüfte Creator-Dateien und App-Adapter; kein Frameworkwechsel.                                                                                                                                                                                   |
| #67 UX                  | Formatwechsel, 404, konkrete Prüflücken, Beispiele, Fehlerspeicher-Aktion, Kürzel, Präsentation und Feedback-Export vorhanden. Fokus-/Autosave-/Vorschaubefunde korrigiert. HEIC auf echten Geräten bleibt offen. Optionale Sprechernotizen sind keine stillschweigend zugesagte Funktion. |
| #66 Betrieb/PWA         | Manifest, Icons, Metadaten, Header und Update-Dialog vorhanden; Browser-Offline- und Versionswechsel-Nachweise separat protokolliert.                                                                                                                                                      |
| #65 Release/Governance  | Ziel 2.0 statt historischem 1.6; Dokumentation/Vorlagen vorhanden. Keine Tags, Repository-Umbenennung, Branch-Schutzänderung oder Produktion im Rahmen dieses Stage-Auftrags. Betreiber-/Releasefreigaben offen.                                                                           |
| #64 Toolchain           | Node-Anforderung, Dependabot, Audit und Lizenzprüfung vorhanden. Vier moderate Entwicklungsabhängigkeitsmeldungen bleiben dokumentiert; keine erzwungene inkompatible Rückstufung.                                                                                                         |
| #63 CI/Tests            | Statische Prüfung, drei Browser, Artefakte, Flake-Erkennung, Cache, Komponenten-/Offline-Tests und Coverage. Laufzeitmedian über zehn neue GitHub-CI-Läufe nicht lokal nachweisbar.                                                                                                        |
| #62 Barrierefreiheit    | Axe, Fokus, Tastatur, reduzierte Bewegung und Reflow geprüft. Echte 200-%-Browserzoom-, aktuelle Screenreader- und physische Geräteabnahme gesondert offen.                                                                                                                                |
| #61 Datenmodell         | Zentraler Resolver, zehn Formate/drei Stufen, vier Custom-Medien und Migration 1.0–1.7; Codec-/Matrix-/Roundtrip-Tests.                                                                                                                                                                    |
| #60 Domain              | Übersetzungen an der Grenze, injizierter Übersetzer, Importregeln und isolierte Domain-Prüfung. Feature→App-Store bleibt dokumentierte Ausnahme.                                                                                                                                           |
| #59 Zerlegung           | Szenen-/Feldkomponenten aufgeteilt; 300-Zeilen-Regel. Browser-Leistungsmessungen vorhanden; keine unbelegte React-Profiler-Aussage über exakt einen Render.                                                                                                                                |
| #58 PDF/Druck           | Unabhängiger gemeinsamer Dokumentrenderer, Bild-Decoding, kein Schrittwechsel; reale PDFs und zusätzliche 30-Bildszenen-Regression. Raster-PDF bleibt dokumentierte Einschränkung.                                                                                                         |
| #57 Terminologie        | Aktuelle Beschreibungen, Statuswörter, Rückwege und Hilfeanker; dynamische i18n-Ausnahmen dokumentiert. Kein vollständiger automatischer Nachweis aller ungenutzten Schlüssel.                                                                                                             |
| #56 ES/FR-Inhalte       | Fünf vollständige Inhaltsfassungen und Strukturparität. Sprachliche Prüfung durch Muttersprachler bleibt offen; Entwurfsstatus dokumentiert.                                                                                                                                               |

## Nachweise

Statische Gesamtprüfung bestanden: 157 Unit-/Komponententests, 30 isolierte
Domain-Tests, Coverage, Typecheck, Lint ohne Warnungen, Format-/Matrixprüfung,
Creator-Prüfsummen, Lizenzprüfung, Audit und Build. Vier moderate Meldungen
betreffen Entwicklungsabhängigkeiten; keine High-/Critical-Meldung.

Reale Stage-PDFs für Kurzfilm, Podcast und Rollenspiel wurden heruntergeladen,
als A4-Querformat geöffnet und auf Lesbarkeit/Bilder geprüft. Automatische
PDF-Prüfungen ergänzen Browserwechsel, Bildübernahme und längere Projekte.

Analytics auf Ausgangs-Stage, Chromium 159.0.8154.6 ([bereinigtes Messprotokoll](evidence/stage-analytics-2026-11-29.json)): genau ein Skript mit 200,
fünf POST-Antworten mit 204. Drei Seiten-/Navigationsberichte und zwei
Web-Vitals-Payloads wurden einschließlich Blob-Inhalt untersucht. Enthalten
sind technische Pfade, Referrer, Messwerte und Elementselektoren; der synthetische
Szenentext war nicht enthalten. Das ist ein Nachweis für den geprüften Ablauf
Beispiel → Bearbeiten → Kontakt, keine Garantie für beliebige spätere Skriptversionen.

## Endgültiger Stand und Wiederherstellung

Vollständiger Stage-Browserlauf auf `12af24ba`: **283 bestanden, 29 bewusst
ausgelassen, keine Fehler** (312 Fälle, Chromium/WebKit/Firefox, 4,4 Minuten).
Auslassungen: 18 doppelte Axe-Prüfungen, zehn doppelte visuelle/Leistungsmessungen
und ein dokumentierter WebKit-Offline-Emulationsfall. Die letzte PDF-Farbkorrektur
wurde anschließend mit 24 gezielten Live-Fällen auf `20df7c52` geprüft.

- Aktives Stage-Deployment: `20df7c52-99be-4399-89bc-f577543abc92`.
- Unveränderliche URL: https://20df7c52-storyboardcreator.notionsworker.workers.dev
- Basis-Commit `5c6249bd2b505c445268db7dfaa351656fda2ec3` plus vorhandene und neue
  uncommittierte Integrationsänderungen. Keine Aussage, dass der Basis-Commit
  allein diesen Build reproduziert. Produktion unverändert.
- Abschließender HTTP-Smokecheck: 16 direkte Routen einschließlich unbekannter
  URL, zwei Einstiegsassets, PWA-Dateien und Stage-noindex bestanden.
- Letzte PDF-Farbkorrektur: 24/24 betroffene Export-/Druckfälle direkt gegen das
  endgültige Deployment in Chromium/WebKit/Firefox bestanden. Visuell geöffnetes
  Dunkelmodus-PDF zeigt nun dunkle, lesbare Schrift auf weißem Papier.
- Echter Stage-Service-Worker-Wechsel `ad78c964` → `12af24ba` in Chromium:
  Update-Hinweis erschien, „Neu laden“ aktualisierte die App, ein bereits
  geöffnetes und bearbeitetes Projekt blieb nach weiterem Reload erhalten;
  neue Leseansicht verfügbar. Das ersetzt keinen nativen Safari-Gerätetest.
- Kompatibler Rückkehr-Kandidat: Einzelansicht mit Codec 1.7, erneut mit Audio-
  und Bildprojekten geprüft; Metadaten, Kommentare und Bildprüfsummen erhalten.
  Er ist kein Nachweis eines Rollbacks auf die ältere Produktionsversion.
- Lokale Build-Artefakte unter `/tmp/storyboard-stage-audit/artifacts/`:
  `storyboard-2.0-stage.tar.gz`, SHA-256
  `79418d7cb4b692b01d1aee4aedf12282c4a7f3f996ac3d58c34100cacc2359d2`;
  `storyboard-2.0-recovery.tar.gz`, SHA-256
  `9085310926bfa6214adcc0d7279019ce6c3273e6eda13066a2c969be49a39a52`.

Reproduzierbare Befehle:

```bash
npm run verify
PLAYWRIGHT_BASE_URL=https://12af24ba-storyboardcreator.notionsworker.workers.dev npx playwright test --workers=3 --grep-invert 'PDF title remains readable'
PLAYWRIGHT_BASE_URL=https://20df7c52-storyboardcreator.notionsworker.workers.dev npx playwright test tests/e2e/pdf_appearance.spec.ts tests/e2e/pdf-viewport.spec.ts tests/e2e/pdf_large_project.spec.ts tests/e2e/iphone-print.spec.ts tests/e2e/export_step.spec.ts --workers=3
npm run verify:live -- https://stage-storyboardcreator.notionsworker.workers.dev --stage
npm run build:recovery
npm run verify:recovery
```

Für eine erneute vollständige Prüfung des letzten Stands die aktuelle
unveränderliche URL als `PLAYWRIGHT_BASE_URL` einsetzen. Der erste Befehl oben
dokumentiert den vollständigen Lauf vor der anschließend gezielt geprüften
PDF-Farbkorrektur; der neue PDF-Farbtest gehört nicht zum alten Deployment.
