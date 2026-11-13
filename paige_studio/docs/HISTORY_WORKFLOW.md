# History documentary workflow

## 11 November 2026: deeper benchmark and independent prototype

This workstream is for future history videos. Episode 13 is parked. Use standalone synthetic fixtures to develop the reusable workflow, then prove it on a new, independently sourced history passage. Keep the approved Paige art as the sole presenter identity. Guest and historical cast art is a separate library.

### What was reviewed

The first pass manually reviewed 310 overview stills, plus eight motion sheets with four-second sample windows. The deeper pass reviewed **all 25 candidate sequence sheets**, in timestamp order within each sheet, covering **489 candidate intervals**, with **1,467 displayed frame positions and 1,359 distinct source frames**. Early, middle and late samples use the closest retained frame inside each interval. Very short or visually static intervals can repeat a still. These counts describe this pass and overlap with the initial overview. The full 92,837-frame decode supplied the candidate index. The 488 change flags can represent a cut, reframe, effect, character entrance or map overlay. This review uses visible changes. It does not infer the narration cue from pixels.

The local folder `out/ziro_workflow/` contains `candidate_sequences.csv`, `sequence_01.jpg` through `sequence_25.jpg` and the sheet builder. It reads the earlier native frame index and stills. The first sheet covers 00:00–01:44. The last includes the final end-card beats. Media and extracted reference images remain local.

### What the denser review changes

| Time / intervals | Progression seen across the samples | Production rule |
| --- | --- | --- |
| 00:00–00:45 / 1–8 | Map date and push → room with successive cargo/prop reveals → artifact annotated in place → another room → neutral presenter checklist → wide crowd count → shop and museum. | Change the visual question and the scale, from where, to what happened, to how we know. Use annotations inside a shot as a distinct editing tool. |
| 01:17–01:46 / 14–22 | Presenter leads into a held book, several pages change while hands and paper position persist, then map and title. A scroll later carries a recurring chapter index. | Build a short evidence-spread template and a distinct chapter locator. Preserve the same page anchors when images swap. |
| 03:59–04:29 / 43–54 | The same exterior and two actors persist for about 30 s. Gestures, animal entrances, fence, reactions, framing and a sign take turns. | Give each set a sequence of states. Preserve character sides and the horizon while the set advances. A meaningful prop reveal can carry a beat without a cut. |
| 06:06–06:40 / 66–74 | Court layout holds while the speakers alternate, props accumulate, and a brief presenter cameo and thought graphic interrupt it. | Store blocking, active speaker, reaction and inset graphics as editable timed tracks over a shared set. |
| 10:21–10:50 / 103–109 | Work gang and repeated silhouettes occupy the same wide set. The action shifts from a group task to individual outcomes, and the cast arrangement changes. | Use repeatable group blocking, depth bands, phase offsets and state changes. Preserve a readable lead action in the foreground. |
| 13:15–13:43 / 130–135 | Pie segments accumulate; cut to fields; a cross-section links the field to irrigation; an evidence image and a water-height diagram explain different parts. | Pick a diagram for the relationship: share, process, vertical level, quantity or comparison. Reuse a palette token for the same concept across families. |
| 17:46–19:29 / 183–201 | The workshop returns through several process steps. Timers, task props, cutaway evidence, then a pricing board changing row by row. | Make stage prop states, diagram and evidence cutaways interoperable. Use a batch of modular assets and a shared timing pass for the whole sequence. |
| 21:01–21:14 / 215 | Region first, then destination areas, progressive dotted routes, presenter over defocused map. | Keep terrain, time-specific shapes, routes, markers, text and screen-space presenter independent. Hold labels after settling the camera. |
| 27:25–28:26 / 273–279 | Reused court alternates with an overhead writing insert, then a split composition and a marked document. | Author a detail view or insert once per set. Use it when the viewer needs to read an action or artifact. |
| 35:59–36:36 / 339–347 | Dock tableau stays for ~37 s. Cargo arrives or changes, stamps and labels accumulate, the presenter enters briefly, then a fast wipe ends the block. | A continuing set can stay familiar for a full explanation. Reserve the fast transition for the end of a beat, and cue effects from the visible change. |
| 37:31–37:53 / 355–358 | Terrain establishes region, cut to court, return to a grayscale map with two strong region colors and an event stamp. | Provide both geographic continuity and a focused comparison mode. Color denotes a state or faction consistently; add words for interpretation. |
| 43:16–44:22 / 401–417 | A fixed exterior adds marks to the stone, the stone moves into an evidence view, color bands annotate it, then an exterior time-lapse changes the light and state around it. | Preserve identity when a prop becomes evidence. Use persistent element IDs so a stage object, close view and annotated evidence are easy to author in sequence. |
| 49:18–51:34 / 466–489 | Recap revisits many prior environments and props in shorter bursts before resolving in map, gallery, and presenter compositions. | Reuse the episode's visual vocabulary for a recap. Vary scale and retain matching objects so the sequence reads quickly. |

