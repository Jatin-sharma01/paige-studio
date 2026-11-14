# Codex job 3: plumbing only (validator, menu, goldens, scaffolder, render speed, sound)

Owner decision, 14 Nov 2026: **Claude draws, Codex builds the parts nobody sees.** Job 2 is closed; its verdicts are in `review/reports/claude_review_codex_job2_2026-11-14.md`.

## CODEX DRAWS NOTHING

No new art. No change to how any set, character, prop, chart or flag looks. If a step seems to need a drawing, **stop that step** and write the request in the report under ENGINE REQUESTS. Do not fix it yourself.

Read first, in this order: `../../CLAUDE.md`, `STANDARDS.md` (sections 1, 3, 4 and 5 still apply), the section "J2-4 scaffolder: what is wrong" and the two sections after it in `review/reports/claude_review_codex_job2_2026-11-14.md`, then this file.

## Hard rules for this job

1. **Do not change how anything looks.** Read-only for you: `engine/src/history/Wardrobe.tsx`, `Cast.tsx` (drawing code), `RoomArt.tsx`, `Castle.tsx`, `Palaces.tsx`, `ExteriorKit.tsx`, `ExteriorScenes.tsx`, `ExteriorCountry.tsx`, `ExteriorSky.tsx`, `ExteriorHeroes.tsx`, `ExteriorCivic.tsx`, `props.tsx`, `flags.tsx`, `Paige.tsx`, `Charts.tsx`, `Map.tsx`, `MapLayers.tsx`, `Documents.tsx`, `TextCards.tsx`, `MediaMocks.tsx`, `Studio.tsx`, `Treatments.tsx`, `Ambient.tsx`, `theme.ts` palettes. Checks may read them. If a check fails because of a drawing, report it.
2. Never judge a picture as good or approved. Report what a still contains and what a command measured.
3. Stills only. **Never render a video or an MP4**, and never start a Remotion video render. No push. One local commit per step on `paige`, message `J3-<step>: <what>`.
4. Old beat sheets keep working. `npm run beats -- obama_bailout` must give props SHA-256 `66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282` before and after every step. Never edit a file under `projects/` (beat sheets, scripts, delivered videos 01 to 10). Generated drafts go to `out/`.
5. No new dependencies without naming them in the report.
6. One step per chat. Stop after each step and write its report.
7. Report format: `STANDARDS.md` section 4.6, with `TASK: J3-<n>`, plus a last line `DRAWING REQUESTS (not done): ...`. Reports go in `review/reports/J3-<n>_report.md`. Tick "built" in `review/QUEUE.md`.
8. Every step ends with: `npx tsc --noEmit -p .` clean, and its own tests passing (`npx tsx --test engine/previews/<file>.test.ts`).

Where a path below says "create", it does not exist yet.

---

## J3-1 Validator

**Goal.** `npm run beats` runs every checker, and no bad beat sheet crashes it.

**Files it may touch.** `engine/src/history/authoring.ts`, `beats.ts` (the validator call at the `warnings.push(...)` line), `mapChecks.ts`, `chartChecks.ts`, `textChecks.ts`, `treatmentChecks.ts`, `transitions.ts`, `rhythm.ts`, `cli/historyBeats.ts`, `engine/previews/history_authoring.test.ts`, create `engine/previews/history_validator_crashes.test.ts`. Reading `Movers.tsx`, `Map.tsx`, `Documents.tsx` is fine. Fixes for throws at render go in the compiler or checker, not in a drawing file.

