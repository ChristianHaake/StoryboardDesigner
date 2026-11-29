# Formatmatrix

Generiert aus `src/domain/formatConfig.ts`. Kernfelder `action` und `text` sind in jeder Stufe sichtbar. Die Pflichtangaben gelten für den Status „vollständig“.

| Format | Bildfeld | Pflichtangaben | Einfach | Standard | Profi |
| --- | --- | --- | --- | --- | --- |
| shortFilm | ja | Bild, Handlung, Text | — | soundEffects, location | soundEffects, location, materials, preset:shortFilm:shot-size, preset:shortFilm:camera-movement |
| explainerVideo | ja | Bild, Handlung, Text | — | soundEffects, location | soundEffects, location, materials, preset:explainerVideo:shot-size, preset:explainerVideo:camera-movement |
| socialMediaClip | ja | Bild, Handlung, Text | — | soundEffects, location, preset:socialMediaClip:hook, preset:socialMediaClip:format | soundEffects, location, materials, preset:socialMediaClip:hook, preset:socialMediaClip:format, preset:socialMediaClip:shot-size, preset:socialMediaClip:camera-movement |
| stopMotion | ja | Bild, Handlung | — | soundEffects, location, preset:stopMotion:frames | soundEffects, location, materials, preset:stopMotion:camera-stability, preset:stopMotion:frames, preset:stopMotion:shot-size |
| custom | ja | Bild, Handlung, Text | — | soundEffects, location | soundEffects, location, materials, preset:custom:shot-size, preset:custom:camera-movement |
| fotostory | ja | Bild, Handlung, Text | — | location, preset:fotostory:framing | location, materials, preset:fotostory:framing |
| comic | ja | Bild, Handlung, Text | — | location, preset:comic:framing | location, materials, preset:comic:framing |
| podcast | nein | Handlung, Text | — | soundEffects | soundEffects, materials |
| audioPlay | nein | Handlung, Text | — | soundEffects | soundEffects, materials |
| roleplay | ja | Handlung, Text | — | soundEffects, location | soundEffects, location, materials |
| custom:video | ja | Bild, Handlung, Text | — | soundEffects, location | soundEffects, location, materials, preset:custom:shot-size, preset:custom:camera-movement |
| custom:image | ja | Bild, Handlung, Text | — | location, preset:fotostory:framing | location, materials, preset:fotostory:framing |
| custom:audio | nein | Handlung, Text | — | soundEffects | soundEffects, materials |
| custom:stage | ja | Handlung, Text | — | soundEffects, location | soundEffects, location, materials |