### Daily authoring flow

1. Break the verified script into **story blocks**. For each block write what the viewer should understand, whether the beat establishes place, demonstrates action, presents evidence, explains a mechanism or compares quantities, and the one piece of information that changes. Record the evidence source and any era/place limitations.
2. Pick a **set and shot family**. Create a block from map, staged action, proof, diagram or presenter as the story needs. Use the existing advisor to rank options by purpose and evidence availability. A recurring composition needs a new visual state or focus. Repeated decoration alone earns no new shot.
3. Reuse **blocking and assets** across the block. Set, period pack, floor/ground line, actor entrances and prop anchors are shared. Author wide, medium and detail framing with consistent screen direction. Add character poses, contact shadows and separate depth planes. Use lighting motivated by a window, lamp, daylight or fire.
4. Attach **reveals** to words or spans in the existing aligned narration. Typical events are marker, border, route, count, reaction, object swap, annotation and focus shift. Give each new element a readable hold. Keep viewport motion and overlays independently editable.
5. Review **the sequence** in the existing studio. Compare a full block and its cutaways, validate sources and boundaries, check phone-scale legibility, inspect the frame before and after changes, and run checker and syncaudit for real episode projects. Time the second use of each family to see whether it is ready for daily work.

### Build checkpoints

| Package | Status and acceptance |
| --- | --- |
| Standalone sequence fixture | Implemented in `engine/previews/history_workflow.tsx`. Two data-driven route variants share a 20-second map → stage → Paige mechanism composition. Uses existing authored cues, classic host and no episode assets. |
| Map kit | Fixture demonstrates vector overview, eased camera, place markers and progressive route. Next add geographically registered terrain, date/region layers, same-view comparison, responsive label placement, and explicit present-day versus historical source notes. Prove with two unrelated regions. |
| Sets and cameras | Fixture reuses the meeting room. Build period-specific interchangeable architecture and prop sets, day/dusk variants, foreground framing and a demonstrably reusable wide/medium/detail setup. |
| Stateful editing | Turn the fixture's simple holds and reveals into reusable authoring patterns: active speaker, prop state, evidence insert, focus handoff. Integrate authoring inputs with the existing planner/advisor and surface repetition of composition separately from reuse of a set. |
| Production pilot | New topic, one independently sourced 60–90 s block after the kit is usable. Measure build time, frame and cue correctness, edit quality and speed of authoring a second block. Episode 13 is out of scope. |

Render the fixture from `paige_studio` with `npx remotion render engine/previews/history_workflow.tsx HistoryWorkflow out/ziro_workflow/history_workflow.mp4 --scale=0.5 --concurrency=4 --gl=angle`. Use `HistoryWorkflowBaltic` for the second route. The route is a vector proof and the workroom is a staging placeholder. The next visual milestone is replacing that map presentation with terrain and giving the stage action an actual changing prop.

