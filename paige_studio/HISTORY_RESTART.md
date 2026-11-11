# Paige Studio history workflow handoff

> **11 Nov 2026: read [ZIRO_STYLE_BIBLE.md](ZIRO_STYLE_BIBLE.md) first.** The owner decided history videos adopt the Ziro format wholesale. That file has the measured numbers from three reference videos, the shot catalogue, and the station workflow. Where it disagrees with this note, it wins.

## Start here

**Goal:** Build a reusable way to make original Paige history documentaries with the visual quality and editorial pacing we admire in Ziro History. The production target is videos over 40 minutes, with an eventual daily cadence. Paige is the approved host. Supporting characters, sets, diagrams and animation belong to our own production. The reference frames are for analysis.

**Current status:** We have a working pipeline and a four-minute chapter proof. There is no 40-minute episode in production in this workstream. The synthetic 42-minute test verified timing and chapter handling. It did not contain a finished edit. Egypt has a separate sourced draft for a possible future pilot. Episode 13 is outside this workstream.

**Why the plane:** The Wright Flyer gave us a small independent subject with a map, a physical action, a real photograph and a telegram. It let us test whether the templates worked beyond the Egyptian material. The 4:11 Wright Flyer chapter is an internal workflow test. Park the topic here unless the owner explicitly selects it for an episode.

**What the quality comparison shows:** The Wright proof is visibly simpler than the Ziro reference. It establishes that character cues, props and cameras can work together. It still lacks the reference's density of meaningful action, composition changes, prop detail and visual hierarchy. The close grain-room study is a more direct comparison at matched timestamps. Inspect it alongside the reference motion sheets before designing the next production-quality scene.

Repo root: `C:/Users/user/Documents/GitHub/MS-paint-Video-Workflow`. Paths below are relative to that root unless stated otherwise. Work on `paige`. Read `CLAUDE.md` and `paige_studio/CODEMAP.md` before changing code. Keep source MP4s, reference frames, narration and previews local. Preserve the approved Paige host. Keep Episode 13 and Noesis assets out of this workstream.

## Ziro reference inventory

| What | Location |
| --- | --- |
| Original MP4 | [The ENTIRE History of Ancient Egypt in 51 minutes [NO AI].mp4](<../The ENTIRE  History of Ancient Egypt in 51 minutes [NO AI].mp4>) at the repo root. Verified 1920 × 1080, 30 fps, 92,837 video frames and about 51:34.6. There are two spaces after ENTIRE in the filename. |
| Individual retained frames | [Native frame folder](out/obama_bailout/ziro_reference/native/frames/) contains **5,250 stills**. The `obama_bailout` directory name is a legacy scratch location for the reference. |
| Full frame index | [frame_index.csv](out/obama_bailout/ziro_reference/native/frame_index.csv) has **92,837 rows**, one per decoded frame, with frame number, seconds, difference score, candidate flag and retained-still filename where available. Verified **488 change flags** and **5,250 sample entries**. |
| Earlier extraction and contact sheets | [ziro_reference](out/obama_bailout/ziro_reference/) contains the earlier `frames/`, `overview_01.jpg` through `overview_07.jpg`, `opening.jpg`, `motion_sheet.jpg`, `motion_later.jpg`, frame/timestamp CSVs and thematic subfolders including `interior`, `map_push`, `territory`, `river_reveal`, `artifact`, `portrait`, `reenactment` and `cut`. |
| Full-video sequence review | [ziro_workflow](out/ziro_workflow/) contains `sequence_01.jpg` through `sequence_25.jpg`, [candidate_sequences.csv](out/ziro_workflow/candidate_sequences.csv) and [build_sequence_sheets.py](out/ziro_workflow/build_sequence_sheets.py). The CSV maps interval, start/end frame, early/middle/late sample frames and sheet filename. The builder reads the native index and stills above. |
| Dense motion study | In [ziro_workflow](out/ziro_workflow/), use `opening_precision.jpg`, `prop_precision.jpg`, `dock_precision.jpg`, `territory_precision.jpg`, `artifact_precision.jpg`, their corresponding `*_motion.csv` files, and `measure_motion.py`. |
| Matched reference and Paige frames | [grain_room_comparison.jpg](out/ziro_workflow/grain_room_comparison.jpg) compares the source and our redraw at about 00:08.8 and 00:13.0. The same folder contains `reference_grain_room.jpg`, `reference_grain_room_after.jpg`, `reference_papyrus_insert.jpg`, and `grain_room_reconstruction.mp4`. |

