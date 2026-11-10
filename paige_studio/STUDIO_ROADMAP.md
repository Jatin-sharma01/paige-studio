# Paige Studio improvement programme

Owner direction,11 November2026: improve studio code first; resume the Episode13
edit afterwards. Continue routine tasks without validation/permission pauses.
Commit reversible packages and push code only to `origin paige`. Never push
media/assets, generated output, local secrets or other branches. Preserve existing
project deletions and unrelated working changes. Do not promise a perfect workflow
or financial result: completion means demonstrated behaviour and recorded checks.

| ID | Package | Current status | Acceptance |
|---|---|---|---|
| UI-02 | Review request banner | Implemented; type/build pass; browser QA unavailable | Clear compact sign-off notice in normal document flow; no preview overlap; dismissible without changing approval |
| UI-03 | Timeline zoom/scroll | Implemented; geometry/grouping tests and build pass; browser QA unavailable | Cursor-anchored zoom, readable time ruler, horizontal scrolling, fit/focus controls, frame-clamped seeking, usable keyboard controls |
| UI-04 | Chapter navigation | Independent collapse/search/optional follow implemented; browser QA unavailable | Independent collapsible groups, expand/collapse all, search, current scene indication; manual collapse survives playback |
| THUMB-02 | Native thumbnail builder | Native create/edit/crop/feed previews, guarded saves, undo/redo and independent framing/colour controls implemented; actual renderer proofs pass; browser QA unavailable | Create designs without Claude, editable headline/assets/layout, small-size preview, safe saves, project isolation/frozen guards; reuse existing renderer |
| THUMB-03 | Original thumbnail templates | Three own starter layouts implemented; owner-reference designs pending references | Useful own layouts now; owner's forthcoming references recorded separately; custom video-derived briefs grounded in script |
| EDIT-03 | Template discovery/coverage |117-template read-only UI/API/CLI with usage and purpose/limits implemented; broader planner evaluation remains | Searchable visual-purpose inventory; planner sees suitable unused families instead of keyword-only/photo defaults |
| EDIT-04 | Existing template quality | Full statistics-unit and delayed-layer bugs fixed; five representative render proofs inspected; source-portrait template added; broader visual review remains | Representative sample previews, phone-size readability, image fit/crop, timing and safe content zones checked |
| EDIT-05 | Transitions/SFX rules | Authored-key preservation, transition budget, pre-choice ordering and speech-aware SFX ceilings tested; human listening remains | Restrained intentional transitions; no duplicate/repeated automatic accents or narration masking; regression cases retained |
| EDIT-06 | Image repetition/source fit | Shared selector repaired; broaden audit next | Preserve intended subject; warn about repeats/crops; no unrelated substitute to satisfy metrics |
| PLAN-03 | Script-to-scene workflow | Source/evidence/media/checker-gated proposal workspace + CLI and generic builder integration implemented; guided photo/document/flow, spoken cue selection and synchronized comparison tested; broader artistic and throughput evaluation remain | Beat intent/evidence/action/continuity guides family selection; actual variety, source availability and repetition evaluated |
| SCRIPT-01 | Script logic and production measurement | Next trial: before narration, outline the purpose, source and likely visual for each beat. Track research/media/QA time and compare pacing to baseline | Use other videos as topic/structure reference, verify factual claims independently, and measure actual one-video-per-day feasibility |
| META-01 | Titles/descriptions/tags | Draft workspace, title/thumbnail promise, source binding and guarded upload-text export implemented; creative/editorial evaluation remains | Source-grounded variants, title/thumbnail promise alignment, clean description/chapters, useful export and editable review; no invented claims/guaranteed SEO |
| ANIM-02 | Existing actions/clothing | Ongoing | Reach/support/occlusion and gesture silhouettes checked with rendered samples; improve action quality, not only recolour |
| ANIM-03 | Cast/style/environment expansion | Standing/moving/reserved crowds, supported sit/kneel, original host, planted turn and late-1780s outfit/salon greeting rendered; broader wardrobes/moving turns/contact remain | Own distinctive characters/backgrounds; proper turns/seated contact/crowds; role/date/region-qualified historical outfits |
| CODE-02 | Safe versioned delivery | Foundation5fec6de, UIe3cb386, thumbnailsd17657b, policy/catalog2d0c408 committed; code-only paige pushes ongoing | Code-only commits on paige, staged-file audit, tests per package, remote hash confirmation, documented revert commands |
| QA-02 | Browser UI checks | Environment limitation | Actual interaction/layout checks when browser use is available; do not confuse renderer/API/unit evidence with browser QA |

## Execution order

1. Preserve a code-only checkpoint of the existing working studio foundation.
2. Fix banner, timeline zoom/scroll/navigation and collapsible chapters.
3. Improve thumbnail creation/editing inside the studio; isolate owner-reference
   designs from reusable generic layouts and retain a useful fallback without AI.
4. Expose the existing template library to planning and review; improve selection,
   repetition, transitions and sound rules against meaningful regression cases.
5. Add metadata authoring/review, then continue original art/action expansion.
6. Run shared checks, keep packages independently revertible and update this file
   plus ANIMATION_HANDOFF.md after every package. Resume Episode13 editing only
   after these studio packages have concrete acceptance evidence.

## Change and revert record

Each package records its commit hash, behaviour, verification and unresolved
limits in STUDIO_UPGRADE_LOG.md. Revert an individual published package with
`git revert <commit>` from paige after inspecting subsequent dependent packages.
Do not use reset/clean to erase uncommitted episode work. A revert remains a local
change until deliberately committed/pushed to paige. No force pushes.
