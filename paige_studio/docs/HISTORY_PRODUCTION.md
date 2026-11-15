# History templates in production

Use this page to author a new history episode with the reference layouts. The research and frame breakdown are in [History workflow](HISTORY_WORKFLOW.md) and [History visual spec](HISTORY_VISUAL_SPEC.md). Paige is the presenter. The maps and evidence are independent source assets, and the reconstructed room is a silent illustration.

## Templates and the reference beats

| Template | Reference | Inputs and timing |
| --- | --- | --- |
| `full-history-locator` | 00:00–00:06.87 and regional map passages | Register the source terrain, choose wide and close centers, then cue the camera and single pin. The locator stays editable in the normal map layer. |
| `full-history-grain-room` | 00:06.87–00:14.13 | Use the illustrated room recipe only for this grain demonstration. Cue the first screen, then the masked reveal and reaction. The artwork is shared. The room is rendered to a silent clip because it uses a custom scene composition. |
| `full-history-evidence` | 00:14.13–00:18.20, plus recurring artifact inserts | Hold a whole scan, add a timed stamp and caption, and optionally bring approved Paige into the corner. Supply the exact image dimensions, credit, and verified catalogue ID or descriptor. |

All three entries are in Studio’s **Scene templates** browser. Search for `full-history-`. The native templates can also be copied into a hand-authored `scenes.json` or builder. A rendered room needs its clip in the project. A new historical action needs its own reusable recipe and source plan.

## Author, build, preview

1. Start a normal new Paige Studio project. Write and source the script. For each beat, record what the picture should explain and the source link. Use the example plan at `engine/previews/history_production_example.json` as the authoring format.
2. Generate narration using the normal Voice Studio workflow, align it and check the transcript. Set the existing project’s `audio` and `words` entries to the aligned pair. Use 30 fps. Keep the narration separate from animation clips.
3. Put the terrain and document assets in the project and log their file, source, license and credit in `assets/index.json`. In the plan, `start` is the phrase that begins a block. The first block may omit it to start at frame 0. Use a unique start phrase in the narration. Event phrases match within their own block. A phrase repeated across multiple blocks is fine. A phrase repeated within the same block needs a more specific anchor.
4. Run a dry build and review the cut frames and cue times. `--apply` installs the complete plan as the project’s scene list after passing the checker. Apply it to the episode you intend to build. The command logs prior scene and asset manifests, candidate scene JSON, checker issues, per-block cue frames, and whether it reused the animation. It keeps old clip files available. Concurrent changes to the scene list or aligned narration cause a retry message.
5. Open Studio to review the result. Run the standard checker, sync audit and short clip preview. Take the existing plan and preview sign-offs before a production export. Use the existing title, thumbnail, publishing and Shorts workflow after edit approval.

```powershell
npm run historybuild -- PROJECT PATH_TO_PLAN.json
npm run historybuild -- PROJECT PATH_TO_PLAN.json --apply
npm run check -- PROJECT
npm run syncaudit -- PROJECT
npm run clip -- PROJECT 0 30
npm run review -- PROJECT
```

`historybuild` uses the project’s existing aligned audio. A new recording changes the timings when its words are realigned. The animation clip key includes the action cues, duration and engine fingerprint. A repeated build with the same inputs reuses the silent clip. Rollback starts with the two `previous.*.json` files in the build receipt. Restore the scene and asset manifests together from the same receipt while the project is idle. The source media and prior render files remain available.

## End-to-end pilot log

