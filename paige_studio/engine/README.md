# engine/

The code that turns a `scenes.json` into pictures. It is a [Remotion](https://www.remotion.dev) composition (React + TypeScript), so the same code runs live in the browser on the review page and frame by frame in the final render. Agents don't edit it to make a video; they write `scenes.json`. Engine changes are for new abilities, and the owner approves them.

## How a frame is drawn

For each frame, the scene playing at that moment draws in five layers, bottom to top:

1. **Backdrop**: the theme's colour, a soft glow, paper or grain texture and a vignette (`paint/backdrop.tsx`), so dark videos never look flat.
2. **Media**: real pictures, document scans and clips, as HTML under the drawing (`layers/Media.tsx`), with the theme's colour grade.
3. **Cutouts behind** the characters (`depth: "back"`, the default).
4. **The MS Paint canvas** (`paint/PaintCanvas.tsx`): maps, charts, cards, document marks, objects, characters and text, drawn at half resolution (`px: 2`), snapped to the colours used and scaled up without smoothing, which gives the hard jagged MS Paint edges. A white chalk edge is added round everything (the theme's `chalk`), so drawings never disappear into a dark background.
5. **Cutouts in front** (`depth: "front"`).

Nothing is random: every wobble, blink and texture comes from a hash of the frame, so a frame always renders the same, in the preview and in the MP4.

## Folders

| Path | What it does |
|---|---|
| `src/Episode.tsx` | The whole video: one Sequence per scene, the narration, sound effects, the font, the loudness file for the mouths, the review box. |
| `src/schema.ts` | The shape of `scenes.json`, with a comment on every field. **The reference.** |
| `src/library.ts` | Reads `library/` (poses, looks, props, objects, themes) and gives "did you mean" errors. |
| `src/layouts/` | One file per layout: `StageLayout` (characters acting), `HostLayout` (host beside a screen box), `FullLayout` (one layer fills the frame), `KineticLayout` (words typing on). `shared.tsx` has what they share: captions, texts, year badge, credit line, the screen box border. |
| `src/layers/` | What goes in a screen box or full frame: `map.ts` (vector world map, highlights, pins, routes, labels), `chart.ts` (counter, bars, line; text cards), `Media.tsx` (images with Ken Burns moves, documents with focus and marks, clips, cutouts), `places.ts` (place names to coordinates), `frame.ts` (box geometry). |
| `src/rig/` | The stickman: `animate.ts` (pose easing, gestures, idle breathing, blinks, the talking mouth), `draw.ts` (body, face, brows, hats, outfits), `props.ts` (held props). |
| `src/paint/` | Drawing helpers: brush, palette, backdrop, scenery (sets, texts, captions, badges, credits), objects (bank, palace, ship...), camera, images. |
| `assets/fonts/` | Patrick Hand (SIL Open Font License), the hand-drawn font used everywhere. |

## scenes.json in short

The full reference is `src/schema.ts`. The rules for what to put in it are `rules/RULES.md`; the names are in `library/CATALOG.md`.

```json
{
  "title": "The Gold Standard",
  "fps": 30,
  "theme": "parchment",
  "audio": "audio/voice.mp3",
  "words": "audio/voice.words.json",
  "places": {"Batavia": [106.8, -6.1]},
  "scenes": [
    {"id": "s001", "layout": "kinetic", "start": 0, "end": 3.2, "template": "kinetic-hook",
     "note": "Cold hook", "text": "Who decides what money is worth?", "emphasis": ["worth?"]},

    {"id": "s002", "layout": "host", "start": 3.2, "end": 9.8, "template": "host-map-route",
     "note": "Silver leaves Potosí for Seville", "side": "left",
     "screen": [{"layer": "map", "view": {"from": {"center": [-35, 10], "width": 130}},
                 "routes": [{"from": "Potosi", "to": "Seville", "at": 1.5, "dur": 3, "ship": true}],
                 "pins": [{"place": "Potosi", "label": "Potosí", "at": 0.8}]}]},

    {"id": "s003", "layout": "full", "start": 9.8, "end": 15, "template": "full-broll-image",
     "note": "The mint at Potosí", "caption": "Potosí, 1700s",
     "layers": [{"layer": "image", "file": "assets/images/potosi_mint.jpg", "move": "in"}]},

    {"id": "s004", "layout": "stage", "start": 15, "end": 21, "template": "stage-two-characters",
     "note": "The king demands more silver",
     "background": {"preset": "room"},
     "characters": [
       {"look": "king", "x": 1350, "facing": -1, "talk": [[0.4, 2.2]],
        "keys": [{"at": 0.4, "pose": "point"}, {"at": 2.4, "pose": "armsCrossed"}]},
       {"look": "merchant", "x": 560, "keys": [{"at": 2.4, "pose": "nervous", "brows": "worried"}]}],
     "objects": [{"kind": "chest", "x": 960, "scale": 0.8, "at": 1}]}
  ]
}
```

- Times are seconds. A scene's `start` and `end` are in the whole video; every `at` inside a scene counts from the scene's start.
- Coordinates are pixels in the 1920×1080 frame. Character `x` and object `x`/`y` are the feet / bottom centre.
- File paths are inside the project folder (`assets/...`, `audio/...`).
- Colours: `"accent"`, `"accent2"`, a palette name, or a hex code.

**Layouts**: `stage` (`background`, `ground`, `characters`, `objects`, `texts`, `camera`), `host` (`side`, `host`, `screen`, `close`, `texts`), `full` (`layers`, `host`, `texts`), `kinetic` (`text`, `emphasis`, `size`, `color`). Every scene can have `year`, `caption`, `theme`, `sfx`, `cutouts`.

**Layers** (in `screen` and `layers`; each replaces the one before at its `at`, sliding in and pushing the old one out unless it sets `"enter": "cut"`): `image` (`file`, `move`, `fit`, `grade`), `document` (`file`, `focus`, `marks`), `video` (`file`, `from`, `volume`, `rate`), `map` (`view`, `highlight`, `pins`, `routes`, `labels`, `image`), `chart` (`chart`, `title`, `from`/`to` or `data`, `prefix`, `suffix`, `source`), `card` (`text`, `sub`). Any layer can set `credit` (or `false`); otherwise the credit comes from `assets/index.json`.

**Characters**: `look`, `x`, `scale`, `facing`, `pose`, `hold`, `talk` (`true` or time ranges), `idle`, and `keys` that change `pose`, `x` (walk), `facing`, `gesture`, `mouth`, `eyes`, `brows`, `hold`, `jump` at a time, easing over `dur`.

## Motion

The owner's brief is calm and seamless. Poses ease in with a slight settle (`rig/animate.ts`); the face changes a moment after the body; gestures fade in and out and stay small; idle breathing and head movement are slow sines; blinks come every 2 to 5.5 seconds. The mouth opens only while a character talks: from the narration's loudness file when there is one (`audio/voice.levels.json`, made by `agents/align`), else from the word timings, else a gentle made-up rhythm.

## Speed

Rendering runs Chrome on the CPU, one frame at a time per core; the graphics card helps little. Expect about real time to two times real time on a 4-core machine for scenes with maps and pictures; more cores render faster. The review page doesn't render at all: it runs the engine live.