The first manual pass reviewed **310 overview stills** and **eight short motion sheets**. The deeper full-video pass reviewed **25 sheets**, **489 candidate intervals**, **1,467 displayed positions** and **1,359 distinct source frames**. Each interval was sampled near its start, middle and end. The targeted motion pass decoded **2,460 native-cadence frame positions** across **82 seconds** in five windows and visually inspected **244 selected frames**. The manual passes overlap, so the totals should not be added. The entire source was indexed, but it was not inspected frame by frame by eye. Change flags can mark cuts, reframes, entrances, effects or overlay changes.

The MP4 and the extracted frames are local. `paige_studio/out/` is Git-ignored. A fresh checkout needs the local reference pack copied over or the original MP4 reprocessed. Before cleaning local storage, preserve the MP4, the native frame index and stills, and the Ziro workflow folder.

## What we learned from Ziro History

| Source time | Observation | What to build or use in Paige |
| --- | --- | --- |
| 00:00–00:18 | A moving terrain map carries a date independently of the camera. A direct cut lands in a staged room. Local masks reveal new props and actors react, then the edit cuts to an artifact. | Separate map camera, labels and date. Cue props, masks and reactions independently. Keep enough time after each reveal to read it. |
| 01:17–01:46 | A held book changes pages while its framing and anchors persist. Map and chapter imagery follow. | Reuse the book framing and replace only the evidence. Keep page turns synchronized to narration. |
| 03:59–04:29 and 06:06–06:40 | Exterior and court scenes hold the same set through several actions and reactions. Framing changes while character sides and landmarks stay consistent. | Build wide, medium and detail views of the same set. Track the active actor, prop state, reaction and focus separately. |
| 10:21–10:50 | Groups are arranged by depth. Movement and changes in formation direct attention toward individual outcomes. | Build crowds with distinct foreground, midground and background roles, offset movement and a readable lead action. |
| 13:15–13:43 | The edit alternates proportions, landscape, a cross-section, evidence and a water-level explanation. | Pick a diagram based on what it explains. Reuse color meaning across different graphics. |
| 17:46–19:29 and 27:25–28:26 | Recurring sets gain new props or information as a process advances. The edit uses overhead inserts, documentary close-ups and boards when a wide scene cannot show the detail. | Author multiple states and an insert camera per set. Move between action and evidence on the narration beat. |
| 21:01–21:14 and 37:31–37:55 | Maps add places and routes progressively. Terrain can desaturate while colored regions remain prominent. A short stamp appears after the geography is established. | Keep the terrain, historical shapes, routes, pins, text and presenter independent. Make label readability part of map review. |
| 35:59–36:36 | A dock remains identifiable for roughly 37 seconds while cargo, labels, gestures, framing and a brief presenter entrance change. | Reuse a set across a sequence. Give every hold a visible change or new information. Use the outgoing effect at the end of the block. |
| 43:16–44:22 | A recurring stone moves from the stage to an evidence view. Colored annotations and a time-lapse change its meaning while its identity stays recognizable. | Keep the prop recognizable across set, close-up and diagram. Show time passing through a stable landmark and changing light or state. |
| 49:18–51:34 | The recap returns to established sets and evidence at a faster pace. | Reuse images and locations as motivated callbacks, with new framing or context. |

**Visual quality checklist**

- **Composition and depth.** Use distinct background, actor/prop and foreground planes. Build consistent perspective, ground lines, contact points and camera-safe edges. Use lower contrast behind the subject. In a continuing set, preserve actor sides, horizon and key prop positions.
- **Character and clothing.** Give supporting actors distinguishable profiles, faces, garments and silhouettes. Keep sleeves and coats attached through poses. Check hands at prop contact, feet on the floor, and profile clothing at every camera angle. Keep Paige's approved art.
- **Color and lighting.** Pick a base, shade, light, trim and emphasis palette per location. Give windows, lamps or daylight a clear direction. Add contact shadows and cast shadows, light spill and restrained foreground contrast. Test a second lighting state using the same set.
- **Camera and acting.** Use a wide shot to establish the scene, a medium shot to show a choice or reaction, and a detail shot when an object matters. Stage preparation, action and settle. Use reaction when it changes the viewer's understanding. Keep labels stable in screen space.
- **Editing and evidence.** Switch between geography, action, evidence and explanation as the narration changes. Show the intact source before a crop or annotation. Review at normal speed and at small size. Place effects where an actual change occurs. The frame study did not establish Ziro's exact narration or audio production process.

For the full interval breakdown and native timestamps, see [HISTORY_WORKFLOW.md](HISTORY_WORKFLOW.md) and [HISTORY_VISUAL_SPEC.md](HISTORY_VISUAL_SPEC.md). These also log the early dockside, day/dusk workroom, territory and grain-room studies.

