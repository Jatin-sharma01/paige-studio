# History documentary visual production spec

Use this with [the workflow and full-video sequence index](HISTORY_WORKFLOW.md). This specification applies to future history videos. Paige is the approved presenter. Use original artwork for guest characters, sets and graphics, and source the geographic and documentary evidence. Episode 13 remains parked.

## Frame study

The native index scanned all 92,837 frames. The sequence pass manually reviewed 1,359 distinct stills in 489 candidate intervals. This pass decoded another **2,460 frame positions at native cadence** in five selected sequences, measured adjacent-frame RGB differences and mean channel range, and visually inspected **244 selected frames** in those windows. The five windows cover 82 seconds. Some frames overlap earlier review. The reference is compressed and the windows are resized to 320×180 for analysis. Values below are approximate source seconds, with one-frame tolerance, and describe this reference only.

| Window | Frame-level observation | Authoring consequence |
| --- | --- | --- |
| 00:00–00:18 | Date lettering changes sharply around 1.03s while terrain continues to move. The date is gone by 4.20s. A direct cut near 6.87s replaces the whole map. Local effects start near 7.73 and 11.33s in the same room. By 8.40 and 12.00s the replacement props are visible without the mask. The next full cut is near 14.13s. | Keep the date screen-fixed and independent of the camera. For a prop swap, hide the switch in a local mask lasting under a second. Hold the new prop long enough to read. |
| 03:58–04:07 | The map cuts to a two-shot near 3:59.53. Several large pixel changes near 4:03.53 and 4:05.33 are quick reframes inside the same composition. Characters retain their side and the background remains identifiable. | Give the same set wide and medium crops. Preserve eye lines, horizon and anchor props. Record reframes separately from scene changes. |
| 35:59–36:37 | The dock holds from ~35:59.07 to ~36:36.10, with brief reframes around 36:15.90, 36:20.37 and 36:28.00. The foreground presenter and cargo markings arrive separately. A local cloud effect appears before the outgoing blur. The next layout is already entering at ~36:36.13. | Use a persistent stage with changing object states, gestures, marks and focal position. Keep the outgoing motion brief. Evidence needs a clean settled frame on arrival. |
| 37:46–37:55 | Map cut near 37:46.40. Color terrain is still visible at +0.03s and near grayscale by +0.50s. The colored corridor survives. Red territory grows by 37:47.80, markers advance, and a large stamp at 37:51.33 shrinks before its hold. | Grade the base independently from geographic overlays. Sequence geography, territory, movement and result. For a stamp, distinguish overshoot from the readable hold and keep clear of key labels. |
| 44:16–44:24 | A static monument becomes a same-view time lapse. Fastest inspected period alternates day/night at about three-frame spacing. A foreground mound grows while the silhouette stays aligned, then a character enters. A direct cut to presenter near 44:22.10 precedes the artifact reveal. | Show elapsed time with a persistent landmark and a visibly changing state. Use restrained lighting ramps in Paige previews and check rapid luminance changes before using any rapid time-lapse treatment. |

Local evidence is in `out/ziro_workflow/` as `*_precision.jpg` and `*_motion.csv`, with the extraction script `measure_motion.py`. Combined with the full-video sheets, this supports recipe-level analysis. It does not establish the exact editing process used by the reference creator.

## Shot construction

