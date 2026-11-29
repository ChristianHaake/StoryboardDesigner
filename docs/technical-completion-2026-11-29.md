# Technischer Abschluss und offene Abnahmen · 29. November 2026

Diese Ergänzung aktualisiert das [Stage-Audit](stage-redesign-audit.md).
App 2.0.0, Dateiformat 1.7. Keine Produktionsfreigabe.

## Technische Entscheidungen

- #57: Automatische AST-Prüfung ungenutzter Übersetzungsschlüssel mit endlichen dynamischen Ausnahmen; 15 ungenutzte Schlüssel je Sprache entfernt. GitHub-About nennt jetzt Film, Foto, Audio und Bühne (10 Formate).
- #60: Store nach `src/shared/store` verschoben; Features und Shared dürfen App nicht importieren. ESLint erzwingt die Schichtgrenzen. Singleton, Dateiformat und Persistenzschlüssel bleiben erhalten. Sprachwechsel unmittelbar vor beschädigtem Import wird separat in drei Browsern geprüft.
- #56/#88: Änderungen am deutschen Original machen bisherige Sprach-/Rechtsfreigaben ungültig; Pflichtprozess und Prüfmetadaten in [i18n-Key-Audit](i18n-key-audit.md).
- #64: Kompatible Updates: @vitejs/plugin-react 6.3.0, ESLint 10.16.0, lucide-react 1.84.0. TypeScript bleibt 6.0.3: typescript-eslint 8.74.0 unterstützt laut veröffentlichtem Peer-Vertrag `<6.1.0`; TypeScript 7.0.2 wird nicht gegen diesen Vertrag erzwungen. Erneut prüfen bei der nächsten unterstützten typescript-eslint-Version.
- i18next 27 / react-i18next 18 und license-checker-rseidelsohn 5 bleiben bewusste Major-Upgrades außerhalb dieser Stabilisierung. Prüfung im nächsten wöchentlichen Dependabot-Zyklus; keine Behauptung, alle Pakete seien aktuell. Vollständige Ausgangsliste: `docs/evidence/dependency-outdated-2026-11-29.json`.
- Vier moderate Auditmeldungen betreffen **eine Entwicklungskette**: vite-plugin-pwa 2 → workbox-build 7.4.1 → glob 11.1.0 → minimatch 10.2.6. Advisories: GHSA-3g3m-2fjr-6pw4 (Glob-Abbruch/Dateisystem-Traversierung), GHSA-g3hv-75wg-m249 (Minimatch-Ressourcenverbrauch). Die Build-Globs sind repositorykontrolliert; Projektimporte laufen nicht über diese Pakete. Workbox verlangt glob `^11.0.1`; der verfügbare korrigierte glob-14-Zweig liegt außerhalb dieses Vertrags. Zurückgestellt bis kompatiblem Workbox-Upgrade, wöchentlich neu prüfen. Kein ungeprüfter `npm audit fix --force`-Downgrade auf PWA 1.1.0. Rohbefunde: `docs/evidence/dependency-audit-2026-11-29.json`.
- Typography 0.5.20 verlangt weiterhin postcss-selector-parser 6.0.10. Override 7.1.6 bleibt bis zur Upstream-Korrektur und wird dann erneut mit Build geprüft.
- Installationsskripte werden in CI mit `npm ci --ignore-scripts` ausgeschaltet. Aktuelle Lockdatei enthält Installationsskripte nur bei core-js (Werbe-/Hinweisskript) und optionalem fsevents (macOS-Watcher). CI/Linux benötigt beide Skripte nicht. Lokale Installation folgt derselben Vorgabe; keine pauschale Freigabe künftiger Paketskripte.
- Node 22.23.3 bleibt reproduzierbarer Release-Standard. Zusätzliche CI-Jobs prüfen Node 24 und 26; lokales Node 26 ersetzt die Node-22-Prüfung nicht.
- Actions auf geprüfte aktuelle Hauptversionen gebracht: checkout 7, setup-node 7, upload-artifact 7, download-artifact 8, cache 6. Kandidat, Recovery und Testnachweise werden in GitHub Actions 90 Tage aufbewahrt. Vor endgültigem Release zusätzlich an den freigegebenen Release anhängen; Ablauf nach 90 Tagen ist keine permanente Archivierung.

## Noch erforderliche menschliche Entscheidungen und Tests

