# Maps and globes deep dive: noesis_studio v2 map system vs paige_studio

Scope note on paths: "noesis" below means the read-only extracted checkout at
`C:\Users\user\AppData\Local\Temp\claude\9324b8d24c27c1bd\80f208ae-0d5b-46e6-9e56-f8cc46ef8884\scratchpad\noesis_studio_v2\noesis_studio\`
(a plain directory, not git — read with normal file tools only). "paige" means the live repo at
`C:\Users\user\Documents\GitHub\MS-paint-Video-Workflow\paige_studio\`. All line numbers are from the files as read on 2026-11-10.

## 1. Executive summary

- **Noesis's "improved map" is a 2D satellite-photo map, not a 3D globe.** Noesis explicitly *removed* its globe entirely in "Map system v2" (`docs/MAP_V2_PLAN.md`, decision Q0: "Yes, **2D**: one flat world map, the camera zooms in and out"). Every `globe_*.mp4` clip and the `full-map-move` globe scene were converted to 2D map layers. `grep -rni globe noesis_studio` (their own check, section 7/8) is expected to find nothing but history notes. So the owner's "he improved maps" refers to the *flat map* getting a real satellite photo base, vector borders down to state level, and a tile pyramid — not to any globe work.
- **Paige already has a comparable satellite-photo system, but it lives in a different, heavier place: `agents/globe/globe.py` + `agents/globe/globe.html`.** That is a genuine 3D globe (MapLibre GL JS, `projection: {type: 'globe'}`, NASA GIBS Blue Marble raster, Mapzen Terrarium terrain, hillshade) rendered offline, shot by shot, into `assets/clips/globe_<id>.mp4` files via a headless-browser frame-capture script (`render.mjs`), then played back as an ordinary `video` layer. It is not live-rendered inside the Remotion canvas at all.
- **Paige's live, in-engine map layer (`engine/src/layers/map.ts`, `MapLayer` in `schema.ts`) is the *same architecture noesis just deleted*:** a flat equirectangular canvas painter with no photographic base — flat sea/land fill colours, a 15° lon/lat grid, and country shapes loaded from a pre-built `library/maps/world.json`/`places.json` vector file, same as noesis's pre-v2 `map.ts` (which `MAP_V2_PLAN.md` section 1 describes almost verbatim: "sea + 15° grid, countries, highlighted countries... regions (inline rings)..."). Paige's `MapLayer.regions` also still carries full inline `[lon, lat][]` ring arrays per scene — exactly the bloat noesis measured and fixed (76.8% of a 950 KB `scenes.json` was map polygon data before v2, 23.3% after).
- **These are not really competing for the same job.** Noesis's satellite tile system is the live, cheap-to-author, in-canvas 2D map (zoom/pan/highlight/pins/dots/routes), good down to about a city (6° wide) before the satellite photo gets soft. Paige's globe is the expensive, pre-rendered, tilted/terrain 3D flyover used sparingly for a handful of "camera drops onto the globe" beats; paige's *other* map layer (the in-engine flat one) is the thing that is actually behind noesis's old code and would benefit most directly from a port.
- **Concrete recommendation (details in section 5): port noesis's satellite-tile base + id-based vector data pipeline into paige's existing `MapLayer`/`map.ts`**, replacing the flat colour fill and the inline-ring `regions` field, while leaving paige's separate 3D `agents/globe` system untouched — they solve different problems and there is no "upgrade path" from one to the other.

## 2. The data pipeline — `build_maps.py`, `index.json`, `regions.ts`, `satellite.ts`/`.json`, `shapes.json`

All four files are under `noesis_studio/library/maps/`. Nothing in this pipeline runs at render time; it is a one-time (or once-per-month-of-imagery) build step whose *output* is what the engine reads.

### `build_maps.py` (157 lines) — where the data comes from

Two unrelated builds happen in one script, run as `python library/maps/build_maps.py [--month 7]`:

**A. Vector borders and place index**, from Natural Earth 10m GeoJSON (public domain), fetched on demand from `nvkelso/natural-earth-vector` on GitHub and cached in `library/maps/_download/` (git-ignored):

- `ne_10m_admin_0_countries.geojson` → one row per country: id = `ADM0_A3`, `fit` = a bounding box computed by `fit_box()` (lines 54-62) — deliberately *not* the full geometry's bbox: it keeps only the largest polygon plus nearby polygons (area ≥ 0.5% of the largest, within 30°/20° of its centroid), so e.g. the USA's `fit` box is the lower 48 (Alaska/Hawaii excluded) and France's is the mainland (French Guiana excluded).
- `ne_10m_admin_1_states_provinces.geojson` → one row per state/province, id = `adm1_code`, `parent` = the country's `ADM0_A3`.
- `ne_10m_populated_places_simple.geojson` → one row per city/town, id = `str(ne_id)`. Its `parent` is found by **spatial lookup**, not an attribute: an `STRtree` of all state polygons is queried per place point (lines 104-109), falling back to the place's own country code if it falls in no state polygon.
- Every row is written with: `id, kind, name, long, parent, fit, label, rank, population` (the exact `columns` list in `index.json`).
- Borders are vectorized by `encode()` (lines 65-80) at **two detail levels**, `DETAIL = {'coarse': (0.05° simplify tolerance, 0.01° grid step), 'fine': (0.004°, 0.002°)}`. Encoding is delta-compressed integers: first point in grid steps, then each subsequent point as an integer delta from the previous — this is why `shapes.json`'s arrays look like `[11770,416,21,0,2,-10,-9,-2,-14,12]` (first pair is the absolute start, the rest are `[dx,dy]` pairs). Rings under 4 points after simplification are dropped.
- Output: `index.json` (the Region table — used for id lookup, search, bounding boxes, label points) and `shapes.json` (border geometry only, both detail levels, plus the `levels` metadata needed to decode the deltas back into degrees).

**B. Satellite imagery**, from NASA's Blue Marble Next Generation (BMNG) 2004 topography+bathymetry composite, one month selectable via `--month`:

- 8 source tiles (`TILES = [(c, r) for r in (1,2) for c in 'ABCD']`, each 90°×90°, 21,600×21,600 px, fetched from `assets.science.nasa.gov`) are downsampled into a **5-level tile pyramid** (`LEVELS = 5`, world widths 86400/43200/21600/10800/5400 px) and cut into 540 px JPEG tiles (`TILE = 540`) under `library/maps/tiles/<month>/<level>/<col>_<row>.jpg` (git-ignored — too large/too many files for git). A `satellite.json` metadata file (`{credit, source, tile: 540, levels: 5, width: 86400, height: 43200}`) is the only piece of this that *is* committed.
- This step is skipped if `tiles/<month>/done` already exists (idempotent, so re-running the script after adding a state border doesn't re-cut tiles).

Per `docs/MAP_V2_PLAN.md` section 12 (the build log), a real run produced: `index.json` 1.1 MB (258 countries, 4,596 states, 7,342 places), `shapes.json` 7.2 MB, and `tiles/07/` 399 MB (17,050 tiles) — built in 1 min 48 s on CPU with Pillow + shapely, no Rust needed.

### `regions.ts` (79 lines) — the only thing the engine imports from this data

Pure lookup functions, no drawing:

- `REGIONS: Region[]` — `index.json` rows deserialized into typed objects (`Region = {id, kind, name, long, parent, fit, label, rank, population}`).
- `region(id)` — throws a helpful error (`Unknown map id "..."`) pointing at `npm run map find <name>` if the id doesn't exist — this is the thing the checker/builder calls to validate a scene's map references without an LLM re-reading `index.json`.
- `pointOf(place, extra?)` / `nameOf(place, extra?)` — resolve a `string | [lon, lat]` scene reference: literal coordinates pass through; a key of the video's own `places` dict (`extra`) is used if present; otherwise it's a region id and its `label` point/`name` is used.
- `shapesOf(id, detail)` — **decodes `shapes.json`'s delta-compressed rings back into `[lon, lat][]`** on first use per `(detail, id)` pair, cached in a `Map`. This is the only place the integer delta-encoding format is unpacked.
- `find(query)` — the human-facing search used by `npm run map find <name>`: folds accents/case, splits `"Alexandria, EG"` into name + "within" qualifiers, matches against both `name` and `long`, and filters candidates whose ancestor chain (`parent` walked up) matches the qualifier. Results are sorted country-before-state-before-place, then by Natural Earth `rank`, then by `population` — so "Columbus" alone resolves to the most prominent Columbus first.

### `satellite.ts` (36 lines) + `satellite.json` — tile math, no drawing

- `levelFor(viewWidth)` (lines 10-15) picks the coarsest pyramid level that still has ≥1 source pixel per output pixel for a 1920px-wide 1080p frame: `need = (360 / viewWidth) * 1920`, then walks `level` down from `levels-1` while `sat.width / 2**level < need`.
- `tilesIn(level, west, south, east, north)` (lines 21-32) returns every `Tile` (`{level, col, row, west, north, deg}`) covering a lon/lat box, wrapping `col` modulo the tile-column count so a view crossing the antimeridian still resolves to real files.
- `tilePath(month, tile)` → `maptiles/<MM>/<level>/<col>_<row>.jpg`, the path inside a **project's own folder** (not the shared library) — see `cli/map.ts`'s `tiles` command below.

### `shapes.json` — border geometry at two detail levels (as produced above); `satellite.json` — tile pyramid metadata only (no pixels — the pixels are the git-ignored `tiles/` folder).

## 3. The engine-side renderer — `map.ts` / `mapView.ts` / `MapTiles.tsx`

Three files, cleanly split by concern, all Canvas 2D (no WebGL, no DOM map library):

### `mapView.ts` (76 lines) — pure camera/tile math, shared by drawing *and* preload

This file has **no canvas calls at all** — comment at the top: "Pure maths: no canvas, so the preload, the drawing and `npm run map tiles` all get the same answer." That matters because tile preloading (knowing which JPEGs a scene needs before the first frame) must agree exactly with what the renderer will ask for.

- `camOf(v: MapView, places?)` (lines 19-26): a view is either `{center, width}` (literal) or `{fit: "<region id>"}` — the latter computes a camera that frames a region's `fit` bounding box with 15% padding (`PAD = 1.15`), accounting for the 16:9 `ASPECT` and latitude distortion (`cosAt`), and clamps width to `[MIN_WIDTH=6°, 360°]`. `MIN_WIDTH` is a hard floor — "owner, 31 Oct 2026: zoom no closer than a city; the dot and its name do the rest" — i.e. the satellite imagery is deliberately never zoomed tighter than ~6° because it would go soft (see section 3.3 below).
- `camAlong(l, p, places)` (lines 31-39): interpolates camera position between `view.from`/`view.to` with `p` in `[0,1]`; position lerps linearly, **width (zoom) lerps in log space** (`Math.exp(lerp(log(from.width), log(to.width), q))`) so a zoom from 300° to 6° feels like one continuous zoom rather than snapping at the start.
- `tilesFor(cam, w, h)` (lines 62-67): converts a camera into the list of `Tile`s needed, with a 5% margin so a moving camera never shows a bare edge mid-pan.
- `layerTiles(l, places)` (lines 70-76): walks the *entire* camera move in 48 steps and unions every tile touched — this is what lets a render know up front every JPEG a map layer will ever show, for preloading/bundling.

### `map.ts` (274 lines) — the actual drawing, split into two canvases

The key architectural decision (explained in the comment at line 70): **the satellite photo and the "MS Paint" vector overlay are drawn on two separate canvases**, because the paint-style canvas elsewhere in the engine reduces all colours down to a fixed MS Paint palette — doing that to a photographic satellite tile would flatten it into useless banding. So:

- `paintMapBase()` (lines 72-117) — drawn on a **plain, unpaletted** canvas (`MapTiles.tsx` below): fills a deep-sea background colour, then for every tile in `tilesFor()` draws the JPEG with `ctx.drawImage`, with **graceful fallback to a coarser already-loaded level** if the exact tile isn't loaded yet (lines 83-86: walks `level++` halving `col`/`row` until an image is found) — avoids a blank flash while tiles stream in. Then it draws thin white country-border lines (`trace()`, tracing `shapesOf()` rings at `'coarse'` or `'fine'` detail depending on `cam.width > 40`) and the see-through highlight fills (clipped to a growing circle via `highlightClip()`, a "paint bucket spreading from the middle" effect).
- `paintMap()` (lines 120-215) — drawn on the **paletted paint canvas on top**: bold black+colour highlight outlines and labels, `routes[]` (bent/animated lines with an arrowhead or a little ship icon, `drawRoute()` lines 217-274), `dots[]` (points appearing one after another joined by a growing line — new in v2, explicitly built by reusing `drawRoute`'s leg code per the plan), `pins[]` (a dropping pin with an optional pulsing ring, for islands too small to see at the current zoom), and `labels[]`.
- `mapFrame()` (lines 50-56) is the shared per-frame setup both painters call: resolves the camera, builds the projection, decides border detail level, and computes line width that scales with zoom (`Math.max(2, Math.min(5, 3 * sqrt(90/cam.width)))`) so lines don't look absurdly thick zoomed out or invisible zoomed in.
- The world is drawn **up to three times side by side** (`copies()`, line 29) so a view spanning the Pacific/date line still shows contiguous land on both edges — same trick paige's current `map.ts` already uses (its own `copies()` at line 54).

### `MapTiles.tsx` (15 lines) — the plain (non-paint) canvas

A tiny React component: one `<canvas>`, sized to the layer, that calls `paintMapBase` in a `useLayoutEffect` on every frame. It sits *under* the paint canvas in the layout (the paint canvas, elsewhere in the engine, draws the vector overlay on top and is what actually quantizes colours to the MS Paint palette).

### Inputs, performance notes, and limits (from the code + `MAP_V2_PLAN.md`)

- Inputs to a `MapLayer`: `view` (camera move), `month` (1-12, which satellite month to use — "fit it to the story's season"), `borders` (country ids whose state lines are drawn), `highlight[]`, `pins[]`, `routes[]`, `dots[]`, `labels[]`. All place/region references are **ids only** — no geometry ever lives in `scenes.json` (schema.ts comment, line 175 of noesis's schema: "No geometry in scenes.json").
- Zoom floor: **6° is the practical minimum** (`MIN_WIDTH` in `mapView.ts`) because the satellite tiles only go to 240 px/degree; `MAP_V2_PLAN.md` section 3's own table shows 6° renders "slightly soft" (1.33× enlarged) and 2° renders "blurry" (4× enlarged) — this is a real, measured and *accepted* limitation, not an oversight.
- Memory/perf reasoning (`MAP_V2_PLAN.md` section 3, "Why not one big picture without tiles"): a single equirectangular image sharp enough for a 2° view would be 345,600×172,800 px (~60 gigapixels, ~239 GB as RGBA) — physically impossible to hold in memory, hence tiles are mandatory, and pre-baking borders/highlights into tiles was also rejected (every theme/highlight combination would need its own tile set).
- Render cost is explicitly benchmarked rather than assumed: the plan names Remotion's Chrome frame-capture as the actual bottleneck (not map drawing), and the "done" build log (section 12) reports a real `npm run render demo_map` of 540 frames (18s) completing in 48.6s including the Remotion bundle step — i.e. the satellite-tile map did not blow up render time.
- Credit: drawn once per project via the engine (not baked per tile), text fixed in the library build.

## 4. Authoring a map/globe beat — noesis vs paige, side by side

### Noesis (post-v2): small, id-based, in `scenes.json` directly

Real example, `projects/demo_map/scenes.json` (the project built specifically to demonstrate v2):

```json
{
  "layer": "map",
  "view": {"from": {"center": [10, 30], "width": 300}, "to": {"fit": "USA"}, "at": 0.2, "dur": 2.4},
  "borders": ["USA"],
  "highlight": [{"region": "USA-3550", "at": 2.8, "label": "Ohio"}]
}
```
and, in the same project, a "dots joined in order" beat and a deep zoom with a pin + route + label:
```json
{"layer": "map", "view": {"from": {"center": [-78.5, 40.4], "width": 12}}, "borders": ["USA"],
 "dots": [{"points": [{"place": "1159147453"}, {"place": "1159150531"}, {"place": "1159151243"}, {"place": "1159151575"}], "at": 0.5, "step": 0.9}]}

