# Studio improvement tracker

Updated 11 November 2026. Main backlog for the whole studio; `ANIMATION_HANDOFF.md` records implementation checkpoints and `ANIMATION_LIBRARY.md` records animation inventory. Improve production speed and the explanatory value of the edit. Revenue/retention gains are not demonstrated by a rendered prototype.

## Current work and acceptance

| Priority / ID | Work | Status | Done when |
|---|---|---|---|
| P0 STORY-01 | Script structure: sourced causal story, clear stakes, chapter progression, visual beats | Guidance added to WRITING; writer workflow/evaluation unfinished | Future drafts carry sources and visual intent, avoid padding/repetition, and survive editorial review |
| P0 EDIT-01 | Replace noun/keyword-based scene choices with meaning, evidence, action and audience need | Advisor/tests plus Episode13 evidence/numeric/20stage edit and declared-asset selector integrated; audience/editorial evaluation remains | Each planned beat explains its visual purpose and choice; Episode 13 sample is reviewed against existing edit |
| P0 ANIM-01 | Original characters, environments, clothing, practical actions | 28 previews/eight recipes;20 Episode13 original stages, civic/rally sets, held kneel/rounded trousers integrated; richer actions/art ongoing | Actions work with narration and their supported views/props are documented |
| P0 PIPE-01 | Connect approved illustrated scenes to builder/review | Existing-video playback, drafts, UI render/install/assign/undo, CLI regeneration and rebuild-persistent choices implemented; browser QA unavailable | Authors can choose/edit scenes without custom per-shot code; checker/syncaudit/clip pass |
| P1 DATA-01 | Seven-day storage visibility and easy cleanup | Read-only CLI, Storage UI/API implemented; protection/age/size tests pass | Report shows temporary size/age, protected projects, unknown/orphan paths and limitations; no age-only deletion |
| P1 DATA-02 | Controlled cleanup/archival workflow | Read-only storage review UI implemented; deletion/archival controls deliberately pending precise retention policy | Source manifests/scripts/audio and published finals have an explicit keep/archive policy; precise dry run precedes deletion |
| P1 CODE-01 | Keep reusable code outside projects; separate fixtures from disposable scratch | Shared preview tools migrated; original source categorized; searchable catalogue/test runner implemented; broader repo migration pending | Cleaning a project's disposable data cannot remove shared render/test code; imports/CLI still work |
| P1 EDIT-02 | Scene selection assistance and evaluation | Advisor/tests implemented; Episode13 own-beat asset selection integrated; broad authoring/evaluation remains | Rank valid candidate families using beat intent, evidence, continuity, available assets and repetition; explain choice and permit override |
| P1 SCRIPT-02 | Series/compilation writing | Pending | Chapters form standalone episodes and combine without repeated hooks, repeated explanations or broken chronology |
| P1 AUDIO-01 | Music/SFX workflow and review controls | Generated/enabled original24dB ducked chapter score; settings persistence, Music UI/API, stale approval guards and tests implemented | Music follows chapter mood, ducks under narration and is previewable/licensed or original |
| P1 MAP-01 | Satellite maps and period/location checks | Current pipeline rendered/inspected; GrantPark coordinates primary-sourced; other locations/period borders remain | Existing port verified visually and geographically; tile/data costs understood |
| P1 UI-01 | Timeline, chapters, animation-aware options | Timeline/chapters, authoring/drafts/render/install/assign, Music and Storage views coded; actual browser QA unavailable | Navigation/choices work in the review app and survive rebuild |
| P2 FEEDBACK-01 | Measured editorial feedback | Pending | Record production time, owner rejections, revision causes, and actual channel retention when supplied |

## Scene and script decisions

Use `rules/SCENE_SELECTION.md` for the new planning pass. A number does not automatically mean kinetic text; a named person does not automatically mean a portrait; an action does not automatically justify an invented reenactment. First identify what viewers must understand and which evidence or illustration can communicate it. Keep script, sourcing and visual planning connected without changing historical facts to fit our current animation library.

Do not rewrite Episode 13's approved narration while improving planning tools. Start with a comparative visual-intent review of a short passage; production changes still follow the project checkpoints. Existing keyword/table rules are guidance, not a proven scene-selection model.

## Code/data organization target

Preserve existing public paths while migrating incrementally:

- `engine/src/original/`: categorized characters, wardrobe, rig, actions, props, environments and composed scenes; imports/preview entry migrated and verified. ANIMATION_CATALOG.md + library/original/catalog.json provide direct lookup.
- `library/`: reusable data/preset catalogues; historical packs need source/date/region/role metadata. Current generic wardrobe is not historically verified.
- `agents/` and `cli/`: reusable production/planning/audit tools.
- `engine/previews/original_entry.tsx` and `cli/previewOriginal.ts`: canonical shared animation preview tooling, now outside project scratch. Old motion_lab scratch paths are thin compatibility wrappers. Other motion_lab project work still needs protection.
- `projects/<name>/`: episode-specific scripts, plans, scene data, asset manifests, audio and review state; don't hide reusable studio code here.
- `out/<name>/`: generated previews/cache. Chosen review artifacts can be retained/exported deliberately.
- Episode `final/`: permanent published deliverables and their chosen thumbnail sources.