Für **jeden** Eintrag erfassen: prüfende Person, Datum, unveränderliche Stage-URL/Commit, Betriebssystem/Browser, Schritte, tatsächliches Ergebnis, bestanden/fehlgeschlagen. Leere Felder bedeuten offen.

| Issues | Prüfung / Freigabe | Konkreter Ablauf und Soll |
| --- | --- | --- |
| #84/#67 | Visuelle und funktionale Nutzerabnahme | Neues Film-, Audio- und Bühnenprojekt erstellen; Beispiel laden; Format wechseln; bearbeiten, prüfen, speichern, neu laden, PDF/Druck. Desktop-Split und mobile Lesevorschau müssen verständlich sein und Daten erhalten. |
| #62/#87/#88 | VoiceOver und echter Browserzoom | Safari/macOS mit VoiceOver: Einstieg, Setup, Editor, Sortierung, Dialog, Import/Export, Präsentation, Sprachwechsel. Bei Browserzoom 200 % und 400 % alle zentralen Aktionen, Footer und Original-Rechtslinks bedienen; kein verdeckter Fokus/unerreichbarer Inhalt. Reflow-Tests ersetzen das nicht. |
| #87 | Externer App-Verzeichnis-Rückweg | Im Projekt ungespeicherten Text eingeben, „Weitere Apps“ öffnen, öffentliche Übersicht tatsächlich laden, zur App zurückkehren. Text, Format und Szenen müssen unverändert sein. |
| #88/#90/#65 | Betreiberfreigabe | AGB, Datenschutz und Impressum DE sowie EN/ES/FR/NL gegen das deutsche Original und beobachtete Cloudflare-Datenflüsse prüfen. Kontakt-/Adressangaben bestätigen. KI-Hinweis/Original-Link auch in Druckansicht und Screenreader prüfen. |
| #56/#84 | Sprachliche Freigabe | ES/FR/NL durch geeignete Muttersprachler oder Lehrkräfte prüfen; Glossar, Hilfe, Lehrkräfte-, Über-Seite und Kernablauf. Entscheidung zu sichtbaren ungeprüften Entwürfen ausdrücklich dokumentieren. |
| #66/#63 | Native Safari/PWA | Nach abgeschlossenem Precache Safari vollständig beenden; offline neu starten, Projekt öffnen/bearbeiten. Tab- und installierte Icons in Chrome/Safari/Firefox visuell prüfen; verfügbare Installationsfunktion je Browser nennen. |
| #62/#66/#67 | Physische Smartphone-/MDM-iPad-Tests | **Vom Nutzer auf nach Produktion verschoben.** VoiceOver, Touchsortierung/-wischen, Vollbild, PNG/JPEG/HEIC und „Foto aufnehmen“, Datei/PDF-Download, Drucken unter Schul-MDM. Keine automatische Abnahme durch Emulation. |
| #90 | Produktions-Datenfluss | Nach autorisierter Veröffentlichung Beacon einmalig, Requests/CSP und Payloads erneut prüfen; keine Projektinhalte. Stage-Ergebnisse gelten nicht pauschal für andere Hostingkonfigurationen. |
| #65 | Produktion | Nutzerabnahme, Rechtsfreigabe, PR-Review und exakter Release-Commit müssen feststehen. Erst nach ausdrücklicher Freigabe main/Produktionsdeployment sowie v2.0.0-Tag/Release. |

## Betrieb und verbleibende technische Nachweise

- Main-Schutz eingerichtet und per API zurückgelesen: aktueller PR-Branch, `static`, drei `e2e`-Checks und `Node LTS (24)/(26)` erforderlich; Force-Push/Löschen gesperrt, Gespräche aufzulösen. Squash als einzige Merge-Strategie, Repository-Auto-Merge verfügbar (für diesen Draft nicht aktiviert). Einzel-Maintainer-Ausnahme: null fremde Pflichtfreigaben, Admin-Bypass verfügbar und nur mit dokumentiertem Grund/Prüfnachweis zu nutzen. CodeQL läuft über GitHubs automatische Repository-Konfiguration ohne lokale Workflowdatei; der aggregierte Check wird ebenfalls verpflichtend. Zwei Befunde in Prüfroutinen behoben: CSP-Quellen werden tokenweise statt per URL-Substring verglichen, HTML-Script-Erkennung verwendet einen Parser. Details: CONTRIBUTING.md.
- Arbeitsmodell: Integration auf `codex/storyboard-2.0-integration`, PR nach main; Stage ist ein Cloudflare-Preview dieses Kandidaten. Kein Merge/Push auf main für einen Stage-Test. Squash-Merge ist der vorgesehene Integrationsweg; keine automatische Produktionsfreigabe durch grüne CI.
- #63: Zehn vergleichbare echte CI-Läufe für den Laufzeitmedian sind ein Beobachtungsnachweis, kein lokaler Benchmark. Einzelne grüne Läufe oder wiederholte künstliche Läufe ersetzen keine belastbare Vergleichsreihe.
- #64: Dependabot-Gruppierung ist konfiguriert. Historische einzelne Update-PRs belegen die neue Gruppierung nicht; erste tatsächlich erzeugte Gruppen-PR nach Merge der Konfiguration verlinken.
- #77: Historische lesende Pilotworkflows für StoryboardDesigner und CA-15 existieren, enthalten aber keine abrufbaren Ausführungen mehr. Keine Testereignisse schreiben, um einen angeblich lesenden Nachweis herzustellen. Für Abschluss werden archivierte Ereignis-/Ausführungs-IDs und Paar-/Feldvergleich benötigt; separater Sync-Betrieb, kein Redesign-Blocker.

