# Issue #60: Schichtgrenzen und Import-Sprache

Prüfstand: Integrationsarbeitskopie vom 29. November 2026. Der genaue Commit und
das Deployment werden im Release-Nachweis verknüpft.

## Änderung

Der gemeinsame Zustand ist von `src/app/store` nach `src/shared/store` verlegt.
Alle Verbraucher verwenden denselben Zustand; Datenmodell, Autosave-Schlüssel,
Store-Aktionen und Projektformat bleiben unverändert. Es gibt keinen Rückimport
in die App-Schicht und keinen zweiten Store. App und Features komponieren den
Shared-Zustand; Domain-Code bleibt unabhängig von Zustand, React und i18next.

ESLint verbietet App-Importe in Features und Shared sowie Feature-Importe in
Shared. Ein direkter ESLint-Probelauf mit einem absichtlich verbotenen
`../../app/App`-Import wurde für beide Schichten korrekt abgewiesen. Die
bisherige dokumentierte Feature→App-Ausnahme ist damit aufgehoben.

Die Schwesterprojekte wurden auf gleichartige State-Strukturen geprüft:
SocialMediaCreator nutzt React-State an der App-Grenze; Feedbackbogen-Generator
hat eine andere Zustandsstruktur. Eine neue State-Bibliothek oder ein paralleler
Context ist hier nicht nötig; der bestehende Zustand-Store bleibt erhalten.

## Nachweise

- `npm run lint`: bestanden, keine Warnungen.
- `npm run test:domain`: 30/30 bestanden, isolierte Node-Domainkonfiguration.
- `npx vitest run src/shared/store`: 21/21 bestanden.
- `tests/e2e/import_language.spec.ts`: Chromium, WebKit und Firefox 3/3 bestanden.
  Je Browser: Deutsch→Englisch, unmittelbar beschädigtes `data.json` in einer
  gültigen ZIP importieren, englischen Fehler prüfen; anschließend zurück nach
  Deutsch und denselben beschädigten Import mit deutschem Fehler prüfen.
- Der Browserlauf nutzte einen aktuellen lokalen Vite-Produktionsbuild.
  Er ist kein Nachweis für einen späteren, abweichenden Stage-Stand.

Die globale Typprüfung und vollständige Release-Prüfung werden nach Zusammenführung
der parallel bearbeiteten Exporttests erneut ausgeführt und zentral dokumentiert.
