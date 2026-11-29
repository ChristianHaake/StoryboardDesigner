# Dokument- und Rendernachweise · 29. November 2026

## PDF-Vergleich

Die drei gespeicherten `.storyboard`-Dateien wurden unverändert in beiden Builds
importiert und als PDF heruntergeladen. Chromium, deutsche Browsersprache,
Standarddarstellung. `before` bezeichnet den vorherigen Audit-Stage-Build
`20df7c52-99be-4399-89bc-f577543abc92`; `after` den lokalen Integrationsbuild
mit der Fokuskorrektur in `useDocumentActions`. Dies ist ausdrücklich kein
Vergleich mit der historischen, vor dem Redesign verwendeten Editor-Druckansicht.
Der finale Commit und Stage-Bezug werden im übergeordneten Releaseprotokoll festgehalten.

| Projekt              | Vorher    | Nachher   | Inhalt / Umbrüche                    |
| -------------------- | --------- | --------- | ------------------------------------ |
| Bild / Fotostory     | 2 Seiten  | 2 Seiten  | Identische eingebettete Seitenraster |
| Audio / Podcast      | 2 Seiten  | 2 Seiten  | Identische eingebettete Seitenraster |
| Langtext / Fotostory | 10 Seiten | 10 Seiten | Identische eingebettete Seitenraster |

`results.json` enthält Dateigrößen, vollständige PDF-Prüfsummen und SHA-256-Werte
aller eingebetteten Seitenbilder. Die Bildstreams stimmen je Paar bytegenau
überein. PDF-Metadaten (Erstellungszeit/ID) unterscheiden sich. Die PDFs sowie
identischen Eingabeprojekte sind hier dauerhaft versionierbar abgelegt.
Eine visuelle Freigabe langer Texte durch den Nutzer bleibt möglich; die
Rastergleichheit belegt den unveränderten Inhalt und die Umbrüche zwischen
diesen beiden Auditständen, keine Barrierefreiheit getaggter PDFs.

## Gerenderte Feldparität

`src/features/document/DocumentFieldParity.test.tsx`: 39 Fälle, bestanden.
Neun feste Formate plus vier Medien für „Eigene Idee“, jeweils Einfach,
Standard und Profi. Der Test rendert die echte Dokumentkomponente, vergleicht
alle gerenderten Feldwerte mit den Formatverträgen und prüft Bilder,
ausgeblendete/fremde Presets, Nutzerfelder, ausgeschlossene Kommentare und
fehlende Bearbeitungscontrols. Das ergänzt die reine Konfigurationsmatrix.

## React Profiler

`src/features/editor/SceneCard.profiler.test.tsx`: 50 echte SceneCards unter
DndContext/SortableContext, jeweils von React.Profiler gemessen. Nach dem
Mount werden die Commitzähler zurückgesetzt. Drei aufeinanderfolgende
Texteingaben in Szene 26 erzeugen exakt drei Commits für diese Karte;
alle anderen 49 Karten bleiben bei null. Der Test läuft mit dem React-
Entwicklungsbuild in jsdom, nicht als behauptete Produktions-Zeitmessung.
Gemessen wird die tatsächliche Commitzahl der Komponenten, nicht nur die
Dauer einer Eingabe. Die umgebende App-Shell ist nicht Teil dieser Messung.

## Fokus und Scrollposition

`tests/e2e/document_position.spec.ts` prüft PDF und Druck aus Editor, Prüfen
und Export mit Fokus auf dem auslösenden Button, Fenster-/Bereichsscroll,
URL und Verlauf. PDF wird tatsächlich heruntergeladen. Für Druck wird der
native Dialog durch einen Stub mit beforeprint/afterprint ersetzt; native
Druckdialoge und MDM-Geräte bleiben manuell zu prüfen. Alle 18 Kombinationen
(2 Aktionen × 3 Schritte × Chromium/WebKit/Firefox) bestanden am 29. November
2026 nach der Fokuskorrektur.

Der neue Test fand einen echten Fehler: Der deaktivierte PDF-Button verlor
während des Exports den Fokus in allen drei Browserengines. Nach Abschluss
wird der ursprüngliche Trigger ohne Scrollsprung fokussiert, sofern der
Nutzer den Fokus inzwischen nicht auf ein anderes Element gesetzt hat.
