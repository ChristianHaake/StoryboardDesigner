# Fachliche Formatprüfung — Umsetzung für 2.0

Die im Entwicklungsplan freigegebenen Entscheidungen sind umgesetzt. Die [generierte Matrix](format-matrix.md) dokumentiert sichtbare Felder und Pflichtangaben für zehn Formate und die vier Medien von „Eigene Idee“. `resolveFormatSpec` ist die gemeinsame Quelle für Editor, Prüfung, Präsentation und Dokument.

| Format | Umgesetzte Entscheidung |
| --- | --- |
| Kurzfilm | Bild, Handlung und Sprechtext; Kameraangaben auf Profi. |
| Erklärvideo | Bild und Voiceover; optionale Kameraeinstellung und Bewegung auf Profi. |
| Fotostory | Bild, Dialog/Sprechblasen; Bildausschnitt ab Standard. |
| Hörspiel | Kein Bild; Dialog und Geräusche; „Geräuschquellen / Material“ auf Profi. |
| Podcast | Kein Bild; Thema und Sprechertext; „Aufnahmebedarf“ auf Profi. |
| Stop-Motion | Bild und Handlung erforderlich, Text optional; Kameraposition/Stabilität auf Profi. Alte Kamerabewegungswerte bleiben getrennt erhalten. |
| Comic | Bild, Sprechblasen und Bildausschnitt; historische Caption-Daten bleiben erhalten. |
| Social-Media-Clip | Hook optional ab Standard, mit echtem Beispiel im Hilfstext; Kameraangaben auf Profi. |
| Rollenspiel | Bühnenhandlung und Dialog; Bild optional. |
| Eigene Idee | Explizite Auswahl Video, Bild, Audio oder Bühne. Feldbasis entspricht Kurzfilm, Fotostory, Podcast oder Rollenspiel. Video behält die bisherigen Custom-Preset-Schlüssel. |

## Beispiele

Alle zehn Formate besitzen drei zusammenhängende, lokalisierte Szenen zum Thema Regenwasser im Schulgarten. Die Szenen enthalten tatsächliche Handlung und Dialog bzw. Sprechertext. Die visuellen Beispiele laden eigene, lokal gebündelte PNG-Skizzen; Audio- und Bühnenbeispiele benötigen kein Bild. Die Beispiele ersetzen vorhandene Arbeit erst nach Bestätigung und vollständig erfolgreichem Laden. Die Originalillustrationen stehen unter derselben Lizenz wie die App.

## Datenvertrag

Projektformat 1.7 ergänzt `metaData.customMedium`. Versionen 1.0–1.6 erhalten für alte Custom-Projekte den Standard Video. Ein unvollständiges neues Custom-Projekt bleibt unvollständig und kehrt vor Editorzugriff zur Medienauswahl zurück. Unbekannte Medienwerte werden zurückgewiesen. Format- und Medienwechsel erhalten ausgeblendete Felder, Bilder und Kommentare.

## Prüfungen und Grenzen

Automatisierte Prüfungen decken Formatmatrix, Status, Presets, Medienwechsel, Versionsmigration und Beispielstruktur ab. Der integrierte Release benötigt weiterhin Browser-, Dokument- und Betreiberabnahme. Die sprachliche Prüfung der Übersetzungen ersetzt diese Tests nicht.
