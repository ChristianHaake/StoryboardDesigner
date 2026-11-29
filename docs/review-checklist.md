# Release Review

Copy the current checklist from:
https://git.2p4.org/Christian/Agent-Memory/src/branch/main/25_Development/standards/haak3-webapps/docs/review-checklist.md

Record release-specific results below.

## Aktueller Stage-Audit — 2026-11-29

Der aktuelle Abgleich mit Agent-Memory `731fccc` und allen 20 offenen Issues
steht in [stage-redesign-audit.md](stage-redesign-audit.md). Dieser Bericht
ergänzt die historischen Nachweise unten; er unterscheidet technische Prüfung
von noch offenen menschlichen Freigaben.

## Version 2.0.0 — lokale Integration, 2026-11-29

Aktuelle Build-/Quellreferenzen, Prüfnachweise und offene Release-Freigaben stehen
in [release-2.0.md](release-2.0.md). Die unten erhaltenen Protokolle beziehen
sich teils auf frühere lokale Stände und sind kein pauschaler Nachweis für 2.0.

- [x] Creator-Quellcode übernommen und bytegetreu geprüft; Konflikt-/Rollbacktests bestanden.
- [x] Projektformat 1.7 und alle vier Custom-Medien mit zentralen Feldregeln implementiert.
- [x] Desktop-/Mobilvorschau teilt den Dokumentrenderer mit Druck/PDF.
- [x] Lokaler Recovery-Build öffnet und speichert neue Audio-/Bildprojekte verlustfrei.
- [x] 148 Unit-Tests und vollständige statische Verifikation bestanden.
- [x] Integrierter Browserlauf: 267 bestanden, 29 dokumentierte Auslassungen;
      ein lokales HTTP/CSP-Testproblem korrigiert, danach alle sechs CSP-Nachtests
      bestanden. App-Build unverändert; Details in der Release-Akte.
- [ ] Visuelle Nutzerabnahme, Stage-/Betreiberfreigaben und tatsächlicher Deployment-Rückweg.

## Frühere Redesign-Nachweise — 2026-11-29

Die folgenden Punkte beziehen sich auf den aktuellen Arbeitsbaum; frühere
Prüfungen ersetzen keine Freigabe dieses Builds.

### Produkt und Oberfläche

- [x] Kernablauf ohne Anmeldung; Projekte bleiben lokal und können als `.storyboard` geteilt werden.
- [x] Direkter Editor mit Prüfen-/Export-Schritt, Dialogen, Wiederherstellung und Fehlerhinweisen.
- [x] Fünf UI-Sprachen und lokalisierte Hilfe-/Lehrkräfte-/Über-Seiten; ES/FR/NL sind Übersetzungsentwürfe.
- [x] Formatprüfung für alle zehn Formate dokumentiert; sichtbare Felder, Pflichtangaben, Beispiel- und Exportbezug in [format-validation.md](format-validation.md). Die zuvor offenen Zuordnungen wurden im 2.0-Plan entschieden und anschließend umgesetzt.
- [x] Beispiele, Kontakt, Unterstützung und eigene 404-Seite mit Rückweg.
- [x] AGB, Datenschutz und Impressum in fünf Sprachen erreichbar; EN/ES/FR/NL tragen einen sichtbaren KI-Übersetzungshinweis mit Link zum deutschen Original. Alle Rechtstexte sind ungeprüfte Entwürfe.
- [x] Lokalisierter Footer-Link „Weitere Apps“ und Cloudflare-Web-Analytics-Snippet mit auf Skript und Beacon begrenzter CSP ergänzt.
- [ ] Rechtliche Betreiberprüfung und native Prüfung der ES/FR/NL-Texte.
- [ ] Cloudflare-Beacon auf Stage auf tatsächliches Ziel, doppelte automatische Einbindung und Ausschluss von Projektinhalten prüfen; Datenschutzhinweise danach freigeben.
- [x] Automatisierte Reflow- und Kernablaufprüfung bei 320, 360/390, 768 und 1440 CSS-Pixeln in Chromium, WebKit und Firefox.
- [ ] Manuelle visuelle Abnahme auf Stage und echten Geräten.