Verification: the Mediterranean fixture rendered all 600 frames at 30 fps and the Baltic map rendered 180 frames at 30 fps. Inspected the early and settled map, both stage caption states, and the board reveal with classic Paige. The first render exposed that a standalone HostLayout resolves the literal look name, so the fixture now uses explicit `paige`. Typecheck and planning tests passed. At this checkpoint the map has flat vector land and the stage advances through captions. Terrain, historical assets and timed prop actions are still open.

See [the visual production spec](HISTORY_VISUAL_SPEC.md) for the native-cadence study, per-shot construction rules and the implemented map desaturation cue.

## Active direction: a new visual package for future history videos

The existing workroom is a continuity study. Its cast, clothing, motions and room do not define the new look. Build a separate visual package for new videos, starting with fresh artwork and shot direction. Leave the existing library available for earlier projects. Continue using the studio's maps, timing, renderer and review tools.

Paige remains the approved channel presenter. The new visual package supplies a fresh supporting cast, environments, props, effects and staging. Any redesign or replacement of Paige requires the owner's approval.

### First visual pilot

Build a standalone 20–30 second sequence. Set it in a dockside tally room with two new supporting characters and an actual visible action. Keep the test illustrative until a specific period and location are sourced.

1. Establish the place with terrain and a timed locator. Cut to a wide room with a clear foreground edge, a work surface, a doorway and a view beyond it.
2. Stage a cargo handoff. Draw the clerk and porter with different silhouettes, clothing and front/profile views. Use distinct reach, contact, release and reaction poses with a clear point of attention.
3. Cut to the same cargo tag or tally in detail. Hold the readable state, then add the annotation. Preserve the prop's orientation and marks from the wide shot.
4. Use approved Paige beside the evidence for the explanatory beat. Keep the evidence dominant, and cut back to the result in the room if the narration needs it.

Start with one room palette, a lighting variant and the poses the sequence needs. Compare wide, medium and detail stills to the timestamped benchmark for legibility, depth, color hierarchy, expressive silhouettes, prop detail and whether each change advances the explanation. Render the full sequence before committing to a new rig or expanding the cast. Then author a second scene from the same package and measure what can be reused. The previous plan to expose the workroom study in the production editor is deferred until this visual pilot is ready.

### Dockside visual proof

The first ten-second standalone render is a new illustrated harbor room, two new supporting character silhouettes, and one persistent cargo crate with its tally tag. It follows a single timeline through wide, medium, detail and the return wide. The porter reaches the crate by 2.70 s, the cargo slides along the counter through 4.70 s, the clerk steadies it, and the insert reveals the tally change at 6.45 s. The tag update is an editorial illustration. It is not depicted as a hand writing a mark. The prototype is deliberately silent to isolate the edit.

This establishes one repeatable production unit: write a visual beat, define what changes, draw a set with enough room for three camera views, give the action a shared clock and prop coordinates, and cut into the detail when it answers the beat. The next checkpoint is the longer narrated pilot with the terrain lead-in and Paige's explanation. Once that works, time a second sequence using the same room and a different action to measure the actual reuse.

From `paige_studio`, run `npx remotion render engine/previews/history_workflow.tsx HistoryDocksidePilot out/ziro_workflow/dockside_visual_proof.mp4 --scale=0.5 --concurrency=4 --gl=angle`. The standalone proof uses original SVG art and generic period clothing.

Verification: the 960×540, 30 fps proof decoded all 300 frames. Inspected wide, shared grip, before/after tag, and the final wide. Typecheck passed. The supporting cast currently has profile staging and a single authored interaction.

### Dockside cast, color and camera revision

The supporting cast now lives in `engine/src/original/characters/DockWorker.tsx`. The porter wears a teal work coat, canvas apron and broad cap. The clerk has an oxblood coat, trim, buttons and a different profile and hat. Each has a constructed face, separate trouser and boot shapes, a shoulder-rooted sleeve, a cuff that follows the wrist, and a timed blink. The arms follow the crate contact points from the existing action. These are profile-specific supporting actors for the pilot. Paige's host artwork is independent.

The dock palette separates a cool harbor window and ambient shadows from amber light at the work surface. The crate and tag use a warmer value range so they remain readable between the cast. Added a reflected light shape on the floor and edge falloff through the same world-space view.