The local project `history_workflow_pilot` uses one Voice Studio WAV, 31.27 s at speed 1.2 and 64 steps. Unprompted Whisper large-v3 matched the script exactly. The first section cuts from the Nile Delta locator to the animated grain room, then the Berlin manuscript. The second section reuses the locator and evidence templates for Thebes and the Met letter. That changed the geography, raster crop, evidence aspect ratio, annotation and cue timing without a renderer rewrite. The native map and evidence remained editable in Studio. [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/gis-usage/) · [Berlin scan and license](https://commons.wikimedia.org/wiki/File:Papyrus_Berlin_3038_(A).jpg) · [The Met collection record](https://www.metmuseum.org/art/collection/search/554654)

- Cuts are at frames 146, 354, 568 and 715. The room clip is 208 silent frames. The final Studio preview is 939 frames at 30 fps with AAC narration.
- The repeated phrase “follow the Nile” exposed global cue ambiguity. The compiler now scopes event matches to their block, including the final word of a phrase. Regression checks cover repeated in-block cues, repeated cut starts, and phrases crossing a cut.
- Initial preview emitted a missing loudness sidecar request. The pilot now has its generated `audio/history_pilot.levels.json` from the normal alignment meter. Source credits were increased to 40 px after checker review.
- Browser smoke test opened all five scenes, found the three templates through the normal search, and rendered the evidence example.
- Checker reports no errors. The retained warnings are held shots over six seconds and catalogue/license/credit numbers on screen. The sync audit reports zero errors and zero warnings. The shots with longer holds change state inside the block. The build receipt contains the exact findings.
- Reviewed both sides of all four hard cuts and the final Paige and evidence state. Full MP4 decode passed. Subjective listening and long-episode production timing still need a production pass.

This completes the script-to-Studio-preview path for these three templates. The library still needs the reference’s other recurring families, including the book/page spread, comparison charts and additional staged actions. The preview does not certify daily feature-length production, final approval or upload. Episode 13 was left out of the pilot.

Final verification: the dry build preserved the scene-manifest hash. The second apply recorded `reused: true` for the 208-frame room clip. The final checker reported 0 errors, 6 warnings and 3 notes. The sync audit reported 0 errors and 0 warnings. The standard 31.30-second Studio clip rendered in 13.49 seconds on this machine. This is render time only. The local final build receipt is `out/history_workflow_pilot/history-3584eb6f-a5b7-4c04-a48d-7764a81effda/build.json`.

For a fresh pilot checkout, download the Nile terrain and Berlin scan as documented in [History workflow](HISTORY_WORKFLOW.md#connected-opening-checkpoint). The Met letter image is available from the [museum image endpoint](https://collectionapi.metmuseum.org/api/collection/v1/iiif/554654/2250151/main-image). Save it as `assets/documents/met_hieratic_letter.jpg` and log the public-domain source before building.

## Extended template package

| Template | Reference and production controls |
| --- | --- |
| `full-history-book` | The book-spread passage around 01:20–01:33. Set two credited images per spread and bind each page turn to a word cue. The illustrated book is the display frame. The images retain their real source credits. |
| `full-history-comparison` | The reference's recurring quantity comparison graphics. Set two labels and values, then bind each reveal to its spoken quantity. This stays native and editable in Studio. |
| `full-history-scribe` | A reference-style action-to-detail pattern. A staged scribe makes an illustrative mark from right to left, with the reed tip attached to the ink path. Cue writing and the move into detail independently. The drawn mark is symbolic. [Met educator guide](https://resources.metmuseum.org/resources/metpublications/pdf/The_Art_of_Ancient_Egypt_A_Resource_for_Educators.pdf) |

`engine/previews/history_extended_example.json` shows all six templates in an eight-shot plan. Use the same `historybuild` commands above. The book accepts multiple turns and requires each source image in the project asset index. Its cache key includes image bytes and cue timings. The renderer stages only needed image inputs for custom clips. Both custom clips enter Studio as silent assets. Existing narration, scene checks and preview commands remain the entry points.

The local project is `history_template_pilot`. It extends the Egypt pilot with a book showing the Berlin plate and two museum views of the Thebes letter, a comparison of the two fragment lengths, and the scribe shot. Whisper matched 98.6% literally and returned digits for “eight” and “four”. After normalizing those two number spellings, there were no word differences. Single-digit English numerals can now anchor cues in either form. [The Met letter and measurements](https://www.metmuseum.org/art/collection/search/554654)

Run the timing tests from `paige_studio`:

```powershell
npx tsx engine/previews/history_blocks.test.ts
npx tsx engine/previews/history_scale.test.ts
```

The scale test compiles 360 synthetic contiguous blocks over 42 minutes, with no clip rendering. The [feature-length pilot plan](HISTORY_LONGFORM_PILOT.md) specifies the source-led episode and the measurements required to establish daily throughput.

Final extended verification: eight scenes, six searchable history templates in the browser, and a rendered book example. The final 52.40-second clip decoded all 1,572 video frames with AAC narration. The standard Studio clip took 22.93 seconds to render. Checked the book before, during and after its turn, the comparison before and after both spoken values, and the writing move and finished line. The comparison starts with both fragment labels visible, then reveals their measurements. Typecheck and cue regression tests passed. The 42-minute timing fixture compiled in 48 ms on this run. The checker reported 0 errors, 8 warnings and 8 notes. The warnings are opening holds and archival metadata numerals. The notes include old cached clips and a book image used inside a rendered clip. Sync audit reported 0 errors and 0 warnings. Receipt: `out/history_template_pilot/history-d55244ea-424c-4e15-aecc-4590651b2e67/build.json`. Preview and source media remain local.

## Choose a template by what the viewer needs to see

Use the benchmark to study shot construction, pacing and how visuals follow narration. Each Paige episode starts with its own topic, script, evidence and artwork. Keep the approved Paige host and build supporting characters, environments and props for the new story.

| When the script needs to show | Start with | Change during the shot |
| --- | --- | --- |
| Where an event happened | Terrain locator | Establish the region, settle the camera, then show the place marker. |
| How somebody did something | Staged action | Set the wide view, cue the action, then move closer to the part that explains it. |
| How we know something | Artifact inspection or book spread | Show the whole source, then reveal the detail that supports the line. |
| How two things compare | Comparison | Give the values a common unit or scale and cue each reveal to the narration. |
| What a fact means for the story | Paige or a diagram | Give the viewer one relationship to follow. Move back to the subject when a new place, action or source takes over. |

For each story block, record the spoken cue, its visual purpose, the setup to reuse, the one change the viewer must notice, and the source. When a location returns, keep the geography or set anchors stable. Change the action, scale or evidence focus so the return adds information. Judge pacing on the sequence with narration. Give a new label, document detail or comparison enough time to read.

## Next workflow test

Use a second, independently sourced passage with different geography and evidence to test authoring from a blank plan. Time the first and second use of each setup, record any manual code edits, and review the result at phone size. This will show where the Studio workflow still depends on custom authoring. Priorities are an editable stage with wide, medium and detail cameras, map routes and historical overlays, and a planner that turns a sourced script beat into a useful scene suggestion. The Egypt draft is available for later testing. Completing its runtime is a separate episode-production task.

## Cross-topic test: Wright Flyer

The [Wright Flyer example plan](engine/previews/history_wright_example.json) uses five narration-timed shots across four template families. It goes from the Atlantic coast to a first-flight photograph, a detail and full-frame book spread, the launch rail crop, and a comparison of the first and fourth flights. Paige appears briefly beside the original photograph. The map uses modern terrain as a locator. The two distances come from the Wrights' own account and the National Park Service's site record. [Library of Congress photograph](https://www.loc.gov/resource/cph.3a53266/) · [Wright account](https://tile.loc.gov/storage-services/service/mss/mss46706/mss46706-06007/mss46706-06007.pdf) · [National Park Service](https://www.nps.gov/places/3-four-powered-flights.htm)

- **Reuse.** The second evidence shot took a new crop, caption and cue. The book accepted a single spread with no turn. The map used new geographic bounds and camera centers. No engine edits were needed. Existing staged actions are specific to their subjects, so the test used a source crop for the rail. A staged demonstration with an editable prop track and wide, medium and detail framing is the next missing family.
- **Voice and cueing.** Voice Studio used the existing Paige profile at speed 1.2 and 64 steps. Whisper large-v3 misheard the opening of the first take's final paragraph. Rewording it and regenerating left two transcript differences, both spoken quantities rendered as digits. Bind cues to the aligned text, including `120 feet` and `852 feet`, and verify both values against the script.
- **Project setup.** Start from Studio's **New video** entry point, which installs the Paige paper texture. The hand-created fixture initially omitted it and the clip renderer returned a 404. Adding the normal channel kit resolved the failure. Use the dry build for cue timing and the sync audit to catch mismatches such as on-screen location labels absent from the narration.
- **Pacing and visual review.** The checker rejected the initial book and comparison holds over ten seconds. The revised cut uses a separate rail crop and brings the comparison in closer to the first value. The final checker returned 0 errors, 4 pacing warnings and 3 notes. Sync audit returned 0 errors and 0 warnings. The half-resolution clip decoded all 1,256 frames at 30 fps. Reviewed six sampled states at 384 × 216. Longer holds and the small book credits still need attention. The recorded 15.65 s is the preview command's render time. Per-setup authoring time was not measured.
- **Resume locally.** The working project is `projects/history_wright_pilot`. The preview is `out/history_wright_pilot/clip_0.mp4` and the final build receipt is `out/history_wright_pilot/history-64ee4684-c18e-4460-8d9e-c369a99fc489/build.json`. The plan is tracked. The assets, narration and preview stay local. The photograph was fetched from [the LoC image endpoint](https://tile.loc.gov/storage-services/service/pnp/cph/3a50000/3a53000/3a53200/3a53266v.jpg). Its two crops use pixel boxes `(250, 252, 790, 595)` and `(90, 420, 810, 690)` on the 1024 × 833 source. The map is NASA GIBS Blue Marble Shaded Relief Bathymetry, WMS 1.1.1 EPSG:4326, bounding box `-96,24,-62,44`, 2000 × 1176. [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/gis-usage/)

## Native action template

Use `stage-history-action` from the Scene templates catalog. In a history build plan, set `visual.kind` to `action`. Set `stage` to the existing background, ground, cast and overlay fields. Place the props in `props` and name each timed move with a cue from the block's `cues` table. Moves specify a destination `x` and `y` in stage coordinates and a duration in seconds. Use `shots` for camera zoom, focus and duration. A shot with no cue starts at zero. A duration of zero cuts directly. Moves on the same track must be ordered and fit inside the narration block. Different props can move together.

The compiler installs a native `stage` with the resolved scene-local times in `objects[].moves` and `camera.keys`. Adjust the plan and rebuild to retime it to the voice. These fields also work in hand-authored scene JSON. Studio previews the live scene and lists the template in its catalog. Use the review workflow below to adjust existing tracks.

The updated [Wright Flyer plan](engine/previews/history_wright_example.json) keeps the archival photograph and book ahead of the illustrated launch. Its dunes set has depth and camera parallax. The rail stays fixed, the truck rolls with the Flyer, and the Flyer separates while the truck remains on the rail. The three framings share one set. The action uses a schematic side view with illustrative timing, proportions and positions. The National Park Service documents the rail and wheeled truck. [National Park Service](https://www.nps.gov/places/3-four-powered-flights.htm)

Verification: TypeScript, timing regressions and the 42-minute timing fixture passed. A chest substituted for the Flyer in the motion regression to verify the track independently of the artwork. The project checker reported 0 errors, 4 pacing warnings and 6 asset notes. Sync audit reported 0 errors and 0 warnings. The standard clip rendered 270 frames at 30 fps. All decoded and six sampled states were inspected at 384 × 216. Local preview: `out/history_wright_pilot/clip_24.mp4`. Build receipt and scene backup: `out/history_wright_pilot/history-abedc8be-25c5-44de-ae56-6b7c09f7f11c/`. The earlier `clip_0.mp4` is the archival-crop version.

## Review and rebuild in Studio

1. Start with the sourced script and aligned voice. In the plan, pick a template by visual purpose. Give each beat a source, an opening phrase, and the words that cue changes within the beat. Use a short extract to catch pacing and source readability before extending the plan.
2. Dry-run `historybuild` to inspect cuts and cues. Use `--apply` to install a checked base. In **Scene planning**, select a shot. History shots carry forward their visual purpose notes and source links. Confirm the purpose and the evidence required, then verify any source claim yourself.
3. For an action shot, open **Edit action and camera**. Adjust an existing camera framing or prop move by time or pick an aligned word. Give a reason, add an alternative, evaluate it, scrub both versions at the same frame, then queue the chosen visual. For a new set, actor, prop or track, author it in the plan and build a new base.
4. Re-run `historybuild --apply`. It uses the same planning contract as the generic builder. The dry run also shows queued choices without writing. A changed script, aligned timing, chosen asset or edited base can make a choice stale. Preserve the edit and use **Archive choices & reset** before rebuilding the revised plan.
5. Run `check`, `syncaudit` and a short `clip`. Watch the sequence with sound and confirm that the action, map or evidence changes at the right words. Record checker warnings and the time spent authoring, reviewing and revising. Use the normal review sign-offs for episode delivery.

For maps, add a locator's `overlayCues.routes` or `overlayCues.regions` array alongside its `map`. Put the cue IDs in the same order as the corresponding map overlays. A `null` entry keeps an overlay's existing timing, which is useful for static boundaries. Cued overlays need time to draw before the cut. Store route or boundary sources in the block and label reconstructed geography as such. The terrain raster, overlay geometry and camera remain editable as native map fields.

Browser proof on the Wright Flyer pilot: edited the detail zoom from 2.08 to 2.16, compared both action alternatives in Chrome, and queued the change while the existing scene file stayed byte-identical. The dry run preserved that file. The normal apply installed the chosen framing. The updated nine-second clip decoded cleanly, with four pacing warnings across the full pilot and a clean sync audit. The working preview is `out/history_wright_pilot/clip_24.mp4`. Test coverage also checks route and region cue resolution and rejects an action offered as primary evidence. A full authored feature-length edit and measured daily production throughput are still open.

## Multi-chapter builds

Add a top-level `chapters` list to the history plan. Each entry has a `title` and a `startBlock` pointing to an existing block ID. List chapter starts in story order. The first block can carry the opening title. If the first marker comes later, Studio groups the earlier shots as **Opening**.

```json
{
  "chapters": [
    {"startBlock": "outer-banks", "title": "The Outer Banks and the first flight"},
    {"startBlock": "read-the-photo", "title": "The photograph and the flight distances"}
  ]
}
```

The chapter inherits the first frame of its block. It appears in the Studio timeline, collapsible Chapters panel, and Titles & description workspace. Music generation and render chunking use the same scene boundary. Regenerate music if an edit moves a boundary. An on-screen title card remains a separate editing choice.

The Wright Flyer pilot now has two chapters at 0 and 18.5 seconds, with calm and drive beds generated 24 dB below the narration. Chrome confirmed the chapter jump and metadata label. The existing queued camera edit remained applied. The checker reported no errors and four pacing warnings, and the sync audit was clean. The 12-second preview across the boundary decoded all 360 frames. The seven-chapter synthetic fixture also passed at 42 minutes.

Each build receipt now records chapter start seconds and machine time for compilation, custom rendering, and the full builder run. The warm five-shot build took 349 ms inside the builder and reused its book clip. The separate 12-second preview took 8.20 seconds to render. These timings cover this machine and fixture. Track research, asset preparation, authoring, and review separately when measuring a full episode.

## First-cut review and character-led scenes

Run `npm run historybuild -- PROJECT PLAN.json --plan` before committing to the visuals. Each block has a visual purpose in `note` and traceable links in `sources`. A draft can omit `visual` and declare `intent` with `purpose`, `evidence`, and `sourceVerified`. An optional `assetCandidates` list names project files and their intended family. The report checks file presence and source registration, suggests compatible templates, and reports missing evidence or repeated pictures. Run it again after aligning voice to see the actual shot lengths and resolved cues. The report leaves project files untouched. A suggested visual still needs authoring and editorial review.

An action block can set `stage.originalStage` with an explicit supporting cast and the `dunes` or `workshop` setting. Add `performances` entries with the actor index, cue ID, and supported pose. Camera focus, prop motion, and poses can share the same scene and set. The two sets use the original Paige Studio supporting cast in generic illustrated workwear. The set and outfit are symbolic staging. Existing Paige host art remains the presenter.

Use `document` for a registered archival record and `explain` for a short cause-and-effect diagram. Both remain native Studio scenes. Archive credits use the renderer's credit field. For a locator with several place names, bind each pin using `overlayCues.pins`. Use a block's optional `effects` list to anchor a project sound to the same spoken phrase as the action. Keep loudness deliberate and preview the mix after rebuilding.

The [Wright Flyer chapter handoff](HISTORY_CHAPTER_PROOF.md) logs the four-minute production test, source images, proof clips, packaging, and remaining work.