- **Canvas and depth.** Preview at 16:9 and 30 fps. Give every reusable set a background plane, an actor/prop plane and a foreground plane. Store a ground line, actor contact points and important prop anchors in set coordinates. Draw walls, floor seams and doors with consistent perspective. Use distant silhouettes and lower contrast behind the active subject. Keep camera-safe overscan around the set.
- **Character art.** Paige keeps her approved silhouette and costume. For other roles, author a distinguishable head, hair or headwear, torso, clothing layers and profile before adding gestures. Make alternate expressions with a few controlled shapes. Keep torso and sleeves joined through arm moves. Verify silhouettes at wide, medium and profile framing. Reuse animation timing across bodies after checking hand and prop contact.
- **Lighting and color.** Assign a small role-based palette per location: base, shade, light, trim and emphasis. Keep decorative detail quieter than the actors and labels. Choose a motivated source, add contact shadows under feet and props, and keep window light and practical lights distinct. Make day, dusk and night variants from the same geometry. Use a controlled neutral presenter stage when the evidence needs to dominate.
- **Camera.** Start wide for geography or blocking, use a medium shot for a decision or reaction, and use detail for an object the viewer must read. Give each move a start pose, end pose, cue and hold. Preserve actor sides and screen direction across a continuing block. World moves affect sets and in-world items. Titles, legend, captions and chapter labels stay on their screen plane.
- **Movement.** Start with the action that explains the line. Plan resting pose → preparation → action → settle. Add reaction when it changes meaning. Use joint-specific curves, grounded feet and stable contact points. Group actors by depth and offset gestures for crowds. Keep a readable lead subject during a crowd move.
- **Evidence.** Choose actual records, images and data with traceable citations. Preserve originals and a clean crop. Add circles, arrows or highlights after viewers have seen the object. Put descriptions and illustrations in distinct visual treatments when both are on screen. Tie annotation timing to the relevant word.
- **Maps.** Build overview, locator, route and dated comparison presets. Register terrain to the same projection as vectors. Keep present-day reference borders and dated regions distinct. Test label placement during a move and at its endpoint, at small sizes and with multiple overlays. Show one new geographic relationship at a time. Place names and colored areas require source records when used as evidence.
- **Graphics and typography.** Use a date card for chronology, a route for movement, a cross-section for vertical relationships, and quantities or shares for comparison. Use a short hierarchy of title, evidence label and attribution. Hold the settled state at a size readable in a 480px-wide preview. Keep icon and color meaning consistent across diagrams and maps.
- **Cut and sound.** Prefer direct cuts for a new question. Use a local mask for a prop replacement, a focus shift for a presenter handoff, and a fast wipe when leaving a block. Inspect boundary frames for ghosting and position jumps. Align SFX with the visible cue and audition against the actual narration. The reference frame pass supplies visual cues only.

## How we make one video

1. Mark the script in blocks by question, place and time. For each block enter the spoken anchor, verified claim, evidence ID, desired visual change and reusable asset dependencies.
2. Build one establishing image, one changing state and an optional cutaway per block. Select a map, reenactment, evidence or diagram where it explains the beat. Use Paige to direct attention to a specific object or idea.
3. Batch assets by set, period and prop family. Author different shots as variants of the same set, with persistent IDs for objects that move from stage to evidence view. Assign actions and reveals after alignment.
4. Review blocks in order with narration. Check cold open progression, evidence legibility, camera endpoints, overlays, continuity, color contrast and repetitive layouts. Keep a list of authoring minutes and manual exceptions. Pilot a second region and set before calling a recipe reusable.
5. Run the existing checker, syncaudit and clip preview on the future production pilot. Review a 60–90 second passage at normal speed and inspect transition frames. Judge the build on visual clarity, workflow speed and editability.

## First implementation and next work

- **Implemented** an optional `baseDesaturation` cue in the map layer. The first colored marker arrives as the camera settles. The base desaturates beneath it, then the dashed route and second marker arrive. Timing is in local seconds and the amount is 0–1. The standalone history composition exercises this cue.
- **Next** add a registered terrain source with source metadata and projection tests, then a dated territory comparison and responsive label layout.
- **After maps** build a modular period set with a changing prop, reusable wide/medium/detail framing, and an evidence insert. Then add the authoring controls for multiple states in one block and verify the whole workflow on a fresh topic.

Verified the six-second render at frames 83, 95 and 160. The map grades independently of the first marker, with both markers and route legible at the settled state. Typecheck passed.

## Registered terrain and territory checkpoint

A map layer can now use a local north-up equirectangular image. Both the terrain image and vector overlays use the same geographic camera projection. The terrain itself can desaturate independently of regions, routes, pins and screen overlays. Terrain maps omit modern political boundary lines by default inside the imagery footprint. Set `modernBorders: true` when the modern outline is part of the explanation. A view outside a regional raster falls back to the vector base there. Frame the camera entirely inside the raster when that edge would be visible.

```json
{
  "layer": "map",
  "terrain": {
    "file": "assets/maps/europe.jpg",
    "bounds": [-25, 20, 65, 70]
  },
  "view": {
    "from": {"center": [15, 38], "width": 75},
    "to": {"center": [16, 39], "width": 28},
    "at": 0.35,
    "dur": 2.4
  },
  "baseDesaturation": {"at": 2.8, "dur": 0.25, "amount": 0.85}
}
```