{"layer": "map",
 "view": {"from": {"fit": "USA-3550"}, "to": {"center": "1159147453", "width": 6}, "at": 0.2, "dur": 1.8},
 "borders": ["USA"], "highlight": [{"region": "USA-3550", "at": 0, "dur": 0.01}],
 "pins": [{"place": "1159147453", "label": "Columbus", "at": 2.2}],
 "routes": [{"from": "1159147453", "to": "1159151573", "at": 3, "dur": 1.5}],
 "labels": [{"place": "1159151573", "at": 4.5}]}
```
`"1159147453"` etc. are Natural Earth `ne_id` place ids, found offline and cheaply via `npm run map find Columbus, Ohio` (no LLM reading of the data file — see `MAP_V2_PLAN.md` section 5, "Token rule for the map"). Compare to the pre-v2 format the plan itself quotes (section 5): the same Ohio-highlight beat used to need ~36 KB of inline `[lon,lat]` ring arrays for 51 states per scene; the id-based form is ~150 bytes. Measured on the real `perf_trump` project: 950,948 bytes minified → 221,692 bytes (23.3%) after migration.

### Paige today: two separate, heavier mechanisms

**(a) The in-engine flat `MapLayer`** — authored by hand or via `agents/builder/scenekit.py`'s `_map()` (lines 1163-1177):
```python
def _map(self, sid, t, end, anchor, a, state, n):
    """2D painted map: center, width (degrees of longitude), optionally to/to_width to move; pins [...]; routes [...]; highlight [...]"""
    view = {'from': {'center': a['center'], 'width': a['width']}}
    ...
    layer = {'layer': 'map', 'view': view}