## What we built in Paige Studio

| Package | Implemented and checked | Owning files or entry point |
| --- | --- | --- |
| Terrain and map overlays | Registered terrain, camera moves, base desaturation, pins, timed routes and timed regions. Two terrain proof areas and later live episode uses. | `engine/src/layers/map.ts`, `engine/src/schema.ts`, `library/historyProduction.ts` under `paige_studio/`. |
| Visual studies and templates | Dockside interaction and original supporting profiles, period workroom with day/dusk variants, grain-room reveal, terrain-to-room-to-artifact opening. Reusable locator, evidence, book, comparison, scribe and grain-room templates. | `engine/previews/history_workflow.tsx`, `engine/previews/history_visuals.tsx`, `library/templates/`. |
| Narration timing | Matches specific aligned phrases to cuts and events. Rejects ambiguous or missing cues. A 42-minute synthetic fixture checks 360 contiguous blocks and seven chapters. | `engine/previews/history_blocks.ts`, `history_blocks.test.ts`, `history_scale.test.ts`. |
| Native action stages | Editable camera keys, prop paths, narration-cued poses, and original supporting cast in dunes and workshop sets. Reusable wide, medium and detail framing, with parallax. | `stage-history-action`, `library/historyProduction.ts`, `engine/src/original/scenes/documentary/OriginalStage.tsx`, `DocumentarySet.tsx`, `engine/src/original/actions/performance/stagePerformance.ts`, `engine/src/paint/objects.ts`. |
| Scene planning | First-cut report works before or after voice. It recommends template families and checks media readiness, repeated images and opening holds. Studio edits existing action tracks, previews alternatives, and queues source-bound choices. | `cli/historyBuild.ts`, `library/historyFirstCut.ts`, `review/app/HistoryActionProposal.tsx`, [SCENE_PLANNING.md](SCENE_PLANNING.md). |
| Production build and review | `historybuild` dry-runs or installs a checked plan, respects queued choices and records receipts. Chapter boundaries feed timeline, sidebar, metadata, music and chunking. Cue-aligned sound effects and standard source credits work. | `npm run historybuild`, [HISTORY_PRODUCTION.md](HISTORY_PRODUCTION.md). |
| End-to-end tests | Egypt narrated opening and 52-second template pilot. Wright 42-second cross-topic test, two original-cast staging actions, then a 4:11 chapter with 39 shots, four chapter groups, Voice Studio, Whisper, music, effects, title and thumbnail. | [HISTORY_CHAPTER_PROOF.md](HISTORY_CHAPTER_PROOF.md), local projects and outputs below. |

### Local project and output inventory

- **Egypt template proofs:** `paige_studio/projects/history_workflow_pilot/` and `paige_studio/projects/history_template_pilot/`. The latter's [52-second preview](out/history_template_pilot/clip_0.mp4) exercises six templates. `paige_studio/out/ziro_workflow/` holds the silent and narrated grain-room proof clips, terrain studies and dockside/workroom renders.
- **Wright cross-topic proof:** `paige_studio/projects/history_wright_pilot/`. Local [42-second initial cut](out/history_wright_pilot/clip_0.mp4), [9-second launch action](out/history_wright_pilot/clip_24.mp4) and [chapter transition](out/history_wright_pilot/clip_15.mp4). The initial cut precedes the action rebuild.
- **Original-cast staging proof:** `paige_studio/projects/history_wright_staging/` and [two actions on the same dunes set](out/history_wright_staging/clip_18.mp4).
- **4:11 Wright chapter:** `paige_studio/projects/history_wright_chapter/`. [Script](projects/history_wright_chapter/script.md), [final scene plan](projects/history_wright_chapter/scratch/plan.json), [first-cut report](projects/history_wright_chapter/scratch/first-cut.json), [Whisper audit](projects/history_wright_chapter/scratch/alignment.tight.audit.json) and [sync audit](projects/history_wright_chapter/review/sync_audit.md). Open it from `paige_studio` using `npm run review -- history_wright_chapter`. [Output folder](out/history_wright_chapter/) has clips starting at 0, 17, 56, 177, 208 and 239 seconds, [thumbnail](out/history_wright_chapter/thumbnail-preview.png) and [packaging text](out/history_wright_chapter/packaging-preview.txt). The checker reported zero errors and three warnings. Sync audit reported zero issues. Six clips decoded cleanly. A full watch and listening pass is still pending.
- **Feature-length Egypt draft:** [Ancient Egypt Writing Pilot](<../02_UPCOMING_PIPELINE/Ancient Egypt Writing Pilot/>). Has research, sources, script, visual plan and research requests. Last recorded draft was 3,930 spoken words. Production voice and a finished edit were never made for this draft.

