# Content terminology

The German UI is the source for feature names. Keep the five content languages aligned with the actual controls and with one another. The Spanish, French and Dutch prose is a draft pending review by native speakers with classroom experience; the pages do not display that editorial status.

| Concept                | Deutsch                   | English                | Español                  | Français                     | Nederlands                |
| ---------------------- | ------------------------- | ---------------------- | ------------------------ | ---------------------------- | ------------------------- |
| App                    | Storyboard-Creator        | Storyboard-Creator     | Storyboard-Creator       | Storyboard-Creator           | Storyboard-Creator        |
| Format step            | Format                    | Format                 | Formato                  | Format                       | Formaat                   |
| Setup step             | Einrichten                | Set up                 | Configurar               | Configurer                   | Instellen                 |
| Review step            | Prüfen                    | Review                 | Revisar                  | Vérifier                     | Controleren               |
| Change format          | Format ändern             | Change format          | Cambiar formato          | Changer de format            | Formaat wijzigen          |
| Examples               | Beispiele                 | Examples               | Ejemplos                 | Exemples                     | Voorbeelden               |
| Incomplete scenes only | Nur unvollständige Szenen | Incomplete scenes only | Solo escenas incompletas | Scènes incomplètes seulement | Alleen onvolledige scènes |
| Action                 | Handlung                  | Action                 | Acción                   | Action                       | Actie                     |
| Image                  | Bild                      | Image                  | Imagen                   | Image                        | Afbeelding                |
| Comments               | Kommentare                | Comments               | Comentarios              | Commentaires                 | Opmerkingen               |
| Feedback PDF           | Feedback als PDF          | Feedback PDF           | PDF con comentarios      | PDF avec commentaires        | Pdf met opmerkingen       |
| Print feedback         | Feedback drucken          | Print feedback         | Imprimir comentarios     | Imprimer les commentaires    | Opmerkingen afdrukken     |
| Advanced detail level  | Profi                     | Advanced               | Avanzado                 | Avancé                       | Gevorderd                 |

## Editorial checks

- There are five wizard steps and ten selectable formats. Keep the format names synchronized with `src/domain/formatConfig.ts` and the UI locale files.
- Review completeness requires an image where the format uses images, an action, and text where the format requires it. Text is optional for stop motion; audio formats do not require an image.
- Ordinary PDF export and printing omit comments. The feedback actions include comments.
- Projects remain on the device and can be saved as `.storyboard` files. Do not describe the automatic browser copy as a portable backup.
- Legal pages and legal wording need a separate operator review; this glossary does not translate legal text.

## Release checks still open

- The German `/agb` page is a factual draft. The operator must review its wording and decide whether it should be published as terms before release. In German law, AGB are pre-formulated contractual terms ([BGB § 305](https://www.gesetze-im-internet.de/bgb/__305.html)); this page does not claim legal compliance or establish that a contract exists.
- Check the HEIC conversion hint on a physical iPad and Safari. The upload accepts PNG and JPEG; the hint only suggests converting an HEIC photo to JPG when necessary.