```
A real scene from `projects/napoleon_life/scenes.json` (line 2584 on):
```json
{
  "layer": "map",
  "view": {"from": {"center": [5.93, 43.08], "width": 2}},
  "pins": [{"place": [5.915, 43.075], ...}]
}
```
Two things stand out next to noesis's example: (1) `center` is a raw `[lon, lat]` pair, not a region id — paige's `MapView` type (`schema.ts` line 212, `{center: string | [number, number]; width: number}`) *can* take a string place name via `places.ts`'s `countryOf`/`placeOf`, but historical/precise beats like this one are written as literal coordinates because there's no fine-grained `fit`-to-region helper; and (2) `width: 2` (degrees) is something noesis's v2 system would now refuse/soften at — their `MIN_WIDTH` floor is 6° specifically because satellite tiles go soft below that. Paige's flat vector map has no such floor because it isn't raster-based, so 2° is fine today, but it would become a real constraint if a satellite base were ported in unchanged.
`MapLayer.regions` (schema.ts line 206, `MapRegion` line 210) is still the *inline-rings* historical-shape mechanism noesis deleted in v2 — a scene can embed a full `[lon,lat][][]` polygon array per region, which is exactly the 36-KB-per-layer bloat noesis measured and removed.

**(b) The separate 3D globe pipeline** — authored via `scenekit.py`'s `_globe()`/`_hglobe()`/`_globe_spec()` (lines 484-503) and a project-specific `G(...)` DSL helper seen in `projects/trump_family_business/plan_scenes.py` line 132:
```python
def G(to, width, **kw): return ('globe', {'to': to, 'width': width, 'label_scale': 1.5, **kw})
...
(r'^Seven years after that', 22, 'globe', {'to': TT, 'width': 2, 'label_scale': 1.5,
    'pins': [{'place': TT, 'label': 'Bonwit Teller', 'at': '@Bonwit'}]}),