The shot progression now includes motion inside the shots:

- 0–1.60 s: shallow push toward the work surface while establishing the window and room.
- 1.60–5.80 s: cut to a medium two-shot, then truck right with the crate during the handoff.
- 5.80–8.00 s: cut to the tag, then ease in around the tally reveal and hold.
- 8.00–10.00 s: return wide and pull back from the resolved action.

Render `HistoryDocksidePilot` as before. The latest local output is `out/ziro_workflow/dockside_character_camera.mp4`. The pilot is silent. Front/rear designs and a generalized full-body rig remain open. The narrated terrain → action → evidence → Paige sequence is the next integration proof.

Verification: the revised ten-second MP4 decoded all 300 frames. Inspected the establishing push, shared crate contact, both sides of the tally reveal, and the final pullback. Typecheck passed. The original dockside preview is retained locally for comparison.

### Close reconstruction checkpoint

The dockside redesign is parked as a prior study. The active benchmark is the user's supplied MP4, using matching-timestamp visual comparison. The first reconstruction is the grain-room shot at approximately 00:06.87–00:14.13. `HistoryGrainRoomStudy` redraws the room, warm wall and floor, blue and red frieze, doorway and palm, foreground foliage, shelf and pottery, large-head supporting cast, grain sacks, reed screen, white puff masks, and final reaction and labels as SVG. No footage or extracted frames are used in the render. This shot does not contain the channel presenter. Use approved Paige for presenter shots.

Compare local source stills at 00:08.8 and 00:13.0 against the corresponding proof frames. The original framing and beat are close targets. Glyphs, linework, acting and the detailed camera movement remain approximations in this first reconstruction. The proof is silent and independent of production projects. For future shots, build against one matched reference pair at a time before combining them into a sequence.

From `paige_studio`, render with `npx remotion render engine/previews/history_workflow.tsx HistoryGrainRoomStudy out/ziro_workflow/grain_room_reconstruction.mp4 --scale=0.5 --concurrency=4 --gl=angle`.

Verification: the seven-second silent reconstruction rendered and decoded all 210 frames. The matching-timestamp comparison is `out/ziro_workflow/grain_room_comparison.jpg`. Typecheck passed.

### Connected opening checkpoint

`HistoryGrainSequence` is a 572-frame visual proof at 30 fps. The 206-frame locator moves from a wide terrain view to the Nile Delta. A direct cut lands on the approved 210-frame grain-room composition and its prop and reaction beats. The next cut holds the whole manuscript plate before a red catalogue stamp, a caption and the existing Paige enter on separate cues. The prototype is silent. The stamp identifies the plate. It does not identify a specific translated line on the scan.

Local image sources:

