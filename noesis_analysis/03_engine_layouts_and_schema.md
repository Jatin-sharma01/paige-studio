# Noesis's schema.ts and layouts — and how they compare to paige's

## schema.ts (`engine/src/schema.ts`, 273 lines)

One file describes a whole video via `EpisodeProps`. Top level:
```ts
type EpisodeProps = {
  title?: string; fps?: number; px?: number;               // px: MS Paint pixel size, 1=smooth .. higher = chunkier
  theme?: string | ThemeOverride; audio?: string; words?: Word[] | string;
  places?: Record<string, [number, number]>;               // extra named map coordinates for this video
  scenes: Scene[];
  assets?: Record<string, AssetInfo>;                       // filled in by tooling, for credit lines
  review?: ReviewMark;                                      // filled in by the review page: the owner's drawn selection
};
```

`Scene = StageScene | HostScene | FullScene | KineticScene` — a **closed union dispatched by `layout`**, each with
a shared `SceneBase` (`id, start, end, template?, note?, year?, caption?, theme?, sfx?, cutouts?, transition?`).
Four layouts, each a fairly different "stage":
- **`stage`**: characters acting across a background, with `camera` (keyframed zoom/follow/focus), `objects`
  (named prop placements, not held by a character), free `texts`.
- **`host`**: the host character fixed to one side, a "screen box" (`screen: Layer[]`) on the other side that
  **replaces its contents** layer-by-layer over time (`each layer starts at its 'at' and replaces the one before` —
  i.e. layers are a simple time-ordered stack, not independently positioned).
- **`full`**: one layer fills the whole frame; the host can optionally pop into a corner for a line
  (`host?: Partial<CharacterInScene> & {side, at, until}`).
- **`kinetic`**: narration text types itself onto the screen (`text`, `emphasis: string[]` for accent-coloured
  words, `size`, `color`).

`Layer = ImageLayer | DocumentLayer | VideoLayer | MapLayer | ChartLayer | CardLayer` — **only six layer kinds**.
Each carries `at?` (seconds into the scene when it takes over), `credit?`, `enter?` ('fade'|'slide'|'cut'). Notable
layer-specific features:
- `DocumentLayer`: `focus: {at?, box, dur?}` zooms into a fraction-of-page box, `marks: DocMark[]` draw
  circle/underline/highlight/box/cross annotations timed independently of the zoom.
- `MapLayer`: `view` (camera move over the map), `highlight` (fill-in countries by name, staged with `at`), `pins`,
  `routes` (with an optional `ship: boolean` for drawing a ship icon along the path), `labels`, and `regions:
  MapRegion[]` — historical-period shape overlays (`rings: [lon,lat][][]`) that can draw themselves in over `dur`
  then fill, separate from the modern base map (`base: boolean` regions draw instantly as thin reference lines).
- `ChartLayer`: just `counter | bars | line`, with `source` required by the checker (see `05_cli_and_checker.md`,
  rule F03).

`CharacterInScene`/`Key`/`Gesture`/`Mouth`/`Eyes`/`Brows` are **identical in shape** to paige_studio's own types
(see `02_paint_and_rig_character_system.md`) — down to the exact same field names and the exact same enum value
lists (`Gesture = wave|nod|shake|tilt|beat|bounce|tremble`). This is the strongest piece of evidence that both
projects fork from a shared ancestor engine.

## How this compares to paige_studio's schema.ts (381 lines, read directly from `paige_studio/engine/src/schema.ts`)

Paige's version is a **superset** in almost every dimension that matters for variety of content:
- **Transitions**: noesis has `fade | push | cut`. Paige has 16: `fade, push, cut, whip, zoom, wipe, flash, paint,
  bucket, tear, shutter, pixel, slam, doors, scribble, film, glitch`, plus `transitionColor` and a documented
  per-transition description in the type comment (paint = "a brush paints the new scene on in strokes", bucket = "a
  paint bucket floods it in from a point", etc.) — this is channel-specific "motion lab" editing work (see
  `MISTAKES.md`/memory: "every video from Video 06 on gets the motion lab editing").
- **Scene-level extras noesis lacks entirely**: `motion: {push, punch, focus}` (camera push/punch over a whole
  scene, not just inside `stage`), `stamps: Stamp[]` (rubber stamps, lawn signs, price tags, speech bubbles, sticky
  notes dropped over a scene), `marks: SceneMark[]` (hand-drawn circle/arrow/underline/spot call-outs in absolute
  pixel coordinates, independent of any layer).