Bounds are pixel-edge longitude and latitude in EPSG:4326, ordered west, south, east, north. Use the actual source image bounds and preserve them when resizing. Use a split or world raster for a source spanning the antimeridian. Log the asset in the project's index and keep the credit readable. The checker rejects missing or unlogged assets, AI-generated terrain, inverted bounds and an expiry before its region starts.

For a same-view comparison, set the old polygon's `until` and the next polygon's `at` to the same map-local time. Pair the swap with matching screen-space date text. The renderer draws the next polygon's outline and then fades its fill. Regions with no expiry keep their existing behavior. If a dated change also changes the story's place, resolve that as a separate camera beat. Use independently sourced polygons and dates for real historical claims.

### Reproduce the two map proofs

From `paige_studio`, acquire the small regional test image into the ignored output folder. NASA's WMS returns the exact rectangle used in both proof compositions. The 1800×1000 JPEG is 268,298 bytes. [NASA GIBS geographic imagery documentation](https://nasa-gibs.github.io/gibs-api-docs/gis-usage/)

```powershell
$public = 'out/ziro_workflow/terrain_public'
New-Item -ItemType Directory -Force "$public/assets/maps" | Out-Null
$url = 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326&BBOX=-25,20,65,70&WIDTH=1800&HEIGHT=1000&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=&FORMAT=image/jpeg'
curl.exe -fLsS $url -o "$public/assets/maps/europe.jpg"
npx remotion render engine/previews/history_workflow.tsx HistoryTerrain out/ziro_workflow/history_terrain.mp4 --public-dir=$public --scale=0.5 --concurrency=4 --gl=angle
npx remotion render engine/previews/history_workflow.tsx HistoryTerrainBaltic out/ziro_workflow/history_terrain_baltic.mp4 --public-dir=$public --scale=0.5 --concurrency=4 --gl=angle
```

Both previews rendered 240 frames at 960×540 and 30 fps. Inspected the first frame, the grayscale and outline reveal at frame 95, the Year 1 hold at frame 145, and the Year 2 hold at frame 220. The two previews use synthetic territory outlines and generic endpoints. They demonstrate projection, styling and timing. The next map task is label collision at tight zoom and a source-backed historical example. The next animation package is a period set with persistent props and wide, medium and detail framing.

Typecheck and planning tests passed. The local checker fixture accepted the registered NASA asset and rejected invalid bounds, a missing raster, and an invalid region expiry.

## Period workroom checkpoint

The workroom uses one set and one continuous prop action across camera cuts. `PeriodWorkroom.tsx` wraps the existing workshop geometry with foreground objects and a window-driven light treatment. It accepts action content in the existing 1600×900 world coordinates and has day and dusk light presets. Use the same ground, counter and prop anchors when reusing either look.

The standalone `WorkroomSequence.tsx` demonstrates the layout. The existing crate rig reaches, acquires both grips, lifts, holds, returns the crate to the counter and releases it. The original crate and hands are evaluated from one continuous clock through the edits. A docket stays on the table throughout and changes to a checked state after the crate has landed. The check is a symbolic reveal. The worker is occupied with the crate.

| Local cue | Shot or state |
| --- | --- |
| 0–1.35 s | Wide. Establish the window, workshop, worker and counter. |
| 1.35–3.65 s | Medium. Move attention to the worker and the two-handed lift. |
| 3.65–6.40 s | Detail. Show the crate contacting the counter and the docket. The check appears at 4.50 s. |
| 6.40–8.00 s | Return wide. Hold the resolved prop state in the established room. |

The main workflow still needs an authorable set and prop timeline. This proof is available as a standalone Remotion composition. It uses generic period-inspired geometry and clothing. A production scene still needs date/place-specific set dressing and evidence.

From `paige_studio`:

```powershell
npx remotion render engine/previews/history_workflow.tsx HistoryWorkroomDay out/ziro_workflow/history_workroom_day.mp4 --scale=0.5 --concurrency=4 --gl=angle
npx remotion render engine/previews/history_workflow.tsx HistoryWorkroomDusk out/ziro_workflow/history_workroom_dusk.mp4 --scale=0.5 --concurrency=4 --gl=angle
```

Verification: both eight-second clips decoded cleanly. Inspected adjacent frames at all three camera cuts and at the tally change in both lighting variants. Typecheck and 22 animation test files passed.