- Egypt terrain is NASA GIBS Blue Marble shaded relief, WMS 1.1.1 EPSG:4326, bounds west/south/east/north `[-30, 0, 85, 65]`, 2400×1357. [NASA geographic imagery documentation](https://nasa-gibs.github.io/gibs-api-docs/gis-usage/)
- Berlin P 3038/A is a museum manuscript scan by Sandra Steiß, CC BY-SA 4.0. The scan is shown whole with attribution and a separate catalogue stamp. [Museum collection record](https://id.smb.museum/object/1389066/) · [Scan and license](https://commons.wikimedia.org/wiki/File:Papyrus_Berlin_3038_(A).jpg)

To recreate local assets and render, run from `paige_studio`:

```powershell
$public = 'out/ziro_workflow/terrain_public'
New-Item -ItemType Directory -Force "$public/assets/maps","$public/assets/documents" | Out-Null
curl.exe -fLsS 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326&BBOX=-30,0,85,65&WIDTH=2400&HEIGHT=1357&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=&FORMAT=image/jpeg' -o "$public/assets/maps/egypt_region.jpg"
curl.exe -fLsS 'https://upload.wikimedia.org/wikipedia/commons/6/60/Papyrus_Berlin_3038_%28A%29.jpg' -o "$public/assets/documents/berlin_3038_a.jpg"
npx remotion render engine/previews/history_workflow.tsx HistoryGrainSequence out/ziro_workflow/grain_opening_sequence.mp4 --public-dir=$public --scale=0.5 --concurrency=4 --gl=angle
```

Verification: typecheck passed and all 572 rendered frames decoded. Inspected adjacent frames at both hard cuts and the evidence hold, stamp, credit and Paige cameo.

## Narrated story-block authoring

The production unit is a reusable visual block with a job, a source, and a change the viewer can see. Build the episode from a sequence of these blocks. Use the reference's map, reenactment, evidence and presenter rhythm when it serves the story. A single illustrated set can carry several beats through changes to props, cast reactions, labels and framing.

1. **Plan the sequence before drawing.** For every block, identify the claim, evidence or illustration, visual job, required set or map, and the ending state. The episode outline tracks the visual question from one block to the next. Reuse a set for a continuing action. Change the framing or show evidence when the viewer needs a new kind of information.
2. **Create one asset pack per recurring place or concept.** Keep terrain and geographic overlays registered, character views and poses grouped with their clothing, and set planes separate from action props. Give any prop that carries the explanation the same position and identity across wide, medium and detail views. Keep Paige as the approved presenter.
3. **Record and align the narration.** Export a WAV from Voice Studio. Transcribe it without prompting for the script, then read the mismatch report before making timing decisions. Adjust the recorded line or anchor when the intended phrase is absent or ambiguous.
4. **Author cuts and events against spoken phrases.** Use specific phrases within a block for its start, camera move, map pin, prop reveal, mark, evidence stamp or presenter entrance. Keep animation durations separate from cues so a reveal can start on a word and settle before the next one. The frame compiler rejects missing, ambiguous or out-of-block cues and out-of-order cuts. Re-voice and regenerate the alignment to retime the same edit.
5. **Render a short proof and check reuse.** Review it at normal speed with narration. Inspect both sides of hard cuts, confirm the actual evidence and credit, and check pause lengths and holds. Build a second block using the same camera or prop recipe with different material. Record authoring time and manual overrides before using the package for a long episode.

### First narrated proof

`engine/previews/grain_plan.json` contains the script and block cues for the Egypt proof. The preview uses the registered terrain locator, the approved grain-room animation and the whole Berlin Papyrus plate with a catalogue stamp. The scripts and frames stay independent of Episode 13. The narration is a local Voice Studio proof using speed 1.2 and 64 steps. Whisper large-v3 reported 47 words and zero script differences.

From `paige_studio`, after acquiring the two images listed in the connected opening checkpoint, export the plan's three script paragraphs to `out/ziro_workflow/terrain_public/audio/grain_pilot.wav` and run:

```powershell
python agents/align/history_preview.py engine/previews/grain_plan.json out/ziro_workflow/terrain_public audio/grain_pilot.wav out/ziro_workflow/grain_narration.props.json
npx remotion render engine/previews/history_workflow.tsx HistoryGrainSequence out/ziro_workflow/grain_narrated.mp4 --props=out/ziro_workflow/grain_narration.props.json --public-dir=out/ziro_workflow/terrain_public --scale=0.5 --concurrency=4 --gl=angle
```

`history_blocks.ts` is reusable across preview compositions. In this proof the shot recipes are composed in TypeScript and their word cues are editable in JSON. Full episode planning, Review UI authoring, an episode render from these blocks, and a second subject proof are still open.

Verification: the narrated pilot renders 571 frames (19.03 s) with AAC audio. Checked the cuts at frames 155 and 359, the room reveal at frame 285, the stamp at frame 499, and Paige entering at frame 519. Tested missing, ambiguous and out-of-block phrases, and confirmed that shifting aligned words by one second shifts a cut by 30 frames. Typecheck and full MP4 decode passed. Whisper was used for transcript verification. Subjective narration quality has not been signed off.

**Production template handoff.** [History templates in production](HISTORY_PRODUCTION.md) documents the three reference-derived templates and the repeatable draft, build, check, sync and review workflow.
