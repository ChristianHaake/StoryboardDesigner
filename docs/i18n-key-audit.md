# Translation key audit

Audited the five inline locale files against non-test TypeScript/TSX sources. The earlier manual pass counted 476 leaf keys; all five languages have the same keys. This pass removed 53 unused keys per locale, including the former onboarding and hero sections, old editor and camera labels, obsolete presentation labels, and language menu entries that the current selector does not read.

Keys without a complete literal reference are retained only where the application constructs the key at runtime:

| Key group                                                          | Runtime source                                                                                                                       |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `templates.*` content                                              | `src/domain/templates.ts` builds keys from format and scene number.                                                                  |
| `scene.*` action and text labels                                   | `src/domain/formatConfig.ts` selects label keys for the active format; scene, document and review views translate them.              |
| `fieldConfig.*_one`, `fieldConfig.*_other`, `feedback.openCount_*` | i18next selects plural forms from a call with `count`.                                                                               |
| `fields.labelTooLong`, `fields.labelDuplicate`                     | `src/shared/store/slices/projectSlice.ts` translates validation result codes.                                                        |
| `errors.*` validation codes                                        | `src/shared/utils/zipHandler.ts` translates codec error codes; `src/shared/i18n/i18n.test.ts` checks every exported validation code. |

When a new dynamic key pattern is added, update this audit and its source coverage. A literal text search alone would wrongly classify the groups above as unused.

## Automatic check (29 November 2026)

`tests/i18n-unused.test.ts` runs with `npm test`, and therefore with `npm run
verify` and CI. It parses production TypeScript/TSX with the TypeScript AST;
comments, type-only declarations, tests and locale resources cannot count as
usage. Literal keys in translation calls and configuration objects count as
references. Plural suffixes `_one`/`_other` resolve to the referenced base key.
A detector regression verifies that a new orphan key fails the check.

Dynamic exceptions are finite sets, not namespace wildcards:

- Format names/descriptions derive from `PRODUCT_TYPES`.
- Example text derives from those formats, the six metadata suffixes and three
  scenes with `Notes`/`Audio` suffixes; `custom` uses `shortFilm` as at runtime.
- Scene labels/placeholders derive from `FORMAT_SPECS` and all custom media.
- Wizard steps list the five keys constructed by `WizardSteps`.
- Import errors derive from `PROJECT_VALIDATION_CODES`; field validation lists
  `labelEmpty`, `labelTooLong`, `labelDuplicate`, `optionsEmpty`.

This pass found and removed another 15 genuinely unused keys in each locale:
eight obsolete example camera/caption fields, `scene.audio`,
`presentation.action`, `presentation.materials`, `footer.moreApps` (the immutable
Creator component owns this copy), `errors.fileCorrupt`, `errors.noCanvas` and
`errors.encodeFailed`. No Creator-distribution source was changed.

Limits: this is static reference checking, not call-graph reachability. An unused
configuration object containing a literal key still counts as a reference.
Dynamic producers must be updated together with the finite sets above; adding a
broad namespace exemption would hide future orphans and is not permitted.

## Translation review and release rule (#56, #88)

Every change to a German content original invalidates the previous review of its
translated counterparts, even when headings and translation keys still match.
Before release, the PR must list the changed German pages, corresponding EN/ES/FR/NL
files, and a reviewer record for every affected page/language. Record reviewer,
date, exact Git revision, corrections and disposition (approved or still draft).
Link the terminology glossary in `docs/terminology.md` and the relevant issue.

Legal pages additionally require the operator's explicit approval against the
current German original and actual analytics behavior; an automated translation
or passing structural test cannot supply that approval. Missing legal review
remains a release gate. For help/teacher/about drafts, the operator must explicitly
approve the displayed-draft/fallback policy; Stage visibility is not language
approval. Revalidate the source revision immediately before release. If it differs
from the reviewed revision, reopen the affected review rather than carrying the
old approval forward. These records belong in the integration PR and release
checklist, not only in a local or temporary report.
