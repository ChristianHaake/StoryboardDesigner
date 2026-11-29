# Initiale Wizard-Navigation: behobene Race Condition

Der GitHub-CI-Lauf auf `2ecf234` zeigte einen Firefox-Flake im Test
„Custom Fields Management“: Nach Formatwahl, Projektnamen und „Zum Editor“
war wieder die Startseite sichtbar. Der Retry bestand; die Flake-Prüfung hat
den Job richtigerweise abgewiesen.

## Ursache und Änderung

Die Oberfläche nimmt Eingaben bereits vor Abschluss des initialen asynchronen
IndexedDB-Lesevorgangs an. `WizardUrlSync` wartete auf `isReady`, behandelte dann
aber die ursprüngliche URL `/` immer als maßgeblich. Damit konnte die erste
Synchronisierung den inzwischen vom Nutzer erreichten Editor durch den
Startschritt ersetzen. Der bestehende Autosave-Restore schützt bearbeitete
Projekte bereits über `touched`; die initiale URL-Synchronisierung beachtet
jetzt dieselbe Grenze. Unberührte wiederhergestellte Projekte folgen weiterhin
der aufgerufenen URL. Die Behandlung späterer Zurück-/Vorwärtsnavigationen
bleibt unverändert.

## Nachweise

- Deterministischer Komponententest: Formatwahl, Name und Editor-Schritt bei
  `isReady=false`, danach Abschluss des initialen Lesevorgangs. Vor der Änderung
  reproduzierbar rot (`start` statt `editor`), danach grün.
- Zweiter Komponententest: Unberührter Restore mit `/review` behält den
  angeforderten Prüfschritt. Beide Tests bestanden.
- Typprüfung und ESLint für die geänderten Dateien bestanden.
- Firefox: ursprünglicher Custom-Fields-Ablauf zehnmal ausgeführt, 10/10
  bestanden, ohne Retries (36,5 Sekunden).
- Wizard-URL-Regression: Chromium/WebKit/Firefox, 24/24 bestanden, ohne Retries
  (16,7 Sekunden); umfasst Schritte, Verlauf, Reload, Inhaltsseiten und Druck.

Die Änderung fügt keine Wartezeiten oder Wiederholungen in den betroffenen
Nutzerablauf ein. Der neue Build muss zusätzlich durch den vollständigen
Stage-/CI-Lauf geprüft werden.
