# Architektur

Technischer Überblick für Entwickler:innen. Stand der Redesign-Arbeiten für Version 2.0.
Detailplanung: [Codingplan.md](planning/Codingplan.md) (Architektur-Soll), [UIX-Codingplan.md](planning/UIX-Codingplan.md) (UI-Konzept), [Sprint-Planung.md](planning/Sprint-Planung.md) (Roadmap).

## Kontext und Ziele

Storyboard-Editor für Lernende an Schulen. Harte Anforderungen:

- **Kein Backend für Projektinhalte** — keine Accounts oder Inhaltsübertragung, ausgeliefert über Cloudflare Workers Static Assets. Cloudflare Web Analytics verarbeitet technische Nutzungsdaten; der tatsächliche Beacon-Datenfluss ist auf Stage zu prüfen.
- **Schul-Tablets** als primäre Zielgeräte (iPad Safari, Touch, geteilte Geräte, häufige Unterbrechungen).
- **Datei-basierter Austausch** — Projekte als portable `.storyboard`-Datei, PDF über den Browser.

## Stack

Vite · React 19 · TypeScript (strict) · Tailwind CSS 4 · Zustand 5 · @dnd-kit · idb-keyval · fflate · file-saver · react-markdown · react-router-dom · i18next · react-i18next · i18next-browser-languagedetector · jspdf + html-to-image (lazy, PDF-Export) · Vitest

## Datenfluss

```text
        Eingabe (controlled inputs)
                 │
                 ▼
   useStoryboardStore (Zustand)          ← einzige Quelle der Wahrheit
   metaData · prePlanning · fieldDefinitions · scenes[]
   touched · hasContent · lastDeleted
                 │
    ┌────────────┼──────────────────────┐
    │ subscribe  │ selectProject()      │
    ▼            ▼                      ▼
 React-UI   Autosave (debounced 1 s)  zipHandler
 (Editor)   → IndexedDB               → .storyboard (ZIP:
             'currentProject'           data.json + images/)
                 │
                 ▼ App-Start
            Restore (nur wenn !touched)
```

- **`selectProject(state)`** serialisiert den Store als `StoryboardProject` — dieselbe Struktur landet im Autosave und als `data.json` im ZIP.
- **`decodeProject(raw)`** ist der gemeinsame Validierungs- und Migrationspfad für ZIP und IndexedDB. Versionen 1.0–1.7 werden gelesen; künftige Minor- und Major-Versionen werden abgewiesen. Alte Kamera-, Dialog- und Musikfelder werden in sichtbare Szenenfelder überführt.
- **Dokument:** `StoryboardDocument` rendert für PDF und Druck eine eigene, schreibgeschützte Ansicht. `useDocumentActions` mountet sie nur für die Aktion; Wizard-Schritt und URL bleiben unverändert. Bild-Decoding wird vor dem Export abgewartet.
- **Format- und Detailmatrix:** `FORMAT_SPECS` in `formatConfig.ts` ist die einzige Quelle für die Feld-Zuordnung pro Produktart: Bildfeld, Beschriftung der Kernfelder, eingebaute Detailfelder mit Mindeststufe und Format-Presets. Editor, Präsentation, Prüfung und Vorlagen lesen nur dort. `customFields.ts` leitet daraus Preset-Lookups und Limits ab. Gegen `MAX_CUSTOM_FIELDS` und bei Label-Dubletten zählen nur aktive Felder (Nutzerfelder und Presets des aktuellen Formats); Presets anderer Formate und ausgemusterte Presets bleiben als Daten erhalten, sind ausgeblendet und belegen weder Platz noch Labelnamen.
- **Autosave** ([src/shared/utils/persistence.ts](../src/shared/utils/persistence.ts)): debounced, Sequenz-Guard verhindert, dass ein noch laufender älterer Save das `pending`-Flag löscht. `pending` speist die `beforeunload`-Warnung.
- **Restore-Guard:** `touched` wird von jeder mutierenden Store-Aktion gesetzt. Der asynchrone Restore beim App-Start schreibt nur in einen unberührten Store.

