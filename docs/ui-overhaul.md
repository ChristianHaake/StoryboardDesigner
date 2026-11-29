# UI migration: family standard 1.1.0-draft

Historical record of the 2026-11-13 shell migration. For the later redesign,
data migration and document renderer, see [architecture.md](architecture.md)
and [review-checklist.md](review-checklist.md).

Implementation date: 2026-11-13. This is application code, not the reduced
workshop prototype. No deployment, project-format migration or framework
replacement is part of this change.

## Preserved contracts

- React/Vite/Tailwind and the existing app-local `@haak3/ui` top bar remain.
- The Zustand project store, IndexedDB key, autosave sequencing, blobs and
  object-URL lifecycle are unchanged.
- The `.storyboard` ZIP codec, project versions, resource limits, legacy
  migration and import validation are unchanged.
- All four interface languages, dark/high-contrast modes and font scales remain.
- Printing, PDF download, presentation, scene ordering, feedback and undo remain.
- Original logo files are used without recoloring or editing.

## Adopted behavior

Orange semantic tokens map the existing utility ramp. Control boundaries,
placeholder contrast and visible focus are stronger. Scene-title typography
no longer forces uppercase letter-spacing on edited content.
Text links use a separate semantic `--link` role: dark mode uses light orange
against its dark surfaces, while filled action buttons retain white text on
dark orange. Hover, disclosure and focus text variants follow that role.
Tailwind radius utilities explicitly map to the family tokens, so the
semantic `--radius-lg` surface value does not accidentally enlarge
`rounded-lg` buttons and fields. Shared controls keep the 8-pixel radius.

The header shows own logo/name, a full-name native language menu and the
existing educator/feedback controls. Secondary controls wrap beneath the
identity before they can overlap. The identity link returns to the current
project step without resetting it. Content pages share the header, without
the project action row.

The footer keeps required links visible at 320 px, credits haak3 and highlights
internal support with a labeled orange coffee action. The confirmed public
repository uses an icon with accessible name and focus/hover tooltip. The
new `/unterstuetzung` page has real translations in DE/EN/ES/FR and a plain
outbound provider link with safe new-tab attributes, no embedded widget.

Project state survives content navigation, language changes, return links and
browser history. Shared route focus defers to the existing wizard heading
focus during step changes. Presentation keyboard handling is installed before
the first painted controls can receive input.

## Layout decision

The existing project setup remains because product format and name are genuine
inputs. Scene editing is direct and advanced fields stay progressive.
Editor → Review → Export is an explicit mobile sequence. The editor itself is
the printable WYSIWYG document; no duplicate side-by-side document renderer was
introduced. This is the documented app-specific departure from the desktop
split-preview SHOULD, with the same project model and print renderer.

## Baseline and checks

Before UI changes, the real source passed 82 unit tests, lint, typecheck, build
and all 50 Chromium browser tests. An unrelated embedded
`.claude/worktrees/` copy was removed from the temporary verification directory
only; the user's original worktrees were not modified.

Final verification used Node.js 22.23.3: 82 unit tests, lint, typecheck and
production build passed. The complete extended browser suite finished with
113 passing cases (57 Chromium, 56 WebKit) and one explicit WebKit
service-worker offline-emulation skip. Selected action/focus/back-link/hover
contrast pairs passed in all three appearance modes at all four target widths.

The extended browser coverage includes scene editing and review at
320/390/768/1440 px, all appearance modes, shell targets including native
select height, non-overlapping identity/menu, selected text/focus contrast
pairs, support routing, focus return, history, unchanged content after language
selection and blocked preference storage. Existing coverage retains all
product formats, image upload, IndexedDB reload, ZIP roundtrip, PDF signature,
native print invocation, presentation and undo/reordering checks.

Offline reload with the service worker and saved project is covered in
Chromium. Playwright WebKit offline emulation rejects service-worker
navigation with an internal browser error; its offline-reload test is explicitly
skipped, not counted as passing. See the
[Playwright service-worker scope](https://playwright.dev/docs/service-workers)
and [upstream reproduction](https://github.com/microsoft/playwright/issues/42775).
Real Safari offline reload remains a release gate.

## Release limits and rollback

Actual desktop Chrome 200% page zoom was confirmed in its native toolbar/menu
on 2026-11-13. A synthetic project and scene were edited, reviewed and exported:
Chrome confirmed completed .storyboard (782 B) and PDF (165 KB) downloads.
Chrome device emulation additionally displayed iPhone SE (375×667) and iPad
Mini (768×1024); Support navigation and return to the retained Export step
passed in the tablet profile. This is emulation, not physical-touch evidence.
Browser zoom was restored to 100% and emulation was disabled afterwards.

The user confirmed on 2026-11-13 that VoiceOver was tested successfully in
both apps. This is accepted user-performed evidence; individual scenarios
and environment versions were not separately recorded. The failed automated
VoiceOver start is historical, not a refutation of that user test. The user
explicitly deferred physical smartphone/tablet checks until after deployment.

Deferred physical tablets/phones, Safari offline
reload, and operator review of legal text remain outstanding. Automated browser
engines do not prove those gates. Existing PDF accessibility limits remain in
[standard conformance](standard-conformance.md).

Rollback restores the UI diff as a unit; there is no data/schema migration to
reverse. Keep user projects and browser storage intact. The existing language,
theme and font preference keys remain stable. No public release should be
claimed from this source-only migration.
