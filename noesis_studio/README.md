# Noesis Studio

The new Noesis video engine, made for Ziro-style long videos. One `scenes.json` file describes the whole video, and Remotion renders it to one MP4. Everything on screen is drawn in code in an MS Paint style, so there are no image prompts and no shot-by-shot editing.

Status: in development. The stickman rig, kinetic text, year badge and text cards work. Maps, paintings, charts and the scene planner come next (see the roadmap).

## Quick start (Windows, from this folder)

```
npm install
npm run studio          # opens Remotion Studio in the browser: scrub, preview, edit scenes.json live
npm run demo            # renders projects/demo/scenes.json to out/demo.mp4
npx remotion render Episode out/my_video.mp4 --props=projects/my_video/scenes.json
npx remotion still Episode out/check.png --props=projects/my_video/scenes.json --frame=300
```

The 33-second demo renders in about a minute on 4 CPU cores, about twice real time. A 40-minute video should take about 80 minutes.

## How it looks like MS Paint

Each scene is drawn on a canvas at half resolution (`px: 2`), then every pixel snaps to the colours it was drawn with and the canvas is scaled up with nearest-neighbour. That removes anti-aliasing and gives hard, jagged edges. `px: 1` is smooth, `px: 3` is chunkier.

## scenes.json

```json
{
  "fps": 30,
  "px": 2,
  "audio": "projects/demo/voice.mp3",
  "words": [{"word": "What", "start": 0.0, "end": 0.3}],
  "scenes": [ ... ]
}
```

- `audio` and any images are paths inside `public/`.
- `words` is the Whisper word list for the whole video. With it, kinetic text and mouths sync to the voice. Without it, words are spread evenly.
- Every scene has `id`, `template`, `start` and `end` in seconds of the whole video. Optional on every scene: `year` (badge, top-left) and `camera: {"zoom": [1, 1.08], "focus": [x, y]}`.
- Times inside a scene (`at`, `talk`) count from that scene's start.
- Coordinates are 1920×1080 pixels.

### Template `kinetic`

Words type on one at a time.

```json
{"id": "s01", "template": "kinetic", "start": 0, "end": 4.5,
 "text": "What if money was just a promise written on paper?",
 "emphasis": ["promise"], "background": "#ffffff", "size": 110}
```

### Template `stickman`

Characters on a set.

```json
{"id": "s02", "template": "stickman", "start": 4.5, "end": 10.5, "year": "1720",
 "background": {"preset": "outdoor"}, "ground": 900,
 "characters": [
   {"look": "king", "x": 1400, "facing": -1, "hold": {"front": "scroll"},
    "talk": [[1.0, 2.8]],
    "keys": [{"at": 1.0, "pose": "present"}, {"at": 3.0, "pose": "hipsHands"}]},
   {"look": "peasant", "x": -120,
    "keys": [{"at": 0, "x": 620, "dur": 2.2},
             {"at": 3.2, "pose": "shocked", "dur": 0.15},
             {"at": 3.3, "gesture": "shiver", "dur": 1.2}]}
 ],
 "texts": [{"text": "PAPER = PROMISE", "x": 1300, "y": 470, "size": 96, "box": true, "at": 1.8}]}
```

### Real images behind the characters

Any `stickman` scene can put a real map, painting or photo behind the MS Paint layer. The characters, pins and text get a white sticker outline automatically, so they read on busy pictures (`"outline": false` turns it off).

```json
"background": {
  "image": "projects/demo_real/blue_marble_4k.jpg", "size": [4096, 2048], "map": "equirectangular",
  "view": {"from": [0.42, 0.32, 0.45], "to": [0.40, 0.30, 0.30]},
  "pins": [{"lonlat": [-3.7, 40.4], "label": "Spain", "at": 0.3}],
  "arrows": [{"from": {"lonlat": [-72, 22]}, "to": {"lonlat": [-8, 38]}, "at": 1.1, "dur": 0.9}]
}
```