## Wizard-URLs

Der Wizard-Schritt (`activeStep`) bleibt im Store; `WizardUrlSync` spiegelt ihn
in die URL: `/` (Format), `/setup`, `/editor`, `/review`, `/export` (Pfade in
`wizardPaths.ts`). Ein Schrittwechsel erzeugt einen Verlaufseintrag, Zurück und
Vorwärts im Browser wechseln den Schritt, Reload und Lesezeichen behalten ihn.
Die URL wird erst nach dem Autosave-Check (`isReady`) ausgewertet und auf
erreichbare Schritte begrenzt (`clampStep`: ohne Projekt nur Start, ohne
Projektnamen nur bis Einrichten). PDF und Druck benötigen keinen Schrittwechsel.
Der Router übernimmt Navigationen verzögert; eigene, noch ausstehende Ziele werden in `requested` vermerkt, damit eine verspätet eintreffende Navigation nicht als Zurück-Klick gelesen wird. `/play` und die Inhaltsseiten werden nicht synchronisiert; Rückwege dorthin
führen in den aktuellen Wizard-Schritt zurück.

## Mehrsprachigkeit

i18next-Singleton, Initialisierung synchron vor dem ersten React-Render (`src/app/main.tsx`). Browser-Sprache via `i18next-browser-languagedetector` (Reihenfolge: `localStorage` → `navigator`), Fallback Deutsch.

- Namespaces: `common`, `brand`, `hero`, `language`, `topbar`, `editor`, `format`, `presets`, `scene`, `dnd`, `fieldConfig`, `notifications`, `markdown`, `footer`, `fields`, `errors`
- Außerhalb von React-Komponenten: `i18n.t()` direkt (Store-Aktionen, Utils).
- Typsicherheit: Die deutsche Referenz in `src/shared/i18n/de.ts` definiert die Schlüsselstruktur für EN, ES, FR und NL.
- Test: `src/shared/i18n/i18n.test.ts` prüft Schlüssel, leere Strings und Platzhalter. Fachlogik in `src/domain/` importiert keine UI-Übersetzung; Fehlercodes werden an der UI-Grenze übersetzt.

## Komponenten

```text
App ─ Autosave-Wiring (Effect), beforeunload, html-lang + document.title (i18n)
├── TopBar            kompakter Creator-Header (sticky, print:hidden)
│   ├── BrandLogo     Marken-Logo und Name
│   ├── StatusPill    „Inhalte bleiben lokal"-Pill; SaveIndicator für Autosave
│   ├── LanguageToggle kompakte Flaggenwahl mit zugänglichen Sprachnamen
│   └── InfoMenu      Hilfe, Inhalte, Rechtliches, Tastaturkürzel, Kommentare, Anzeige
├── InfoBanner        Amber-Bildungshinweis (print:hidden)
├── HeroIntro         Kicker + Headline + Subline (print:hidden)
├── EditorView        A4-Arbeitsfläche; DndContext + SortableContext
│   ├── A4Page        Weißes „Papier", Print-Reset (src/shared/ui)
│   ├── (Metadaten + Planung: controlled inputs, AutoResizeTextarea)
│   ├── FieldConfigDialog Projektweite Zusatzfelder und Formatvorlagen
│   └── SceneCard[]   useSortable; Bild-Upload,
│                     Kernfelder, Zusatzfelder, Hover-/Touch-Aktionen
├── StoryboardDocument  temporäre reine Dokumentansicht für PDF/Druck
├── Notifications     Importfehler und Rückgängig für Szenen-Löschung
├── ActionBar         Projekt-, Verlaufs- und Exportaktionen unter dem Arbeitsbereich
└── Footer            haak3 + lokale Verarbeitung + Unterstützen + Weitere Apps + GitHub (print:hidden)
```

## Schichten und gemeinsame UI