### Daten, Export und Barrierefreiheit

- [x] Projektcodec migriert alte Felder in sichtbare Szenenfelder und schützt vor unbekannten künftigen Versionen.
- [x] PDF und Druck nutzen eine eigene Dokumentansicht ohne Wizard-Schrittwechsel; gezielte Chromium-/WebKit-Regression bestanden.
- [x] Axe-WCAG-Scans für neun repräsentative Zustände in Chromium ohne Verstöße.
- [x] Browser-Suiten: Chromium 79/79, WebKit 70/70 (9 axe-Doppelprüfungen ausgelassen), Firefox 70/70 (9 axe-Doppelprüfungen ausgelassen); nach der letzten CSS-Korrektur WebKit erneut vollständig 70/70 und die betroffenen Fälle in Chromium/Firefox 10/10. Ein zeitweiliger 320-px-WebKit-Überlauf wurde mit Elementdiagnose behoben und 20-mal wiederholt geprüft.
- [x] Nach den Format-, Footer-, Analytics- und Rechtsseiten-Änderungen: vollständiger Playwright-Lauf am 2026-11-29 mit 225 bestandenen und 18 bewusst ausgelassenen Axe-Doppelprüfungen über Chromium, WebKit und Firefox. Der erste Lauf fand eine veraltete Deutsch-Erwartung im Datenschutz-Test; nach Korrektur bestand der vollständige zweite Lauf.
- [ ] Manuelle visuelle Prüfung von PDF/Druck mit Bild-, Audio- und Langtextprojekt.
- [ ] Detaillierter VoiceOver-Durchlauf; Vorlage in [a11y-test-protocol.md](a11y-test-protocol.md).
- [ ] Physische Smartphone-/Tablet- und verwaltete iPad-Prüfung (vom Nutzer auf nach Produktion verschoben).
- [ ] Echter Safari-Offline-Reload und Service-Worker-Update nach zwei Builds.

### Engineering und Freigabe

- [x] Lokale Basis mit Remote verglichen: `stage` liegt fünf Commits, `main` zwei Commits vor dem lokalen HEAD; überschneidende Inhalts-/Shell-Änderungen wurden als Referenz gelesen, der umfangreiche uncommittete Arbeitsbaum nicht automatisch gemergt oder committed.
- [x] Standard-Ausnahmen und Architekturentscheidungen dokumentiert.
- [x] Lokal: `npm run typecheck`, `npm run lint -- --max-warnings=0`, `npm test` (121 Tests), `npm run test:coverage` (Domain 94,44 % / Store 80,85 % Statements), `npm run build`, `npm run format:check`, `npm run format-matrix:check`, `npm run license:check`, `npm audit --omit=dev --audit-level=high` (0 Funde) bestanden. Playwright über den identischen `playwright test`-Befehl mit isoliertem lokalen Port ausgeführt.
- [x] Für den Stand vom 2026-11-29 erneut bestanden: `npm run typecheck`, `npm run lint -- --max-warnings=0`, `npm test` (129 Tests), `npm run build`, `npm run format:check`, `npm run format-matrix:check` und `git diff --check`. Lizenzprüfung, Coverage und Audit wurden seit den neuen Änderungen nicht wiederholt; es gab keine Paketänderung.
- [ ] CI, PR-Review, Stage-Smoke-Test und Betreiberfreigabe der Rechtstexte vor Produktionsfreigabe.
- [x] GitHub-Einstellung geprüft: Auto-Merge und automatisches Löschen gemergter Branches sind bereits aktiviert (2026-11-26).
- [ ] Branch-Schutz für `main` aktivieren, sobald die neuen CI-Checks nach dem Push auf GitHub existieren; derzeit ist keine klassische Schutzregel eingerichtet.
- [ ] Rollback-Build und kompatiblen Datenpfad vor Freigabe eintragen.

## UI migration — 2026-11-13, not released

Current implementation scope and test limitations:
[UI migration](ui-overhaul.md). Standard version: `1.1.0-draft`.