- **Layer vocabulary**: noesis has 6 layer kinds; paige has ~50 (full list in `06_feature_candidates_for_fable.md`'s
  grounding step) — quote/stats/list/timeline/versus/headline + a large "picture-the-number" family
  (receipt/cash/people/paycheck/units/scale/title/road) + an "explainer" family (flow/trend/flap/myth/build/
  calendar/spread) + a "story/drama" family (bubble/ticker/domino/gauge/iceberg/race/stairs/chapter/jenga/nest/
  donut/funnel/loop/burn/flip/alerts/press/flipmap/seats/called/post/tug/scorecard/endcard) + photo panels
  (pile/board). Paige's `MapPin` also has an `icon?: 'pin'|'battle'|'flag'|'crown'|'star'` noesis's doesn't, and its
  `MapRoute` has `dashed?: boolean`.
- **`HostScene` extras**: paige has `big?: boolean` (board fills most of the frame, host shrinks to a corner, text
  scaled ~30% for phone legibility) and `boxIn?: 'drop'|'rise'|'slide'|'swing'` (how the screen box itself arrives,
  independent of the scene transition) — noesis's `HostScene` has neither.
- **`KineticScene`**: paige has a `style?: 'paper'|'marker'|'hit'|'strips'|'chalk'|'over'|'notebook'` (seven kinetic
  typography "looks") and a `background`/`host` option so Paige can pop up beside typed text; noesis's kinetic scene
  is plain-paper-only, no style variants, no host cameo.
- **Top-level `EpisodeProps` extras**: paige has `channel?` (a named profile in `library/channels` sharing host/
  theme/fps/look defaults across a channel's videos), `music?`, `chapterTag?: boolean` (a small chapter-number tag
  drawn after each chapter opener), and `lane?: 'plate'|'fg'|'overlay'` (used by a fast-lane ffmpeg-based exporter
  that renders a still scene's background/foreground/overlay separately so ffmpeg can composite them without a
  full Remotion re-render — this is paige's own "faster export" optimization, noesis has nothing like it).

**Conclusion**: in terms of raw scene-authoring vocabulary and schema sophistication, **paige_studio is already
ahead of noesis**, not behind it. There is nothing in noesis's `schema.ts` layer/scene design worth "catching up
to." The one thing noesis's schema has that's conceptually interesting and paige's doesn't: `MapLayer.regions`
(historical period boundary overlays drawn over the modern base map, separate from `highlight`) — see
`06_feature_candidates_for_fable.md`.

## Layouts (`engine/src/layouts/*.tsx`) — dispatch pattern

`Episode.tsx`'s `SceneView` is the dispatcher: a plain `switch (scene.layout)` returning
`<StageLayout>/<HostLayout>/<FullLayout>/<KineticLayout>`, throwing on an unknown layout string. This is the
ordinary "layer.layer string dispatch" pattern — nothing more advanced than that at the top level.

`shared.tsx` (`engine/src/layouts/shared.tsx`) carries the genuinely reusable cross-layout machinery:
- `EpisodeContext`/`useEpisode()` — a React context carrying `{theme, px, words, voice, places, assets}` so every
  layout/layer painter gets theme+timing without prop drilling.
- `paintLayer(ctx, layer, frame, rect, lt, ldur, ep, dx, alpha)` — the single function every layout calls to render
  "whatever is in the screen box / fills the frame right now," dispatching internally on `layer.layer` to
  `paintMap`/`paintChart`/`paintCard`/`paintDocMarks`, then drawing the credit line if any. `dx`/`alpha` support a
  slide/fade transition between the outgoing and incoming layer inside one scene (separate from the whole-scene
  transition in `Episode.tsx`).
- `paintOverlays(ctx, scene, t, dur, theme, captionAt)` — captions, free `texts`, and the year badge, identical
  across all layouts, each using a `popIn()` entrance animation keyed off `t - item.at`.
- `paintScreenBorder` — the thick picture-frame border drawn around a host scene's screen box (double-stroke +
  rotation for the `theme.screen.tilt` "slightly tilted framed picture" look).
- `RealBackground` — a real photo/painting/map behind the drawn layer, with Ken-Burns `view` animation, `blur`,
  `dim`, and paper-grain texture, shared by `host` and `full` layouts.

`HostLayout.tsx` itself is a good compact example of composing all of the above: compute `hostGeometry(side, close,
tilt)` (returns the screen box's `Frame`, the host's x position, scale, and ground y — mirrored when `side ===
'right'`), call `useImageSizes`+`showing()` to resolve which screen layer is "showing" at time `t` plus its
transition offset/alpha, call `rigAt()` for the host's rig, then draw screen layers → screen border → stickman →
overlays, all inside one `<PaintCanvas draw={...}>` plus separately-composited `<LayerMedia>`/`<Cutouts>` for real
photo/video/cutout content that shouldn't go through pixel quantization.

Nothing here is more advanced than "dispatch on a type string, with a shared context + shared paint helpers" — it's
clean, but paige_studio's own layouts almost certainly already follow the same shape (paige's `engine/src/layouts/`
exists with the same files: `FullLayout.tsx`, `HostLayout.tsx`, `KineticLayout.tsx`, `StageLayout.tsx`,
`shared.tsx`), consistent with the shared-ancestor finding.