## Aktueller Kandidat

Integrations-PR: https://github.com/ChristianHaake/StoryboardDesigner/pull/91 (Draft).
Stage-Deployment: `2edfc132-582b-4f0e-8960-7a6fa460ef42`,
unveränderlich https://2edfc132-storyboardcreator.notionsworker.workers.dev.
HTTP-Smoke: 16 Direktaufrufe, Assets, Header, PWA und noindex bestanden.
Lokale vollständige Prüfung: 218 Unit-/Komponententests, 30 Domain-Tests, Typen, Lint, Coverage, Lizenz, Auditgrenze und Build bestanden.
Zusätzlich 8 Release-/CI-Skript-Tests.

#58/#59: 39 gerenderte Feldkombinationen und Profiler für 50 echte Szenenkarten geprüft. PDF-Fokusverlust behoben; 18 gezielte Browserfälle für Fokus/Scroll über drei Schritte und drei Browser bestanden. Dauerhafte Vorher-/Nachher-PDFs und Projektdateien unter `docs/evidence/document-comparison/`; Baseline ist der vorherige Audit-Stand, kein nachträglich behaupteter historischer Editorvergleich.

#66: Chromium-CDP meldet keine Manifest-/Installierbarkeitsfehler. Fünf Iconreferenzen in allen drei Browserengines geladen/dekodiert; native Installationsoberflächen bleiben manuell. 27 berechnete Farbpaare erfüllen ihre jeweiligen Mindestwerte; übrige Zustände sind davon nicht pauschal abgedeckt (siehe `docs/evidence/contrast-2026-11-29.md`).

Vollständiger Browserlauf auf Deployment `8ecd097a`: **307 bestanden, 29 begründet ausgelassen, 0 Fehler** (4,1 Minuten). Auslassungen sind redundante engineübergreifende Audit-/Screenshotfälle und die bekannte WebKit-Offline-Emulationsgrenze; keine bestandenen manuellen Prüfungen daraus ableiten.

Tatsächlicher Hosting-/Service-Worker-Rückweg auf separater Cloudflare-Preview `recovery-audit` bestanden: Kandidat `75d16f69` → Recovery `690a55ae` → Kandidat `083e1345`. Beide Update-Hinweise bestätigt, Einzelansicht und Rückkehr zum Workspace geprüft, vollständiges Projekt-JSON und drei Bildprüfsummen erhalten. Ausführliche IDs/Hashes und anfängliche CDN-Propagation-Timeouts: `docs/evidence/hosting-recovery-2026-11-29.json`. Stable Stage und Produktion wurden dabei nicht verändert.


## Zusätzliche Befunde aus der echten GitHub-CI