### Git checkpoints

| Commit | What it contains |
| --- | --- |
| `6f07051`, `fab8a6b` | Visual specification, map focus, registered terrain and territory controls. |
| `ca7334e`, `007b118`, `b8191da` | Dockside artwork, matched grain-room study, then connected Egypt opening. |
| `77ff8a6`, `5e71a2e`, `94bd0fc` | Narration cue compiler, history build workflow and extended templates. |
| `593fbcc`, `4cabb09` | Separate Egypt research and script draft. |
| `0d3acbe`, `ba3d05a` | Wright cross-topic proof and native action/camera tracks. |
| `2fbb496`, `5054381` | Studio action editing, planning integration and narration-aligned chapters. |
| `3fa675a`, `67783c2` | First-cut planning and four-minute chapter proof, then scope and restart note. |

## How we make an episode with this workflow

1. Pick an original topic, establish its opening promise and verify the source material. Outline chapters with a clear progression. Write the script and record which claim, action or relationship each visual beat must show.
2. Make a story-block plan with source links, visual intent, opening phrases and the anticipated map, evidence, set, action or diagram. Run the first-cut report before recording to find missing assets and repeated visual choices. Get required source images and register provenance.
3. Generate the approved narration in Voice Studio, check the transcript with Whisper and listen for delivery problems. Make pickups or trim excess pauses. Use the final aligned audio as the clock for the edit. The Wright proof used speed 1.2 and 64 steps. Treat those as the settings of that proof and judge pacing from the actual audio.
4. Author the native templates and original artwork. Cue camera and prop changes from words in the script. Use maps for geography, staging for actions, documents for evidence, and graphics for relationships. Keep the host appearances motivated. Set chapter markers on blocks.
5. Run a dry build, install the base, compare visual alternatives in Studio, queue the preferred shots and rebuild. Add music and deliberate effects. Run the checker, sync audit and short clips, then review continuous sequences at normal speed.
6. Develop the title, thumbnail and opening as one promise. Finish chapter metadata and source credits. Follow the existing episode sign-offs for final export.

Commands from `paige_studio/`:

```powershell
npm run historybuild -- PROJECT PLAN.json --plan
npm run historybuild -- PROJECT PLAN.json
npm run historybuild -- PROJECT PLAN.json --apply
npm run check -- PROJECT
npm run syncaudit -- PROJECT
npm run clip -- PROJECT START_SECONDS LENGTH_SECONDS
npm run review -- PROJECT
```

## How much is left

The core pipeline is usable. The biggest remaining work is the visual library and the quality of the sequences we make with it. There is no reliable percentage complete. We have one short authored proof, plus a synthetic timing test at feature length.

1. **Close the visual quality gap on one sequence.** Pick one of the strongest sustained reference passages, such as the dock or court. Compare matched frames at the start, action changes, reactions and exit. Build an original 20–40 second scene with richer silhouettes, clothing, foregrounds, contact shadows, motivated light and visible actions. Use the same set for a second, different action. Judge the result at phone size and at normal speed.
2. **Expand the reusable artwork and motion library.** Add period-specific garments and props, side and three-quarter views, grounded movement, transitions between poses, convincing hand contact and moving crowds. The current workwear and environments are illustrative and limited in historical range.
3. **Make historical maps routine.** Prepare sourced boundaries for the required periods, add a repeatable label-placement pass, and prove the same recipe on unrelated geographies. Existing terrain and overlay timing are ready to reuse.
4. **Strengthen scene selection and editing.** The first-cut report is advisory. Improve how we turn a sourced script beat into the first composed shot and catch template repetition across a chapter. Finish a continuous viewing and listening pass of the Wright proof. Review any long holds and the mix where effects and narration overlap.
5. **Prove an actual long episode.** Select an original topic for production when ready. Author and review all chapters, run the standard sign-offs, and measure hands-on time for research, writing, assets, animation and revision. Use the measurements to decide what slows daily production. Rendering and timing tests alone cannot establish that cadence.

## Paste this into the next AI session

> Read CLAUDE.md and paige_studio/HISTORY_RESTART.md. Check git status on paige. We are building the reusable Paige history workflow. Keep Paige as the host. The Wright Flyer is a parked 4:11 test and there is no feature-length video in production in this workstream. Start with the Ziro frame inventory and the matched visual studies in the handoff. Use the reference to improve our own set detail, color, lighting, character acting, camera changes, maps and evidence edits. The next quality target is one original 20–40 second character-led sequence reviewed against a specific reference passage, with the same set proven on a second action. Keep the local media out of git and document what changed and what still remains.