**Work.**
1. Check first which of these `npm run beats` already calls: `mapWarnings`, `chartWarnings` (`chartChecks.ts`), `tagWarnings`, `textCardWarnings`, `docWarnings`, `mediaWarnings` (`textChecks.ts`), the T13 `treatmentWarnings`, the T15 rhythm report (`rhythmReport`) and `transitionWarnings`, the T17 ambient rules (`ROOM_RULES`, `EXTERIOR_RULES` in `Ambient.tsx`). Today `beats.ts` calls only the treatment and transition ones among these. List the result in the report, then call the rest.
2. Each of these crashes becomes a warning that names the shot number and the field. Each gets a test.
   - Studio exhibit `holds` in object form (see `types.ts`) crashes `validateAuthoring`.
   - Map `split` with a named terrain string (`terrain: "us"`) throws at render. Resolve the name where the compiler resolves the top terrain, or warn and say which name is unknown.
   - A mascot with an unknown country code throws. Warn with the shot, the code and the list of valid codes.
   - A document with no `lines` throws at render. Warn. Shot 48 of `obama_bailout` is one: **report it, do not edit that beat sheet** (the props hash must not move; if warning it changes the hash, the warning belongs in the warnings list only, never in the props).

**Acceptance (commands).**
- `npx tsx --test engine/previews/history_validator_crashes.test.ts` passes, four tests named after the four crashes.
- `npm run beats -- _showcase` does not throw; `npm run beats -- obama_bailout` does not throw, prints a warning naming shot 48, and the props hash is `66915bf4...d282`.
- `grep -n "mapWarnings\|chartWarnings\|tagWarnings\|textCardWarnings\|docWarnings\|mediaWarnings" engine/src/history/beats.ts engine/src/history/authoring.ts` finds all six.
- All existing tests listed by `ls engine/previews/*.test.ts` still pass.

**Report lists.** For each checker: called before, called now. Each crash: the beat-sheet snippet, the old error, the new warning text. Any new warning that fires on `_showcase` or `obama_bailout`, counted.

## J3-2 Menu

**Goal.** `npm run menu` (`cli/historyMenu.ts`, writes `ENGINE_MENU.md`) lists every name a writer can use, and the showcase coverage check is exact.

**Files it may touch.** `cli/historyMenu.ts`, `ENGINE_MENU.md`, `engine/previews/history_showcase.test.ts`, create `engine/previews/history_menu.test.ts`.

**Work.**
1. The menu must list, each with its valid values: chart types (read from the `ChartSpec` union in `Charts.tsx`); card kinds and text cards; tags and mark kinds; document types and stamps; media mocks; picture looks and picture marks; Paige poses, faces, brows and outfits; exhibit kinds, `enter` values, slots and marks; transitions; camera moves; light settings and ambient loops (with the sets each loop is allowed on, from `ROOM_RULES` and `EXTERIOR_RULES`); flags with their status, `ok` or `[VERIFY]` (read the status from `flags.tsx`, do not guess). Import the lists from the code; never retype them.
2. In `history_showcase.test.ts`, replace the loose name matching with exact matching: for each menu entry, find a shot in `projects/_showcase/beats.json` whose **named field holds exactly that value** (for example `look: "wanted"`, `chart.type: "slope"`). A name that only appears inside other text does not count. Print true coverage as `used / total` per group and the full unused list.

**Acceptance.**
- `npm run menu` twice in a row gives identical `ENGINE_MENU.md` (`git diff --stat` empty on the second run).
- `npx tsx --test engine/previews/history_menu.test.ts` fails if any exported list in the code is missing from the menu text.
- `npx tsx --test engine/previews/history_showcase.test.ts` prints `used / total` per group; the test fails on an unused name that is not on an explained-exceptions list kept in the test file.
- The menu lists all 47 chart types: `grep -c` of the chart section equals the count in `Charts.tsx`.