`src/domain/` enthält Fachtypen, Codec, Formatregeln und Historie. Die Schicht
importiert weder React noch Store, DOM oder Übersetzungen. Fehler erscheinen
dort als stabile Codes; `src/shared/i18n/translateDomain.ts` und der
Import-Handler übersetzen sie erst an der App-Grenze. ESLint sperrt Importe
aus App-, Feature- und Shared-Schichten in die Domain. Die Dokumentaktionen
und der Feldkonfigurationsdialog liegen in ihren Features; `A4Page` liegt als
zustandsfreie Komponente in `src/shared/ui`. Der gemeinsame Zustand liegt in
`src/shared/store`: App-Shell und Features abonnieren denselben Zustand, ohne
die App-Schicht zu importieren. ESLint untersagt App-Importe aus Features und
Shared-Code sowie Feature-Importe aus Shared-Code. Store-Slices hängen nur von
Domain-Regeln und gemeinsamen Übersetzungs-/ID-Hilfen ab.

Die bytegetreue Creator-Referenz unter `src/creator/` liefert Header, Footer,
Sprachwahl, Dialog und Status. App-Adapter verbinden sie mit Router, Store,
Übersetzungen und Original-Logo. `creator-source.lock.json` hält den geprüften
Quellcommit und Zielprüfsummen fest. Das lokale `@haak3/ui`-Paket ist abgelöst.
Fachtypen, Persistenz, Dokumentrenderer und Betriebsangaben bleiben app-spezifisch.

## Design-System (SMC-Familie)

Storyboard-Creator folgt dem orangefarbenen Familienprofil des
haak3-Standards 1.1.0-draft. Originale Logoassets behalten ihre Farben.