- Der erste URL-Abgleich konnte nach einer langsamen IndexedDB-Abfrage bereits erfolgte Nutzereingaben zurück zum Einstieg navigieren. Der erste Abgleich respektiert nun den bestehenden `touched`-Schutz. Deterministischer Test vorher fehlgeschlagen, danach bestanden; zehn Firefox-Wiederholungen und 24 URL-Fälle in drei Browsern ohne Retries bestanden. Siehe `docs/evidence/wizard-initial-navigation-2026-11-29.md`.
- Der PDF-Busytext konnte den Header höher machen. Die sichtbare Beschriftung bleibt nun stabil, der zugängliche Busyhinweis bleibt erhalten. Ein Positionsschutz korrigiert außerdem exportbedingte Fokus-/Scroll-Anchoring-Effekte, ohne zwischenzeitliche Nutzerinteraktionen zu überschreiben. Vier gezielte Regressionstests decken unmittelbare/verzögerte Positionsänderung und Nutzerinteraktion ab. Der folgende Trace-Abgleich isoliert zusätzlich die Verschiebung vor dem Klick; die Positionsprüfung misst nun atomar mit dem Klick.
- Offline-Reloadtests warten jetzt auf den tatsächlich geschriebenen IndexedDB-Payload statt auf eine möglicherweise noch zum vorherigen Schreibvorgang gehörige Statusanzeige.
- Linux-WebKit ersetzt bei vorgeschlagenen Downloadnamen Leerzeichen durch Unterstriche. Dateinamentests erwarten auf genau dieser Plattform den beobachteten Namen; Inhalt, Endung, PDF-Signatur und Exportzeitbudget bleiben unverändert geprüft.
- CodeQL-Prüfroutinen korrigiert; Node-Testtypen explizit deklariert. Vollständige Prüfung nach `npm ci --ignore-scripts` bestanden. Abschließende CI- und Stage-Browsernachweise werden im PR #91 verlinkt; frühere fehlgeschlagene Läufe sind keine Abnahme.


### Autosave-Abbruch und exakte Positionsmessung

Der letzte Linux-WebKit-Trace zeigte einen Autosave-Abbruch (`transaction.error === null`) zwischen Baseline-Messung und PDF-Klick. Die eingeblendete Fehler-/Backup-Aktion verschob die Seite vor Beginn des Exports. Baseline und Klick werden nun im selben Browser-Task erfasst; die strikte Positionsprüfung bleibt erhalten. Zusätzlich muss das Beispiel mit seinen drei Bild-Blobs tatsächlich in IndexedDB stehen, bevor die Exportpositionsmessung beginnt.

Autosave wiederholt genau einmal ausschließlich `null`-/`AbortError`-Abbrüche innerhalb derselben Schreibwarteschlange. Neue Eingaben oder Reset verhindern veraltete Wiederholungen; dauerhafte Fehler bleiben sichtbar und ungespeichert. Quota-/Clone-/sonstige Fehler werden nicht wiederholt. Der Status zeigt bereits während des Debounce ausstehendes Speichern an. 15 Persistenztests prüfen diese Fälle einschließlich Reihenfolge; insgesamt 218 Unit-/Komponententests und 30 Domain-Tests bestanden. Die Wiederholung ist eine begrenzte Robustheitsmaßnahme; die zusätzlich isolierte Blob-Grenze des Testkontexts wird dadurch nicht repariert. Native Safari-/Geräteprüfungen bleiben offen.


### Verzögerter Fokus und WebKit-Testprofil

Eine während des Lazy-Loads beobachtete DOM-Änderung konnte dem inzwischen geöffneten Dateimenü den Fokus entziehen. Die verzögerte Überschriftenfokussierung wird jetzt durch neue Zeiger-, Tastatur- oder Fokusinteraktion beendet. Vier Regressionstests prüfen regulären Navigationsfokus, geöffnetes Menü, Escape-Rückweg und assistive Fokusbewegung.

Die verpflichtende Prüfung gespeicherter Bilder isolierte eine Grenze des flüchtigen Playwright-WebKit-Kontexts: Selbst ein neu erzeugter Blob scheitert dort mit `UnknownError: Error preparing Blob/File data to be stored in object store`, Text und ArrayBuffer funktionieren. Ein frisches persistentes Profil derselben Engine speichert mit unveränderter App alle drei Bilder. Deshalb verwenden nur die sechs WebKit-Exportpositionsfälle jeweils ein eigenes temporäres persistentes Profil; alle Speicher-, Fokus-, Scroll- und Verlaufsprüfungen bleiben erhalten. Profile werden anschließend entfernt; ein kontrollierter Fehler bestätigte Trace und Screenshot. Lokale 18/18 Exportpositionsfälle bestanden ohne Retry. Belege und Grenzen: [WebKit-Blob-Kontext](evidence/webkit-blob-context-2026-11-29.json). Keine Änderung am App-Datei-/Speicherschema und keine daraus abgeleitete native Safari-Freigabe.

Der vollständige Browserlauf und die Linux-CI für diesen Kandidaten werden nach Abschluss im PR #91 und in den zugehörigen Issues dokumentiert.