```
`_globe_spec()` turns this into a shot description appended to a per-project `projects/<name>/globe/shots.js`, and the resulting layer in `scenes.json` is just:
```python
return {'layer': 'video', 'file': f'assets/clips/globe_{sid}.mp4', 'fit': 'cover', 'credit': False}
```
i.e. by the time it reaches the engine it is an ordinary pre-rendered `VideoLayer` — the camera, terrain, pins, labels and borders were all baked into the MP4 by a **separate offline render step** (`python agents/globe/globe.py <project>`), which spawns `node agents/globe/render.mjs` against `agents/globe/globe.html`: a MapLibre GL JS page (`style: {version: 8, projection: {type: 'globe'}, ...}`, `agents/globe/globe.html` line 88) with NASA GIBS Blue Marble raster, Mapzen Terrarium raster-DEM terrain (`terrain: {source: 'dem', exaggeration: 1.5}`) and hillshade, captured frame-by-frame to an MP4 and cached by a content fingerprint so unchanged shots aren't re-rendered. This genuinely is a 3D (tilted camera, real terrain relief, globe map projection) renderer — materially different technology from both noesis's and paige's flat 2D canvas map — but it costs an offline render pass (`agents/globe/README.md`/doc comment: needs internet, NASA + terrain tile servers, ~1.8× faster with `PAGE_GL=angle`), and its output is a fixed video clip, not a live parametrized layer: you cannot re-time a pin after rendering without re-rendering the clip.

## 5. Port recommendation

**What is worth porting:** noesis's satellite-tile base + id-based vector data pipeline, as a replacement for the *flat painted* base of paige's existing live `MapLayer`/`map.ts` — not anything related to paige's `agents/globe` 3D system, which noesis no longer has an equivalent of at all (they deleted their globe; they never had MapLibre/terrain).

**Why this one and not the globe:** paige's flat `map.ts` is architecturally identical to noesis's *pre-v2* map (confirmed side by side in sections 2-4: same equirectangular projection math, same inline-ring historical-shapes mechanism, same per-scene polygon bloat) — i.e. paige is sitting exactly where noesis was before this improvement, so the exact same fix applies with low ambiguity. The globe is a separate, working, already-more-advanced-than-noesis-ever-had system; there's nothing to "catch up" there.

**Files that would need to change in `paige_studio`:**

1. `paige_studio/library/maps/build_maps.py` — extend to noesis's version: add state/province ids and `parent` resolution (paige's current build, per `MAP_V2_PLAN.md`'s own description of the *noesis* pre-v2 state — "no admin-1 data at all" — likely applies to paige's `world.json`/`places.json` too; **[VERIFY by reading paige's `build_maps.py` in detail before starting — not fully read in this pass]**), add the two-detail-level delta-encoded `shapes.json` format, add the Blue Marble tile-cutting step (`SATELLITE` dict, `build_tiles()`), and switch place ids to a stable scheme (Natural Earth `ne_id` for cities, `ADM0_A3` for countries, `adm1_code` for states).
2. `paige_studio/library/maps/regions.ts` (new file, doesn't exist yet — paige currently has `places.ts` instead) — port noesis's `region()`/`find()`/`pointOf()`/`nameOf()`/`shapesOf()` lookup API; this replaces/extends `paige_studio/engine/src/layers/places.ts` (43 lines today, name-based lookup only, no `fit`/`shapesOf`/detail-level decode).
3. `paige_studio/library/maps/satellite.ts` (new file) — port `levelFor()`/`tilesIn()`/`tilePath()` verbatim; needs `satellite.json` from the build step.
4. `paige_studio/engine/src/layers/mapView.ts` (new file) — port `camOf()`/`camAlong()`/`tilesFor()`/`layerTiles()`, adding paige's `MIN_WIDTH` floor (will conflict with existing scenes like `napoleon_life`'s 2°-wide beat — those would need a non-satellite fallback or to accept softening).
5. `paige_studio/engine/src/layers/map.ts` — rewrite `paintMap()` into noesis's split `paintMapBase()` (satellite + borders + highlight fills, on a new plain canvas) / `paintMap()` (bold outlines, pins, routes, labels, on the existing paint canvas); add `MapTiles.tsx` equivalent to the layout so the satellite canvas sits under the existing paint canvas (**[VERIFY where paige's layout composits canvases — not inspected in this pass; likely `engine/src/layouts/shared.tsx` per noesis's own comment about the analogous file]**).
6. `paige_studio/engine/src/schema.ts` — extend `MapLayer` (line 198) with `month?`, `borders?: string[]`, `dots?`; change `MapView` (line 212) to accept `{fit: string}`; add `MapHighlight.region` (id-based) alongside/replacing today's `highlight[].countries: string[]`; **decide whether to delete `MapLayer.regions`/`MapRegion` (inline rings)** the way noesis did, which is a breaking change for `napoleon_life` and any other project using it today — would need a migration pass like noesis's one-off `migrate_map_refs.ts` script.
7. `paige_studio/agents/builder/scenekit.py` — update `_map()` (line 1163) to accept/emit region ids and the new fields instead of raw `center`/`width`.
8. `paige_studio/cli/map.ts` (new file, noesis-style `find`/`show`/`tiles`/`build` commands) — paige doesn't appear to have an equivalent CLI entry point for maps today based on what was inspected; without it, authors/agents would have no cheap offline way to resolve a place name to an id, which is the whole point of the "code does the work, not the LLM" design (`MAP_V2_PLAN.md` Q4).
9. Checker rules (`paige_studio/rules/` — exact file not located in this pass, **[VERIFY]**) would need an equivalent of noesis's L02 (unknown id)/S08 (view-width bounds, now with a 6° floor for the satellite base).

**Difficulty estimate: medium-to-large.** The hard design work (projection math, camera log-zoom, tile math, delta-ring encoding, the two-canvas split to avoid the paint palette eating the photo) is already done and provably working in noesis's code — it can be ported close to verbatim rather than re-invented, which is why this isn't "large." It's not "small" because: (a) it touches the schema (breaking change for `regions`/inline rings, needs a migration script and a decision on whether/how to keep historical-border shapes, which noesis moved to a separate "named library sets" mechanism they call **[VERIFY]**-named, not yet built even on their side per `MAP_V2_PLAN.md` row "Historical shapes" in section 4 — this is still open on noesis's own roadmap, not something to copy as-is); (b) it needs a real tile-build run (NASA imagery download, ~400+ MB per month, one-time per dev machine, matching the "Rule 10" dependency noesis flags); and (c) paige's existing `places.ts`/`world.json` data format needs to be confirmed compatible or re-built from scratch with state-level data, which was not fully verified in this pass and should be checked before estimating further.

**Honest caveat:** this is a real, measured improvement on noesis's side (smaller `scenes.json`, a photographic base instead of flat colour fill, state-level highlighting, a new "connecting dots" animation) and paige's equivalent in-engine map is behind it in exactly the ways described. But it is not a universal win — the 6° zoom floor is a genuine capability *loss* compared to paige's current flat-vector map, which can zoom to 2° (or tighter) with no blur because it has no photographic texture to run out of resolution. Any port should keep the flat vector mode available (or make the satellite base optional) for beats that need a close zoom.
