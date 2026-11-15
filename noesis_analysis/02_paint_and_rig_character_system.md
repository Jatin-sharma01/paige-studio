# The paint canvas and procedural character rig

**Headline finding, repeated because it matters for everything below**: `paige_studio/engine/src/rig/animate.ts` is
byte-identical to noesis's `engine/src/rig/animate.ts`. `draw.ts` and the `library/*.json` character-data files
exist in both projects with the same field shapes, differing only in *content* (which poses/looks/gestures/props
are defined, how many, what they're named). This is not a parallel reinvention — it is shared code from a common
engine lineage. Treat this file as documentation of a mechanism paige_studio **already runs**, useful for (a)
confirming paige hasn't silently diverged in a way that would make porting noesis's library entries awkward, and
(b) finding specific poses/gestures/props/looks noesis has that paige's JSON files don't.

## The pixel-art rendering trick: `engine/src/paint/PaintCanvas.tsx`

Everything (characters, props, UI chrome drawn by the rig) is drawn at full 1920×1080 resolution onto an HTML
`<canvas>`, using a **coordinate-space trick**, not actual low-res rendering:

```tsx
export const PaintCanvas: React.FC<{px: number; frame: number; draw: (ctx) => void; outline?: string}> = ({px, frame, draw, outline}) => {
  const w = Math.round(W / px), h = Math.round(H / px);   // canvas pixel size is 1920/px x 1080/px
  useLayoutEffect(() => {
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    ctx.setTransform(1 / px, 0, 0, 1 / px, 0, 0);          // everything you draw in 1920x1080 coords lands scaled down
    draw(ctx);                                             // draw() is the scene's own drawing function, must be pure for a given frame
    if (px > 1 || outline) {
      const img = ctx.getImageData(0, 0, w, h);
      if (px > 1) quantize(img.data, [...used]);           // snap every pixel to the *exact* colours that were actually used this frame
      if (outline) addOutline(img, outline, Math.max(1, Math.round(4 / px)));  // sticker-style outline for real-photo backgrounds
      ctx.putImageData(img, 0, 0);
    }
  }, [frame, px, w, h, draw, outline]);
  return <canvas ... style={{width: W, height: H, imageRendering: 'pixelated'}} />;  // CSS scales the small canvas back up with nearest-neighbour -> jagged MS Paint look
};
```

Two clever bits: (1) `record()` monkey-patches `fillStyle`/`strokeStyle` setters on the canvas context to track
every colour actually used in the frame, so `quantize()` only snaps to real in-use colours (no banding/surprise
colours from anti-aliasing); (2) `addOutline()` does a brute-force radius search per transparent pixel to paint a
flat-colour "sticker" border around anything drawn, used so characters/drawings read clearly over real photo/video
backgrounds. Both are O(w·h·r²) and run every frame — fine at preview res, something to watch if `px` or outline
radius changes.

## The skeleton: `engine/src/rig/animate.ts` → `RigState`

`rigAt(character, t, ground, index, opts)` is a **pure function**: same character description + same time `t` →
same pose, every time (no RNG, no clock reads — it hashes `t` and the character's `index` for pseudo-randomness
instead, e.g. blink timing). It returns a `RigState`:

```ts
type RigState = {
  x: number; ground: number; scale: number; facing: 1 | -1;
  pose: Pose;                 // 10 joint angles: lean, head, sF/eF (front shoulder/elbow), sB/eB (back), hF/kF/hB/kB (hips/knees)
  lift: number;                // px above ground (walk bob / jumps)
  shiver: number;              // horizontal jitter (tremble gesture)
  mouth: Mouth; mouthOpen: number; eyes: Eyes; brows: Brows;
  hold: Partial<Record<'front'|'back', string>>;  // prop names in each hand
};
```

What it layers in, in order, all driven off the scene's declarative `CharacterInScene.keys: Key[]` timeline:
1. **Base pose** from `library/poses.json` (via `poseOf`), eased toward a **target pose** set by the most recent
   `Key.pose` whose `at <= t`, over `dur` (default 0.7s) using a cubic ease — "owner, 24 Oct: arms looked snappy
   and bouncy; poses now ease over 0.7s with no overshoot" (a comment preserving a real design decision).
2. **Walking**: if a `Key.x` target differs from the current x, a sinusoidal walk cycle is derived from distance
   travelled (not elapsed time, so feet don't slide if speed changes), driving hip/knee/shoulder angles and a
   vertical bob.
3. **Gestures** (`wave`, `nod`, `shake`, `tilt`, `beat`, `bounce`, `tremble`): small sinusoidal additions to specific
   joints, faded in/out over 0.2s envelopes so nothing ever snaps — e.g. `wave` oscillates the front elbow at 2Hz,
   `tremble` adds horizontal `shiver`.
4. **Talking / lip sync**, three fallback tiers depending on what's available: (a) `opts.voice(t)` — a loudness
   function derived from the narration's audio levels (see below); (b) `opts.words` — Whisper word timestamps, a
   per-syllable sine estimated from word duration; (c) no data at all — a deterministic hash-based "soft syllable
   rhythm" so a character still looks like it's talking even with no audio/words loaded yet.
5. **Idle life**: small continuous breathing/head-drift sines, phase-offset per character index so a crowd doesn't
   move in lockstep; suppressed while walking.
6. **Blinking**: at hashed pseudo-random intervals (0.8–2.8s, then +2 to +5.5s repeating), again offset per
   character index.

`talkRanges(c, dur)` normalizes `CharacterInScene.talk` (either `true` = the whole scene, or explicit
`[start, end][]` pairs) into ranges checked against `t`.

## The lip-sync audio pipeline (in `Episode.tsx`, feeding `rigAt`)

`Episode.tsx` loads a sidecar file next to the narration audio: `audio/voice.levels.json` → `{rate, levels: number[]}`
(amplitude samples at `rate` Hz, presumably produced by an align/levels step analogous to paige's
`agents/align`). It builds a `Voice` function:

```ts
const loudness = (t: number) => {
  const i = t * levels.rate;
  let sum = 0;
  for (const d of [-3, -1.5, 0, 1.5, 3]) sum += levels.levels[Math.round(i + d)] ?? 0;   // 5-tap box average, ~60ms window
  const v = sum / 5;
  return v < 0.08 ? 0 : Math.min(1, (v - 0.08) / 0.55);   // noise floor cut + normalize
};
```
and passes `voice: (t) => loudness(s.start + t)` into each scene's `EpisodeInfo`, which flows down to `rigAt`'s
`opts.voice`. This is the **real-audio lip sync tier**; word-timestamp sync is the fallback when no levels file
exists yet (e.g. during planning before a voice take is attached).

## Drawing the skeleton: `engine/src/rig/draw.ts`

`skeleton(RigState)` computes every joint's `[x,y]` in 1920×1080 space from the pose angles and bone lengths
(`BONES = {thigh: 72, shin: 68, torso: 105, neck: 12, head: 40, upper: 58, fore: 54, line: 9}` at `scale: 1`, a
~350px-tall figure), working outward from the hip (placed so the lowest foot touches `ground - lift`). It's
exported so "templates can attach things (speech bubbles, labels) to a character's head or hand."

`drawStickman(ctx, look, rigState)` then draws, in z-order: optional cape/long-hair shape behind the torso → back
leg/arm as simple lines → torso line → outfit shape (coat/dress/robe, drawn as a filled polygon from shoulder/hip
points) → scarf → **head**, drawn in its own rotated+flipped coordinate frame (`ctx.translate/rotate/scale(f,1)`,
so headAngle and facing-flip are free) → front arm/leg on top → held prop (`drawProp`) in whichever hand per
`rig.hold`.

`drawHead` draws hair variants (bun/wig), skin circle, eyes (dot/wide/closed + angry/sad brow-less variants),
brow shapes as four-point line segments per expression name (`flat/raised/angry/sad/worried/skeptical`), beard/
mustache/monocle face extras, the mouth (expression shapes when closed — smile/frown/line/o/shout/grin — or a
scaled ellipse opening driven continuously by `mouthOpen` when talking), and hats (`tophat/crown/tricorn/straw/cap/
helmet/turban/bonnet`), each a hand-coded polygon/arc keyed off a `t = -r*0.9` anchor point.

`engine/src/rig/props.ts` (`drawProp`) is a big switch statement keyed by prop name (`moneybag`, `coin`, `banknote`,
`goldBar`, `scroll`, `bond`, ...), each drawing a small shape at the hand position, rotated/scaled, with `f` flipping
for facing direction.

## The data model: how a scene picks a character

A scene (stage/host/full layout) references a character purely by name-strings resolved at render time:

```ts
type CharacterInScene = {
  look: string;          // key into library/looks.json  ("mascot", "banker", "king", "plain", ...)
  x: number; y?: number; scale?: number; facing?: 1|-1;
  pose?: string;         // key into library/poses.json  ("stand", "explain", "wave", "happy", ...)
  hold?: {front?: string; back?: string};   // keys into library/props.json
  talk?: boolean | [number, number][];
  idle?: boolean;
  keys?: Key[];          // a timeline of pose/gesture/position/prop changes within the scene
};
```

`library.ts` (`engine/src/library.ts`) is the only place that turns the raw JSON into typed, validated data:
`lookOf`/`poseOf` throw a helpful `Unknown pose "pont". Did you mean "point"?` error (Levenshtein-distance
suggestion against all known names) if an agent/author typos a name — this is the exact mechanism the checker's
`L01` rule (`05_cli_and_checker.md`) reuses. Colours work the same way: a colour string is either `#hex` or a name
in `paint/palette.ts`'s `PAINT` table, resolved the same way with the same typo-suggestion error.

`library/poses.json` entries carry not just angles but **authoring guidance** consumed by nobody except a human or
an LLM reading the JSON — `emotion`, `use`, `avoid` fields, e.g. pose `"explain"`: `"emotion": "calm, teaching"`,
`"use": "The host's main talking pose..."`, `"avoid": "Big reveals (use present or pointUp)..."`. `library/looks.json`
similarly documents `role`/`use`/`avoid` per look (e.g. `"mascot"`: `"avoid": "Playing a historical person. He is
always himself."`). This is a strong pattern for any library data meant to be picked by an LLM planner: encode not
just the mechanical shape but explicit do/don't guidance right next to it.

## End-to-end: scene → pixels, in order

1. `plan_scenes.py`-equivalent (noesis doesn't show its planner script in the scope read, but the mechanism is
   symmetric to paige's) writes `scenes.json` with `CharacterInScene` entries naming a `look`/`pose`/`keys`.
2. `StageLayout`/`HostLayout`/`FullLayout` (`engine/src/layouts/*.tsx`) read `scene.characters`/`scene.host`, call
   `rigAt(character, t, ground, index, {dur, words, voice})` per character per frame to get a `RigState`.
3. The layout's `draw` callback (memoized with `useCallback`) calls `drawStickman(ctx, lookOf(character.look), rig)`
   inside `<PaintCanvas>`, which also draws screen-box layers/map/chart/etc and then quantizes + outlines the whole
   canvas.
4. Everything else (captions, year badges, screen border, real-photo backgrounds) is composited in plain React/CSS
   around the canvas (`shared.tsx`'s `RealBackground`, `paintOverlays`, `paintScreenBorder`) — only the "drawn" look
   (characters, charts, maps, cards) goes through the pixel-canvas quantization step; real photos/video stay full
   resolution with an optional blur/dim/paper-grain treatment.

Because paige_studio already implements all of steps 2–4 with the same mechanism, **nothing here needs to be
"ported."** The actionable work, if any, is diffing specific library JSON entries (poses, gestures, looks, props,
objects) between the two projects to see if noesis has useful entries paige lacks — see
`06_feature_candidates_for_fable.md` for how to decide whether that's worth doing.