**Report lists.** The old coverage number against the true one. Every group, used and total. Every unused name. Do not add shots to `_showcase` (Claude's file); list what is missing.

## J3-3 Golden fixtures for T09 to T14

**Goal.** Golden stills exist for features that have none, so a later change shows up.

**Files it may touch.** `engine/previews/history_golden.tsx`, `engine/previews/golden/` (new PNGs only), `cli/historyGolden.ts`, `cli/historyGoldenManifest.ts`, create fixture files `engine/previews/history_golden_t09_t14.json`.

**Work.** Add fixtures, one per name, for: all 47 chart types; every text card; every document type; every media mock; every tag and mark kind; every Paige pose and outfit (the T14 set); at least one fixture with standing actors on `near_left` and `near_right` marks in an exterior; at least one clip-exhibit still (use a synthetic still as the clip frame; no video file is rendered or read). Use the same 480x270 PNG format as the existing goldens. Fixtures use scratch props only.

**Acceptance.**
- `npm run golden` passes and reports the old count (1252) plus the new fixtures, none of the old ones changed. `git status --short engine/previews/golden` shows only added files.
- The baseline today is 1,285 stills, 17,451,571 bytes, about 106 s for `npm run golden`. State the new totals. Stay under 30 MB and 10 minutes; if a step would pass either, stop and say so in the report.
- `npm run golden` run twice gives the same hashes for the new fixtures.

**Report lists.** New fixture names by group, count per group, bytes added, run time, and any feature you could not fixture and why.

## J3-4 Scaffolder rewrite

**Goal.** A first draft the owner can use. The J2-4 scaffolder lives in `engine/src/history/scaffold.ts` with the command `cli/historyScaffold.ts` (`npm run scaffold`) and the test `engine/previews/history_scaffold.test.ts`. There is no `agents/beats` folder. **Rewrite in place; do not move it.** Its Python helpers, if any, stay where they are.

**Files it may touch.** `engine/src/history/scaffold.ts`, `cli/historyScaffold.ts`, `engine/previews/history_scaffold.test.ts`, create `engine/previews/history_scaffold_gates.test.ts`. Read-only: `ENGINE_MENU.md`, `types.ts`.

**Work.** Rules may choose only from names the menu lists. Map: numbers to charts and "picture the number" panels (never a bare `count`), places to maps with layers and movers, documents and quotes to document and text-card kinds, people to scenes with a named set, pictures to picture treatments. It invents no facts, dates, names or sign text; every row is flagged for review. The draft goes to `out/history_format/scaffold/obama_bailout/beats_draft.json`, never into `projects/`.

**Acceptance (gates, checked by `npx tsx --test engine/previews/history_scaffold_gates.test.ts` on the `obama_bailout` draft).**
- Text-only shots under 15% of shots.
- Zero bare `count` exhibits.
- No scene falls back to a generic `exterior` without a named set, unless that row is flagged.
- Studio blocks have a median of 5 to 9 seconds.
- At least one map, one card, one chart and one picture request is placed.
- A visible change at least every 3 seconds; transitions are plain cuts unless the rules name a reason.
- No picture is used twice.
- The draft passes `npm run beats` without a throw (validator from J3-1).

**Report lists.** Before and after, same measures, against the job 2 draft: 435 shots, 383 studio and 52 scene; 75% text-only (236 `word` exhibits); 85 bare counters; 21 of 52 scenes on a generic exterior; 43 s median studio block. Add counts per template, per chart type, per set, and the list of rows that stayed flagged and why.

## J3-5 Render speed

**Goal.** Per-shot caching, so a change to one shot re-renders one segment. No video is rendered in this job, so the logic is built and tested on stills.

**Files it may touch.** `cli/historyStillCache.ts` (has `hash`, `treeHash`, `stillKey`), `cli/historyBench.ts`, `cli/historyBuild.ts`, `cli/historyGate.ts`, create `cli/historyStitch.ts` and `engine/previews/history_stitch.test.ts`. Spec: `tasks/T22_render_speed.md`. `cli/paige.ts` only to add the guard in item 4.

**Work.**
1. Segment key per shot from the shot's props hash plus the engine hash plus asset hashes (extend `stillKey`; keep the old function working).
2. A plan step that lists which shots changed against a stored key list and which need re-rendering.
3. A stitch step in `cli/historyStitch.ts` that joins segment files in order. **The stitch test uses ffmpeg to make tiny synthetic segments from PNG stills** (for example three 2-second 160x90 segments built from existing golden PNGs) and joins them. No Remotion video render is run. Say in the report exactly which stills and which ffmpeg command.
4. A `FINAL_OK` guard (create): a final render of a history project refuses to start unless the file `projects/<name>/FINAL_OK` exists. Only the owner creates that file; Codex never creates one. Test that the guard refuses when it is missing.
5. Cost hint per shot (cheap, medium, heavy) from template and layers, printed by `npm run beats`.
6. Write the estimate method for a 45-minute video in `codex/review/reports/J3-5_report.md`: inputs, formula, and every assumption stated. It is **not measured by rendering**; label it an estimate.

**Acceptance.**
- `npx tsx --test engine/previews/history_stitch.test.ts` passes: changing one shot's props changes exactly one key; the stitched file has the expected frame count (`ffprobe`).
- The `FINAL_OK` guard test passes, and no `FINAL_OK` file exists in the repo (`git ls-files | grep FINAL_OK` is empty).
- `npm run beats -- obama_bailout` prints cost hints and the props hash is unchanged.

**Report lists.** What is measured (stills, hashing) and what is not (video encode, GPU, full-video throughput). The estimate, with a plain list of its assumptions.

## J3-6 Sound

**Goal.** One cue table drives the sound slots. No audio is made.

**Files it may touch.** create `engine/src/history/sound.ts`; `agents/sound/history_sfx.py`, `agents/sound/history_slots.py`, `agents/sound/history_mix.py`; `engine/src/history/transitions.ts` (names only); `engine/previews/history_sound_test.py`, create `engine/previews/history_sound.test.ts`. `Movers.tsx` is read-only: import `MOVER_SOUND` from it.

**Work.**
1. `sound.ts` holds the single cue table: every mover sound name in `MOVER_SOUND` and every transition cue kind in `TRANSITION_CUE` (`whip`, `iris`, `scroll_wipe`, `fade`, `match_cut`, `flash`, `card_pop`) mapped to a slot from the `SLOTS` list in `history_slots.py`, or to `null` (silent). Export it as JSON to `out/history_format/sound/cue_table.json` with a small script; the Python side reads that file (or a checked-in copy generated from it, with a test that they match).
2. `history_sfx.py` uses the table. Today its `MAP` knows `whip`, `scroll`, `spotlight`, `pop`, `reveal` and `event`; connect the T15 kinds. A slot with no audio file stays silent. Generate no audio and add no audio file.
3. Owner rules as tests: no thud and no stamp (the "bump"); no game blips; no sound on slam text. The test fails if the table maps any cue to a slot, or a slot name, matching those, or if any slam-text cue has a non-null slot.

**Acceptance.**
- `npx tsx --test engine/previews/history_sound.test.ts` passes: every mover sound and every transition cue kind appears in the table; the three owner rules hold.
- `python engine/previews/history_sound_test.py` passes.
- `git status --short` shows no new `.wav`, `.mp3` or `.ogg`.
- Every slot in the table is silent by default (value `null` unless the owner has already filled it in `history_slots.py` config).

**Report lists.** The full cue table. Slots still empty, so the owner can fill them by ear. Cue kinds with no slot that fits (a request to the owner, not a choice).

## J3-7 Close-out

**Work.** Re-run: `npx tsc --noEmit -p .`, every `engine/previews/*.test.ts`, `npm run golden`, `npm run menu` (twice, no diff), `npm run beats -- _showcase`, `npm run beats -- obama_bailout` (props hash `66915bf4...d282`). Update `review/QUEUE.md` and `tasks/ORDER.md` for job 3. Write one summary report `review/reports/J3-7_report.md` with the result of each command, each step's commit, and everything left open.

**Acceptance.** All commands above pass or are listed in the report as failing with the exact error. Nothing under `projects/` shows in `git status`.

## Not in this job

Anything that draws. Claude's own queue is `tasks/ORDER.md` (T23 Video 13 restage waits for the owner to reopen it).