No wholesale rename/move yet. Existing project URLs, release paths, asset references, scripts and caches depend on these paths. Migrate one boundary at a time; never restore intentionally deleted projects.

## Seven-day cleanup policy to implement

Seven days means a **review threshold for stale temporary data**, not permission to erase a seven-day-old project. Source work can remain active for weeks. Show last writes, volume and protection reason; don't infer completion from age. Keep frozen delivered episodes protected under CLAUDE.md unless reopened/explicitly authorized. Protect motion_lab and shared fixtures.

Start with read-only reporting. A later manual action should list exact targets and estimated logical bytes, verify final deliverables where relevant, protect ongoing renders, respect explicit keep/pin controls, and distinguish disposable cache from unique source/recordings/uploads. File sizes can include hard-linked exports, so logical bytes are not guaranteed reclaimed disk space. Audio/source assets and whole project folders need an explicit retention decision. Nothing in this tracker schedules deletion or changes existing clean/purge guards.

## Current checkpoint

Read STUDIO_CHECKPOINT_2026_11_11.md and Episode13 review/remaining_work.md for current evidence and ordered remaining work. The older numbered packages below are retained as history, not current blockers.

## Earlier packages

1. Completed: read-only storage report and pickup/put-down preview. Use `npm run storageaudit -- --days 7` and `npm run animationpreview -- --pickup`.
2. Completed: shared animation preview tooling moved outside scratch, old wrapper command verified. Continue auditing other reusable scripts before any broader cleanup.
3. Trial sidecars now include primary_evidence.md, scene_intents.json and generated scene_choices.md. Source-backed 9.8-second narrated mechanism preview is isolated; compare before production integration. Exact handoff/date and oversight interpretation remain dependencies.
4. Structured candidate advice is implemented (SCENE_CHOICE_ASSISTANCE.md). Next integrate reviewable authoring without silently changing production schema; measure editorial usefulness against real passages.

## Visual benchmark workstream

**Updated scope:** [History documentary workflow](HISTORY_WORKFLOW.md) records the deep frame review and standalone fixture. The active milestones are terrain, stage continuity and a future-history pilot. Episode 13 is parked.

See [Visual benchmark and build plan](VISUAL_BENCHMARK.md) for the native frame scan, timestamped examples, map/camera/look specifications and Episode 13 acceptance. Analysis pass complete. Next is LOOK-01 (approved Paige across host layouts), then MAP-02 (reusable establishing and comparison maps), LOOK-02 (lighting and camera), EDIT-03 (visual families and selection), and EP13-LOOK (matched visual preview with existing narration).

**Implementation checkpoint.** [History visual production spec](HISTORY_VISUAL_SPEC.md) records the precision frame pass and the first map focus cue. Next package is registered terrain and a dated territory comparison.

**Terrain checkpoint.** Registered local imagery, separate terrain desaturation, optional modern borders, and timed region replacement now render in two independent map proofs. See [the terrain authoring and reproduction notes](HISTORY_VISUAL_SPEC.md#registered-terrain-and-territory-checkpoint). Next visual package is the reusable period set and prop states.

**Period workroom checkpoint.** [Workroom notes](HISTORY_VISUAL_SPEC.md#period-workroom-checkpoint) cover the layered set, shared prop timing, wide/medium/detail edit, and day/dusk proofs. Next build package is an editable story block with prop, actor and evidence cues.

**Current visual direction.** [New visual package and pilot](HISTORY_WORKFLOW.md#active-direction-a-new-visual-package-for-future-history-videos) supersedes the workroom editor package. Build fresh supporting cast, room art, props and animation for one complete sequence, with Paige as the presenter.

**Dockside visual proof.** Fresh harbor room, supporting cast, cargo handoff and evidence insert are implemented in the standalone history preview. Next is a narrated map → action → evidence → Paige sequence, followed by a second scene to measure reuse.

**Dockside art checkpoint.** [Cast, color and camera revision](HISTORY_WORKFLOW.md#dockside-cast-color-and-camera-revision) records the new profile designs, the dock palette and the four-shot camera path.

**Close reconstruction checkpoint.** The grain room at 00:06.87–00:14.13 is the current visual benchmark. [Matched-shot reconstruction notes](HISTORY_WORKFLOW.md#close-reconstruction-checkpoint) supersede the dockside direction for the next visual pass.

**Connected opening checkpoint.** [Grain sequence](HISTORY_WORKFLOW.md#connected-opening-checkpoint) ties the terrain locator, approved grain-room reconstruction and archival evidence together. The next proof is narration timing and a second reusable room/evidence sequence.

**Narrated block checkpoint.** [Narrated story-block authoring](HISTORY_WORKFLOW.md#narrated-story-block-authoring) records the script-to-Whisper-to-cue workflow and its first proof. Next, reuse the compiler with a second historical scene and connect authoring to the production planner.

**Production template checkpoint.** The terrain locator, grain-room reveal and artifact insert are registered in the Studio library. See [production workflow and pilot log](HISTORY_PRODUCTION.md) for the five-shot project, source attribution, checks and rollback.

**Extended history templates.** [Production runbook](HISTORY_PRODUCTION.md#extended-template-package) includes the book, timed comparison and scribe action. [Feature-length pilot plan](HISTORY_LONGFORM_PILOT.md) documents the 42-minute timing test and the separate production measurement.
