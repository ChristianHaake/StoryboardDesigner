# Manuelles Prüfprotokoll Barrierefreiheit

Automatisierte axe- und Browserprüfungen ersetzen keine Prüfung mit assistiver Technik. Für jeden Durchlauf Datum, Gerät, Betriebssystem, Browser, assistive Technik, prüfende Person, Ergebnis und Fund-Issue eintragen.

| Szenario | macOS Safari + VoiceOver | iPadOS Safari + VoiceOver | Windows + NVDA |
| --- | --- | --- | --- |
| Start: Kategorien und Formatkarten ansagen | offen | offen | offen |
| Einrichten: Pflichtfeld und Formatwechsel | offen | offen | offen |
| Editor: Szene, Bild, Alt-Text und Feldkonfiguration | offen | offen | offen |
| Szenen per Tastatur verschieben | offen | offen | offen |
| Prüfen: Lücken, Bearbeiten-Sprung und Fokus | offen | offen | offen |
| Export: Datei, PDF und Druck | offen | offen | offen |
| Präsentation: Navigation, Vollbild und Notizen | offen | offen | offen |
| Dialoge und Datei-Menü | offen | offen | offen |
| Sprachwechsel: Ansage und `lang` | offen | offen | offen |
| 200 %/400 % Zoom, hoher Kontrast, reduzierte Bewegung | offen | offen | offen |

Zusätzlich auf dem verwalteten iPad prüfen: Foto aufnehmen/auswählen trotz `Permissions-Policy: camera=()`, HEIC/JPEG/PNG, `.storyboard` speichern und laden, PDF öffnen, nativen Druck, Offline-Neuladen und Service-Worker-Update mit ungespeicherten Änderungen. Die Nutzerentscheidung verschiebt physische Geräteprüfungen bis nach der Produktionsbereitstellung; die Ergebnisse dürfen davor nicht als bestanden markiert werden.

Am 13.11.2026 meldete der Nutzer einen erfolgreichen VoiceOver-Durchlauf in beiden Apps. Einzelne Szenarien, Systemversionen und Geräte wurden dabei nicht protokolliert. Für diesen Release bleibt daher der tabellarische Durchlauf offen.
