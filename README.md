# Storyboard-Creator

🌍 **Live-App:** [sbc.haak3.de](https://sbc.haak3.de)

Eine rein clientseitige Web-App für Lernende zum Planen von Storyboards für Film, Foto, Audio und Bühne (Kurzfilm, Erklärvideo, Fotostory, Hörspiel, Podcast, Stop-Motion, Comic, Social-Media-Clip, Rollenspiel und eigene Idee). Projekte werden lokal als `.storyboard`-Datei (ZIP mit `data.json` und Bildern) gespeichert. Es gibt keine Accounts und kein Backend für Projektinhalte. Cloudflare erhält technische Verbindungs- und Web-Analytics-Daten; Projektinhalte sollen nicht übertragen werden. Die Einbindung und Datenschutzhinweise benötigen vor Produktion eine Stage- und Betreiberprüfung.

## ✨ Features

- **Reduzierter Einstieg:** Formate sind nach Video, Bild, Audio und Bühne gruppiert. Neue Projekte starten mit „Einfach“; Standard und Profi liegen unter „Weitere Details“.
- **Formatbezogene Felder:** Jede Produktart zeigt nur passende Szenenfelder. Technische Kamera- und Materialangaben erscheinen erst in den dafür vorgesehenen Detailstufen.
- **Lehrkräfte-Ansicht:** Spezielle Informationsseite mit didaktischen Hinweisen und Einsatzszenarien für den Unterricht.
- **Offline-First & Autosave:** IndexedDB-basiertes automatisches Speichern und vollständige Offline-Nutzbarkeit nach dem ersten Laden.
- **Mehrsprachigkeit:** Unterstützt Deutsch, Englisch, Spanisch, Französisch und Niederländisch (automatische Browser-Erkennung mit Fallback auf Deutsch). Die Rechtstext-Übersetzungen sind ungeprüfte Entwürfe.
- **Gemeinsame App-Shell:** Orange Aktionsfarben, eigenes Logo, kompakte Sprachwahl mit Flaggen und zugänglichen Sprachnamen. Hilfe, Rechtliches, Tastaturkürzel und Kommentaransicht liegen im Kopfmenü. Der Footer zeigt haak3, lokale Verarbeitung, „Unterstützen“, „Weitere Apps“ und GitHub. Projektinhalte bleiben beim Seiten- und Sprachwechsel erhalten.
- **Exportmöglichkeiten:** Lokaler PDF-Export, Export als ZIP (`.storyboard`) zum Teilen und ein nativer Druckpfad.
- **Undo/Redo & Feedback-Modus:** Nachvollziehbare Änderungshistorie und ein dedizierter Modus für Kommentare an einzelnen Szenen.

## 🛠 Tech-Stack

- **Build & Framework:** Vite, React 19, TypeScript (strict)
- **Styling:** Tailwind CSS v4
- **State Management:** Zustand 5
- **Drag & Drop:** @dnd-kit
- **Dateiformat & Export:** fflate, file-saver, html-to-image, jsPDF
- **Speicherung:** idb-keyval (IndexedDB)
- **I18n:** i18next, react-i18next

## 🚀 Lokales Setup

Voraussetzung: Node.js ≥ 22.12 (gepinnt in `.node-version`).

```bash
npm ci --ignore-scripts
npm run dev      # Dev-Server (Vite)
npm run build    # Produktions-Build nach dist/
npm run preview  # Produktions-Build lokal testen
npm test         # Automatisierte Tests (vitest)
npm run test:e2e # Browser-Regression in Chromium, WebKit und Firefox
PLAYWRIGHT_BASE_URL=https://stage-storyboardcreator.notionsworker.workers.dev npm run test:e2e # Gegen Stage statt lokalen Previewserver
npm run test:coverage # Domain-/Store-Abdeckung
npm run verify  # Vollständige statische CI-Prüfung
npm run verify:live -- https://example.test --stage # Explizite Stage-Adresse einsetzen
npm run typecheck
npm run lint     # ESLint
npm run format   # Prettier
```

## Creator-Referenz und Version 2.0

Header, Footer, Sprachwahl, Bestätigungsdialog und Status nutzen die geprüfte
Creator-Quellcodeverteilung aus Agent-Memory. `creator-source.lock.json`
nennt Quellcommit und Prüfsummen. `npm run creator:check` prüft die Integrität;
der App-Build benötigt keinen Zugriff auf Agent-Memory. Die übernommenen Dateien
werden bytegetreu erhalten; Anpassungen gehören in die App-Adapter.

App-Version 2.0.0 und Projektformat 1.7 sind unabhängig. Ältere Projekte
(1.0–1.6) werden migriert. Bei „Eigene Idee“ legt das Medium die passenden
Felder fest. Alte Custom-Projekte bleiben Video-Projekte. Formatwechsel erhalten
ausgeblendete Angaben und Bilder. Die Bildschirmvorschau teilt den Zustand mit
PDF und Druck. PDF-Downloads sind weiterhin gerastert, nicht als barrierefreie
getaggte PDFs ausgewiesen.

`npm run build:recovery` baut einen kompatiblen Rückkehr-Kandidaten mit
Einzelansicht und Projektformat 1.7. `npm run verify:recovery` prüft den
Dateiaustausch zwischen beiden lokalen Builds; eine Produktionsfreigabe ist
damit nicht verbunden.

Release-Nachweise und offene Freigaben: [2.0-Abnahme](docs/release-2.0.md).
Aktueller Vorgaben-/Issue-Abgleich: [Stage-Audit](docs/stage-redesign-audit.md).
Redesign testen: [Stage](https://stage-storyboardcreator.notionsworker.workers.dev).

## ☁️ CI & Deployment

Das Deployment erfolgt auf **Cloudflare** (Workers-Flow, statische Assets):

1. **Infrastruktur:** Serviert `dist/` mit SPA-Fallback (`not_found_handling: single-page-application`) via `wrangler.jsonc`.
2. **CI-Workflow:** GitHub Actions (`ci.yml`) prüft bei jedem Push und Pull Request Typen, Linting und Tests.
3. **Deployment:** Ein Push/Merge in den `main`-Branch löst das Cloudflare-Deployment automatisch aus.

_Hinweis: Vor Veröffentlichung müssen die Rechtstexte durch den Betreiber geprüft und der Stage-Stand funktional abgenommen werden. Die Prüfung auf physischen Smartphones und verwalteten iPads wurde auf nach der Produktionsbereitstellung verschoben; ihr Ergebnis bleibt bis dahin offen._

## 📚 Dokumentation

- [docs/architecture.md](docs/architecture.md) — technischer Überblick (Datenfluss, Architektur-Entscheidungen)
- [docs/ui-overhaul.md](docs/ui-overhaul.md) — UI-Migration, Prüfumfang und offene Freigaben
- [docs/standard-conformance.md](docs/standard-conformance.md) — haak3-Standard-Konformität und Ausnahmen
- [docs/review-checklist.md](docs/review-checklist.md) — Release-Review-Checkliste
- [CHANGELOG.md](CHANGELOG.md) — Änderungshistorie und Release-Notes

Historische Planungsdokumente (Sprints, UI-Konzepte) befinden sich zur Nachvollziehbarkeit im Ordner [`docs/planning/`](docs/planning/).

## ⚖️ Lizenz

GPL-3.0-only — siehe [LICENSE](LICENSE).
Diese App folgt dem [haak3 Web App Standard](https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps). Das private Repository erfordert Zugriffsberechtigung. Agenten-Vorgaben stehen in [AGENTS.md](AGENTS.md).

Aktualisierung der technischen Restarbeiten und konkreten manuellen Freigaben: [Technischer Abschluss 29.11.2026](docs/technical-completion-2026-11-29.md).