- [x] Original logos, project keys/codecs, all interface languages and existing display modes preserved.
- [x] Semantic orange palette, full-name language menu, haak3 attribution and visible internal support implemented.
- [x] Current unit suite, lint and typecheck pass in the isolated verification copy.
- [x] Node 22 production build and extended browser regression: 113 passed across Chromium/WebKit, one explicit WebKit offline-emulation skip.
- [x] Responsive real-editor/support flows, 44px shell controls, preserved edits/history and measured selected contrast pairs pass at 320/390/768/1440 px.
- [x] Actual Chrome 200% page zoom on this revision: scene edit, review and completed project/PDF downloads; native zoom confirmed on 2026-11-13.
- [x] User confirmed successful VoiceOver testing in both apps on 2026-11-13; individual scenarios/environment versions were not separately recorded.
- [ ] Physical phone/tablet and managed-iPad download/print review: explicitly deferred by user until after deployment.
- [ ] Real Safari service-worker offline reload.
- [ ] Operator approval of production legal text.

The older entries below are historical evidence; their manual approvals are
not carried forward automatically to this UI revision.

## Previous release record

- Version: `1.5.0`
- Review date: `2026-07-22`
- Reviewer: `Agent`

## Results

- [x] Shared checklist completed.
- [x] Automated verification passed (`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e`).
- [x] Mobile and tablet (iPad) workflow tested.
- [x] Import, export, reset, and recovery tested (`.storyboard` round-trip).
- [x] Legal and privacy content reviewed (Datenschutz, Impressum).
- [x] Exceptions documented in `docs/standard-conformance.md`.

## Notes

### Interface mitigation review — 2026-08-01

- [x] Typecheck and zero-warning lint passed.
- [x] 63 unit tests passed.
- [x] Production build passed.
- [x] 64 Playwright tests passed across Chromium and WebKit without injected
      header positioning or blanket animation suppression.
- [x] Automated checks cover 320px large-text shell overflow, four locales,
      long unbroken review titles, 44px shell targets, presentation keyboard
      routing, wizard heading focus, and stable sticky-header geometry.
- [x] Reduced-motion browser contexts collapse production transition and
      animation durations to at most 0.01ms.
- [x] A 640 CSS-pixel reflow proxy has no horizontal overflow or undersized
      header/footer targets. This is evidence for 200% reflow behavior, not an
      actual browser-zoom or screen-reader check.
- [x] Representative direct-PDF and two-page print output were visually
      inspected with long project, scene-title, and scene-content strings. No
      clipping, damaged wrapping, or app chrome was found.
- [x] Manual motion review at 10% playback speed.
- [x] Manual 200% browser zoom review in Chrome.
- [ ] Manual VoiceOver review.
- [ ] Physical iPad Safari and managed-device download/print review.

Manual-check evidence (2026-08-01): connected Chrome confirmed actual 200% page
zoom (`devicePixelRatio: 4`; viewport reduced from 1512 to 756 CSS pixels). The
landing page, storyboard editor, review, export, and presentation states had no
horizontal overflow, clipped content, obscured headings, or undersized visible
controls after repair. The pass found the scene-title inputs at 16px high; they
now provide a 44px screen target while retaining compact print output. The
focused Chromium/WebKit regression passed 12/12.

Chrome DevTools 10%-speed replay and timeline scrubbing covered the display-mode
icon crossfade, scene-collapse chevrons, wizard progress states, presentation
Play/Pause icons, and header language selection. No snapping, flicker, visibly
overlapping states, reversal defects, or first-frame stutter were found.
VoiceOver and physical managed-iPad checks remain open in their native
environments.

### PDF performance follow-up — 2026-08-01

- [x] The direct exporter now paginates the html-to-image canvas without a
      full-document PNG encode/decode, filters print-hidden nodes, embeds page
      JPEGs, and caps the render height consistently.
- [x] A three-scene, image-bearing, long-content fixture completed in Chromium
      and WebKit within the 30-second per-download regression bound.
- [x] The local Chromium evidence run completed in 287ms and produced a readable
      three-page A4 PDF of 597KB without clipping or captured focus styling.

Aktualisierung der technischen Restarbeiten und konkreten manuellen Freigaben: [Technischer Abschluss 29.11.2026](technical-completion-2026-11-29.md).