| Token         | Wert                                     |
| ------------- | ---------------------------------------- |
| Aktion        | `--primary` (#b84a00), weißer Text       |
| Marke         | `--brand` (#ff9000), dunkler Text        |
| Hintergrund   | `--app-bg` (#f4f2ef)                     |
| Arbeitsfläche | Weiß, `rounded-xl`, weicher Schatten     |
| Sekundär      | `emerald-*` (lokal), `amber-*` (Hinweis) |
| Chrome        | Vollständig `print:hidden`               |

Bestehende Tailwind-Farbklassen lesen die semantisch abgebildete Rampe aus
`index.css`. Dunkel- und Kontrastmodus sowie Schriftgrößeneinstellungen
bleiben erhalten. Eigene Shellklassen verwenden die semantischen Tokens
direkt; die Creator-Komponenten werden über app-lokale Adapter eingebunden.

Die interne Route `/unterstuetzung` bietet in allen fünf Oberflächensprachen
freiwillige Unterstützung, Wartungszweck, Hilfe ohne Zahlung und einen
einfachen externen Spendenlink. Die übrigen Inhaltsseiten behalten ihre
bisherigen Sprachhinweise. Ein globaler Header bleibt auch auf Inhaltsseiten
verfügbar, dort ohne Projektaktionsleiste. Route und Rückweg erhalten den
Projektstore; Fokuswechsel berücksichtigen die eigene Wizard-Fokusführung.

## Entscheidungen und Trade-offs

| Entscheidung                                                   | Begründung                                                                                                                              | Trade-off                                                                                       |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Eigene Dokumentansicht für PDF/Druck                           | Export ist unabhängig von Editor-Mount und Wizard-Navigation                                                                            | Sichtbare Felder und Layout müssen bei Editoränderungen abgeglichen werden                      |
| PDF-Download lazy (jspdf + html-to-image) plus separater Druck | Echte `.pdf`-Datei für Download/Weitergabe; Canvas wird seitenweise als JPEG eingebettet; `window.print()` bleibt als Fallback vertraut | DOM→Bild→PDF ist Raster, kein selektierbarer Text; iPad/MDM muss separat getestet werden        |
| IndexedDB-Autosave zusätzlich zur Datei                        | Geteilte Schulgeräte, ständige Unterbrechungen                                                                                          | Autosave ist gerätegebunden — Datei bleibt das echte Backup (so auch in der Hilfe kommuniziert) |
| ZIP (`.storyboard`) als Dateiformat                            | Bilder + JSON in einer Datei, portabel, inspizierbar                                                                                    | Import validiert Schema, Anzahl sowie Einzel- und Gesamtgröße                                   |
| Object URLs statt Base64 im State                              | RAM-schonend auf Tablets                                                                                                                | Store verwaltet `createObjectURL`/`revokeObjectURL`                                             |
| Undo-Puffer (`lastDeleted`) statt Lösch-Dialog                 | Touch-Fehltipps häufig; Dialog nervt bei absichtlichem Löschen                                                                          | Nur einstufiges Undo, nur für Szenen-Löschung                                                   |
| Formatbezogene Progressive Disclosure                          | Neue Projekte starten einfach; Standard und Profi ergänzen nur relevante Felder                                                         | Lehrkräfte müssen den höheren Detailgrad bewusst öffnen                                         |
| Fremde Formatvorlagen beim Wechsel ausblenden                  | Formatwechsel bleibt nicht destruktiv; vorhandene Werte bleiben erhalten                                                                | Ausgeblendete Vorlagen sind unter „Felder konfigurieren“ als erhaltene Felder sichtbar          |
| Zusatzfelder besitzen stabile Schlüssel                        | Umbenennen erhält alle Szenenwerte                                                                                                      | Schlüssel sind technische, dauerhaft reservierte Projektbestandteile                            |
| i18next-Singleton statt React-Context                          | Nutzbar in Store-Aktionen und Utils ohne Komponenten-Kontext                                                                            | Sprache ändert sich global; kein selektives Übersetzen einzelner Teile                          |
| SMC-Chrome vollständig `print:hidden`                          | Druck zeigt nur A4-Inhalt, kein UI-Overhead                                                                                             | Markenelemente nicht im PDF sichtbar                                                            |
| Select-Feldtyp über `CustomFieldDefinition.type` (v1.3)        | Dropdowns (z. B. Kameraeinstellung) ohne Kernfeld-Umbau                                                                                 | Werte außerhalb der Optionen bleiben erhalten, sind aber nur als Altwert wählbar                |
| PDF-Export als eigener Chunk                                   | `jspdf` und `html-to-image` belasten das Start-Bundle nicht                                                                             | Exportpfad braucht Browser-Regressionstests                                                     |
| Feedback dateibasiert in `Scene.comments` (v1.4)               | Kein Backend/Accounts — Lehrkraft kommentiert die `.storyboard` und gibt sie zurück                                                     | Kein Live-Austausch; Feedback-Modus ist reine Ansicht (nicht im Projekt persistiert)            |

## Bekannte Grenzen / offene Punkte

- Drucktest auf echten Zielgeräten (iPad Safari, MDM) steht aus.
- Rechtstexte (Impressum, Datenschutz) benötigen finale Prüfung durch den Betreiber.
- ZIP-Import bleibt sicherheitsrelevant: Limits und Codec sind automatisiert getestet und müssen bei Schemaänderungen mitgepflegt werden.
- Vitest deckt Codec, Formatmatrix, i18n-Parität und zentrale Store-Übergänge ab. Playwright prüft Kernabläufe in Chromium, WebKit und Firefox; Druck und PDF auf realen Zielgeräten bleiben manuell.

## Projektformat 1.7 und Bildschirmvorschau

`metaData.customMedium` unterscheidet Video, Bild, Audio und Bühne für eigene
Ideen. Der gemeinsame Formatresolver wird von Editor, Prüfung, Präsentation
und Dokumentansicht verwendet. Ein fehlendes Medium in älteren Custom-Dateien
wird als Video migriert. Neue Custom-Projekte benötigen eine explizite Auswahl.
Die Unterstützung eines Bildes ist von seiner Pflicht getrennt; Rollenspiele
sind ohne Bild vollständig. Alte Stop-Motion-Bewegungsfelder bleiben erhalten.

Die Bildschirmvorschau rendert dieselbe schreibgeschützte Dokumentkomponente
wie PDF/Druck. Die Desktop-Split-Präferenz ist eine Browserpräferenz, kein
Projektinhalt. Inaktive Ansichten sind nicht per Tastatur erreichbar. Der
Export erhält eine getrennte Instanz und eindeutige IDs.