- `view` pans and zooms across the image over the scene: `[centre x, centre y, width]` as fractions of the image. It needs `size` (the image's pixels). Without `view` the image just fills the frame.
- `map: "equirectangular"` lets pins and arrows use `lonlat` on a world map. On any other image use `uv` (fractions of the image).
- Pins drop in at `at`. Arrows draw themselves from `at` over `dur`.
- The background moves less than the characters when the camera zooms (`camera.parallax`, default 0.5), which reads as depth.

### Close-ups on a talking character

Punch in on a character for a few seconds while the background keeps moving, then pull back out:

```json
"camera": {"parallax": 0.35, "keys": [
  {"at": 1.0, "zoom": 2.3, "follow": 0, "dur": 0.45},
  {"at": 2.7, "zoom": 1, "dur": 0.45}
]}
```

`follow` is the index of the character to frame (head and shoulders), and the camera keeps tracking them while they move. `focus: [x, y]` centres a point instead, and a key with neither goes back to the full frame. `dur: 0` is a hard cut. Captions and the year badge stay fixed on screen. The camera is applied inside the drawing, so close-ups stay crisp instead of showing big blocky pixels. See `projects/demo_talking/`.

See `projects/demo_real/` (with `SOURCES.md` for its images).

Character fields: `look`, `x`, `y` (ground, default the scene's), `scale` (1 is about 350 px tall), `facing` (1 right, -1 left), `pose`, `hold` (`front` / `back` hand), `talk` (time ranges where the mouth moves), `keys`.

A key changes something at `at` seconds:

| Field | Effect |
|---|---|
| `pose` | Blend to a pose over `dur` (default 0.25 s). Also resets the face to that pose's face. |
| `x` | Walk to x over `dur` (default at 320 px/s). Legs cycle by distance, and the character turns to face the way it walks. |
| `gesture` | `wave`, `nod`, `shake`, `bounce`, `shiver`, or `none` to stop. Lasts `dur`, or until the next gesture. |
| `jump` | Jump this many pixels high over `dur` (default 0.5 s). |
| `mouth` | `line`, `smile`, `frown`, `o`, `grin`, `shout` |
| `eyes` | `dot`, `wide`, `closed`, `angry`, `sad` |
| `hold` | Change props, e.g. `{"front": "coin", "back": null}` |
| `facing` | Turn around. |

Characters blink on their own.

### Libraries

- **Poses** (`src/rig/poses.ts`): stand, happy, wave, point, pointUp, shrug, cheer, hipsHands, think, shocked, sad, angry, present, offer, facepalm, bow, fist, sneaky, sit, kneel.
- **Looks** (`src/rig/looks.ts`): mascot (Noesis host: top hat, monocle, red scarf), plain, banker, king, queen, peasant, farmer, woman, merchant, soldier, modernSoldier, noble, president.
- **Props** (`src/rig/draw.ts`): moneybag, coin, banknote, scroll, sword, musket, cane, flag, quill, torch.
- **Backgrounds** (`src/paint/scenery.ts`): white, outdoor, room, night, desert, sea. Or a real image (`src/paint/imagery.ts`), see above.

The last two scenes of `projects/demo/scenes.json` show every look and every pose side by side, so you can check the library after you change it.

To add a pose, look or prop, add one entry to the matching file. Scenes refer to it by name. Unknown names stop the render with a list of the valid ones.

## Files

```
src/Episode.tsx              whole video: one Sequence per scene, audio, camera, font loading
src/schema.ts                the scenes.json format
src/paint/PaintCanvas.tsx    the MS Paint canvas (low-res, palette snap, pixelated upscale)
src/paint/palette.ts         MS Paint colours
src/paint/scenery.ts         background sets, text cards, year badge
src/rig/poses.ts             pose library (joint angles)
src/rig/looks.ts             character looks (hats, outfits, faces)
src/rig/animate.ts           keys to rig state: blending, walking, gestures, talking, blinking
src/rig/draw.ts              draws a character from its rig state, plus props
src/templates/*.tsx          one file per scene template
projects/<video>/scenes.json one file per video
public/fonts/                Patrick Hand (SIL Open Font License, OFL.txt)
```

Drawing code must give the same picture for the same frame: no `Math.random()`, no clocks.

## Roadmap

1. More templates: `map` (pins, arrows, shaded land, slow zoom), `painting` (public domain image on a blurred copy of itself), `chart` (counters and bars), `image` (any picture with Ken Burns).
2. Scene planner: script + Whisper words in, `scenes.json` out, a scene every 5 seconds or so.
3. Voice step: chunk the script, batch it through Voice Studio, stitch, run Whisper.
4. Music bed, sound effects, subtitles, and a publish pack (chapters, description, thumbnail).
