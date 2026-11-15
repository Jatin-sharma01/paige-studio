# Studio-first delivery — 11 November2026

Owner authorized code-only work/pushes to paige, with Episode13 editing paused.
Five improvement packages were implemented after preserving the existing studio
foundation. This is a versioned implementation checkpoint, not a claim that every
corner is finished or that the workflow is perfect/proven profitable.

## Commit and revert map

| Commit | Package | Scope |
|---|---|---|
| 5fec6de | Foundation checkpoint | Existing own animation/review/music/storage code and durable docs; excludes real project data/media/deletions |
| e3cb386 | Navigation/UI | Compact review notice, isolated preview, local thumbnail-strip scrolling, timeline ruler/anchored zoom/pan/follow, collapsible/searchable chapters |
| d17657b | Native thumbnails | Three own layouts, image/crop/zoom/headline/colour controls, feed previews, guarded editable saves and existing exact renderer |
| 2d0c408 | Template discovery/editing policy |114-template browser/API/CLI; authored-key protection, transition budget fix, restrained/boundary-aware auto sound and explicit silence |
| 444ca5f | Packaging metadata | Title candidates, thumbnail promise, description/tags/private notes, source-bound saves and chapter-aware public Markdown export |
| b821b24 | Core registry tracking | Required original animation registry tracked independently; do not remove it when reverting a feature |
| 4e68c9f | Original crowd | Ninth recipe civic-gathering:18standing figures, three depth rows, staggered gestures, own profiles/clothes, recipe/planner/workspace integration |

The crowd package was split while still unpublished to keep its required registry
independently tracked. No published history was rewritten or force-pushed, and no
working files were erased. Earlier foundation commits alone predate the registry
tracking fix; retain b821b24 with them. Feature reverts need dependency review.

For a targeted rollback, inspect `git status`, confirm branch paige, then use
`git revert <package-commit>` after reviewing later dependent packages. Revert
dependants first. Do not use reset/clean to erase unrelated local work or restore
intentionally deleted projects. No routine rollback should remove episode media.

## Verification

- Shared suite22/22 passed after crowd integration:
  out/studio_checks/2026-11-10T20-31-08-025Z/report.json.
- Additional wide-only recipe assertion passed separately afterwards. Final
  committed-source isolation run also passed22/22, including that assertion:
  out/committed_source_4e68c9f/paige_studio/out/studio_checks/2026-11-10T20-37-34-107Z/report.json.
  It uses code exported from Git, the already-tracked reusable starter project,
  installed dependencies via a junction and the existing machine Python/fonts.
  No local real episode or portrait/map/thumbnail media library is supplied.
  This is not a clean-machine dependency installation test.
- The first archive omitted the reusable starter imported by Root.tsx; its types
  check failed. Included that tracked fixture and reran successfully. Failed
  reports remain in out; no assertion was suppressed.
- Typecheck and actual Vite production build passed. Existing large-bundle
  warning remains; frontend code splitting/performance work is still useful.
- Native thumbnails: three actual Pillow layouts rendered/inspected at320px;
  no real episode thumbnails created. Browser text fitting remains approximate.
- Crowd: nominal and alternate cast/clothing recipes rendered; six-frame sheet
  and wardrobe still inspected; packaging/silent-video/hash verification and
  real Episode->FullLayout->VideoLayer isolated playback passed.
- Actual browser UI layout/interaction QA remains unavailable in Work settings.
  Unit/API/module/build/renderer checks do not establish browser QA. No bypass.
- Episode13 scenes SHA256 remains
  297360d8e2a0440d3a342739dbbb507247b2496da3ad2ce9c26b8ddb3717a334.
  No episode rebuild/edit/full render/publish during this studio-first run.

## Using the tools

Restart the review server to load new backend routes (client hot reload alone is
insufficient). Use the existing review command from paige_studio. New views:
Scene templates, Titles & description; improved Thumbnails and Animations views.

- THUMBNAIL_BUILDER.md: native creation/editing and export limits.
- METADATA_WORKSPACE.md: private/public separation, source guards, official
  platform references and packaging authoring guidance.
- CROWD_SCENES.md: searchable original crowd source, recipes and precise limits.
- STUDIO_ROADMAP.md: all owner requests, statuses, acceptance and remaining work.
- STUDIO_UPGRADE_LOG.md: implementation/evidence history.

## Remaining packages

1. Actual browser interaction/layout QA when the environment permits it.
2. Representative existing-template visual/readability/image-framing improvements,
   authored animated examples for unused families and broader planner integration
   evaluated against real visual intents. The catalog does not auto-direct a film.
3. Owner-reference thumbnail designs when references arrive; richer cutout/layout
   editing and creative title/thumbnail evaluation. Current three layouts are
   starters, not copies of unprovided references or demonstrated CTR winners.
4. Own art: whole-body turns, seated contact, kneeling descent/recovery, proper
   crowd movement/avoidance/interactions, richer identities, backgrounds and
   source-qualified region/date/role clothing. Existing channel host is unchanged.
   Current crowd repeats six profile identities and remains a standing sample.
5. Source/retention/production-time evaluation and further workflow hardening,
   including cross-process writer coordination and stronger multi-file atomicity.
6. Resume Video13 only after the studio packages: its36open asset requests,
   71checker warnings and source-interpretation questions are retained separately.

All new delivery changes are code/config/documentation. Real projects, generated
previews, source media, asset libraries, local credentials and unrelated deletions
are excluded from these commits/pushes. Only origin paige is authorized.
