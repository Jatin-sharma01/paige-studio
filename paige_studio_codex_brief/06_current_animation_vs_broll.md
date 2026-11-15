# Current animation vs. B-roll baseline

This document quantifies, with real numbers from real projects, how much of a current Paige Studio
video is character animation vs. static B-roll/photo/document vs. kinetic text vs. map/globe. It
exists to give a concrete "what we're starting from" baseline for the owner's direction: *lean
towards animation, rely less on images/templates, improve the 2D (or 3D, if cheap and good-quality)
animation.*

## 0. Which projects this is based on, and a correction to the brief

The brief asked for `projects/obama_bailout/plan_outline.py`, `projects/obama_firestorm/
plan_outline.py` and `projects/why_us_rich_latin_america_poor/plan_outline.py`. Checking the repo:

- **`obama_bailout`** does have a `plan_outline.py` with a `KINDS` dict and `ROWS` block — used below.
- **`obama_firestorm`** has **no `plan_outline.py`** and its `scenes.json` is a one-scene stub
  (`{"title": "The Firestorm & The Law", "scenes": [{"id": "s001", "layout": "kinetic", ...}]}`,
  15 lines total). This project hasn't been built yet — there's nothing to count. It's excluded below.
- **`why_us_rich_latin_america_poor`** has no `plan_outline.py` either — it has `build_scenes.py`,
  a different, older authoring script (its own docstring calls it a "Noesis Studio scenes.json
  Builder"; per the owner's memory, the separate `noesis_studio` project was deleted 28 Oct 2026, but
  this `paige_studio/projects/` folder and its script survive). It doesn't use the `K`/`H`/`ST`-style
  kind codes at all — it hardcodes per-scene-id asset mappings from a CSV. So it's counted directly
  from its **generated `scenes.json`** (`layout`/`template` fields) instead of from source code.

So the real comparison below is **`obama_bailout`** (counted from its `plan_outline.py` `ROWS`, which
is the actual human-authored source) against **`why_us_rich_latin_america_poor`** (counted from its
built `scenes.json`, since its source doesn't use comparable kind codes). Both counting methods land
on the scene's `layout`/`template`, so the two are directly comparable.

## 1. Kind counts, per project

### 1.1 `obama_bailout` — counted from `plan_outline.py`'s `ROWS` (299 rows, before `_split_long` adds extra beats; the built `scenes.json` has 305 scenes because a few long rows get auto-split)

| kind code | layout/template | count | % of rows | animated or static? |
|---|---|---|---|---|
| K | kinetic / kinetic-hook | 121 | 40.5% | **text animation**, no character by default |
| HC | host / host-close-talk | 59 | 19.7% | **animated** (rigged host, static pose w/ breathing+blink+lip-sync) |
| ST | host / host-stats-row | 52 | 17.4% | **animated host** + data-panel animation |
| S2 | stage / stage-two-characters | 20 | 6.7% | **animated** (2 rigged characters) |
| B | full / full-broll-image | 17 | 5.7% | **static photo** (Ken-Burns pan/zoom only) |
| MC | host / host-money-counter | 8 | 2.7% | **animated host** + counter animation |
| CH | full / full-chapter-card | 7 | 2.3% | animated opener graphic, no character |
| CL | host / host-checklist | 6 | 2.0% | **animated host** + list reveal |
| PP | stage / stage-paper-print | 4 | 1.3% | **static** paper cutout, no character |
| G | full / full-globe-map | 2 | 0.7% | pre-rendered 3D camera move, no character |
| D | full / full-document | 2 | 0.7% | **static** scanned document |
| CMP | stage / stage-compare | 1 | 0.3% | **static** two paper cutouts, no character |

Rolled up:
- **Animated host/stage scenes with a rigged character** (HC+ST+S2+MC+CL) = 59+52+20+8+6 = **145 / 299 = 48.5%**
- **Plain static B-roll/document/paper-print/compare** (B+PP+D+CMP) = 17+4+2+1 = **24 / 299 = 8.0%**
- **Kinetic text, no character** (K) = **121 / 299 = 40.5%**
- **Chapter opener graphic, no character** (CH) = **7 / 299 = 2.3%**
- **3D globe clip** (G) = **2 / 299 = 0.7%**

### 1.2 `why_us_rich_latin_america_poor` — counted from the built `scenes.json` (294 scenes)

By `layout`: `host` 112, `full` 81, `stage` 72, `kinetic` 29.

By `template` (full breakdown):

| template | layout | count | % of total | animated or static? |
|---|---|---|---|---|
| host-close-talk | host | 46 | 15.6% | animated host |
| host-painting | host | 39 | 13.3% | animated host |
| full-globe-map | full | 35 | 11.9% | pre-rendered 3D camera move, no character |
| stage-two-characters | stage | 35 | 11.9% | animated (2 characters) |
| full-broll-image | full | 33 | 11.2% | static photo |
| kinetic-hook | kinetic | 29 | 9.9% | text animation, no character |
| host-money-counter | host | 20 | 6.8% | animated host |
| stage-talking-closeup | stage | 19 | 6.5% | animated (1 character, close) |
| stage-paper-print | stage | 15 | 5.1% | static paper cutout, no character |
| full-chapter-card | full | 9 | 3.1% | animated opener graphic, no character |
| full-document | full | 4 | 1.4% | static document |
| host-chart | host | 4 | 1.4% | animated host |
| host-document | host | 3 | 1.0% | animated host |
| stage-compare | stage | 2 | 0.7% | static, no character |
| stage-timeline | stage | 1 | 0.3% | static, no character |

Rolled up:
- **Animated host/stage scenes with a rigged character** (host-close-talk+host-painting+host-chart+
  host-document+host-money-counter+stage-two-characters+stage-talking-closeup) =
  46+39+4+3+20+35+19 = **166 / 294 = 56.5%**
- **Plain static** (full-broll-image+full-document+stage-paper-print+stage-compare+stage-timeline) =
  33+4+15+2+1 = **55 / 294 = 18.7%**
- **Kinetic text, no character** = **29 / 294 = 9.9%**
- **Chapter opener graphic, no character** = **9 / 294 = 3.1%**
- **3D globe clip** = **35 / 294 = 11.9%**

### 1.3 Reading the two side by side

| | obama_bailout | why_us_rich_latin_america_poor |
|---|---|---|
| animated host/stage (rigged character) | 48.5% | 56.5% |
| static B-roll/doc/paper/compare | 8.0% | 18.7% |
| kinetic text (no character) | 40.5% | 9.9% |
| globe (3D camera move, no character) | 0.7% | 11.9% |
| chapter opener (graphic, no character) | 2.3% | 3.1% |

These two videos are produced quite differently: `obama_bailout` leans heavily on kinetic typed text
(a 2008-financial-crisis news-style video, lots of quoted lines and vote tallies typed on screen),
while `why_us_rich_latin_america_poor` leans much more on the globe and on stage scenes with multiple
characters acting — it's a "two conquests" historical narrative with more re-enactment-style beats.
**Neither video is anywhere near 0% B-roll**, but in both, a rigged-character shot (host or stage) is
already the single largest category — the owner's instinct that "we rely heavily on images and
templates" is true for the *data-visual panels* (which are a form of animation, just not character
animation) and for kinetic text, more than it's true of plain still photographs, which are actually a
modest 8–19% of scenes.

## 2. What "animated" actually looks like in a host/stage scene today — checked against real `scenes.json`

Reading real generated scenes from `obama_bailout/scenes.json` (not assumed — pulled directly):

```json
{
  "id": "s001", "start": 0.0, "end": 4.64,
  "layout": "host", "template": "host-close-talk", "close": true, "side": "left",
  "host": {"keys": [{"at": 0.3, "pose": "point"}, {"at": 2.23, "pose": "open"}]},
  "screen": [{"layer": "card", "text": "November 10, 2016", "sub": "Trump arrives at the West Wing...", "at": 0.5}],
  "background": {"image": "assets/fit/obama_trump_oval_office_nov2016_1920.jpg", "drift": -0.03}
}
```

```json
{
  "id": "s003", "start": 8.58, "end": 13.5,
  "layout": "host", "template": "host-stats-row",
  "host": {"keys": [{"at": 0.3, "pose": "explain"}, {"at": 2.36, "pose": "count", "brows": "raised"}]},
  "screen": [{"layer": "stats", "items": [{"value": "ten minutes", "label": ", scheduled"}], "times": [0.0]}],
  "background": {"image": "assets/fit/grant_park_celebration_nov2008_1920.jpg", "drift": -0.03},
  "big": true, "transition": "cut"
}
```

```json
{
  "id": "s061", "start": 461.51, "end": 481.76,
  "layout": "stage", "template": "stage-two-characters",
  "characters": [
    {"scale": 1.5, "pose": "point", "idle": false, "look": "woman", "x": 620},
    {"scale": 1.5, "pose": "armsCrossed", "idle": false, "look": "president", "x": 1300, "facing": -1}
  ],
  "texts": [{"text": "Hillary Clinton", ...}, {"text": "John McCain", ...}],
  "background": {"image": "assets/fit/hillary_clinton_2008_campaign_1920.jpg", "blur": 14, "dim": 0.35}
}
```

**Honest answer**: in practice, a host scene gets exactly **one pose-to-pose ease** over its whole
4–20s run (one `Key` at ~0.3s, one more only if the scene is over ~3.2s) — this comes straight from
`scenekit.py`'s `host_keys()`, which hard-codes "at most two keys". On top of that fixed pose, `rigAt`
adds: continuous idle breathing/head-drift, an occasional blink, and lip-sync mouth movement while
talking — all small, automatic, and not something the author chose per scene. The 20s `host-stats-row`
example above has `"idle": false` on neither Paige-default (idle defaults to true) and gets only two
keys total for a 20-second scene, with a `big: true` data panel doing almost all the visible motion
(the `stats` panel's own text/number reveal). The two-character `stage-two-characters` example is the
most dynamic case: each character gets exactly one static pose for a ~20s scene (`"idle": false`
turns off even the breathing), plus small text name-cards — no gesture, no walking, no camera move in
this particular example. Camera moves (`cameraAt`/`StageLayout`) exist in the engine but are opt-in
per scene (`camera.keys`) and are not used by every `stage` scene.

**Conclusion**: the rig and pose system is capable of continuous small motion (breathing, blink,
lip-sync, eased pose transitions, short gestures, walking, camera framing), but as actually *authored*
today, the overwhelming majority of "animated" host/stage scenes are a single static drawn pose held
for several seconds, with the real visible movement coming from (a) the data-panel animating on top
of/beside the character, (b) lip-sync while she talks, and (c) a very slow background image drift
(±0.03, `director.py:164-168`) behind her. This matches the owner's framing almost exactly: the
engine looks "animated" because something is always moving on screen, but the *character itself* is
rarely doing more than holding a pose and talking.

## 3. The existing vocabulary to extend (so Codex doesn't need to rebuild it)

**Poses** (`library/poses.json`, 23 total): `stand, happy, wave, explain, gesture, point, pointUp,
count, shrug, cheer, hipsHands, armsCrossed, handsBehind, think, shocked, nervous, sad, angry, fist,
present, offer, facepalm, laugh, lookUp, bow, sneaky, sit, kneel, open, weigh`. Each is just a set of
~10 joint-angle deltas from `stand` plus a default face — cheap to add more of (a new pose is a JSON
object, no code change needed as long as the joint names match `BONES` in `rig/draw.ts`).

**Gestures** (`library/gestures.json`, 7 total): `nod, shake, tilt, beat, wave, bounce, tremble` —
short (≤2s), layered motion on top of a pose. Also cheap to extend; each is currently a few lines of
sine-wave math in `rig/animate.ts:127-133`, so a *new* gesture does need a small code addition there
(unlike a new pose, which is pure data).

**Looks/characters** (`library/looks.json`, 11 total): `paige, mascot, plain, banker, king, queen,
peasant, farmer, woman, merchant, soldier, modernSoldier, noble, president` — built from a small set
of outfit/hair/hat/face primitives already drawn in `rig/draw.ts`.

**Faces** (`library/faces.json`): mouth (6), eyes (5), brows (7) — small closed enums, each already
drawn.

**Held props** (`library/props.json` + `rig/props.ts`): `moneybag, coin, banknote, goldBar, scroll,
bond, ledger, key, quill, sword, musket, cane, flag, torch`.

This is a real, reusable "rig language" — any plan for more animation should extend these tables
before inventing a new system, since the drawing code (`rig/draw.ts`, `rig/animate.ts`) already knows
how to interpolate between poses, layer gestures, and draw props at a hand.

## 4. Concrete options for "more 2D/3D animation, less B-roll" — with an honest difficulty read

1. **More poses and gesture combinations (cheapest).** Pure-data additions to `poses.json`/
   `gestures.json` plus loosening `scenekit.py`'s `host_keys()` (currently hard-capped at 2 keys per
   scene) and `POSES`/`SERIOUS` rotation lists to use 3–4 keys for longer scenes. *Difficulty: low.*
   No engine code changes for new poses; a few lines for new gesture math. This alone would make
   existing host/stage scenes visibly busier without touching the rendering pipeline, but it's a
   small perceptual win, not a structural one — the character still never leaves a standing pose.

2. **More camera use in stage scenes.** `StageLayout`'s `camera.keys` (zoom/focus/follow) already
   exists and is proven in the engine, but is rarely set in the plans sampled above. Wiring a default
   "camera leans in" behaviour into `_stage`/`_talk` (similar to how `director.py` already adds
   background `drift` automatically) would add motion with zero new drawing code. *Difficulty: low.*

3. **Walking/blocking in stage scenes.** The engine already supports a character walking to a new
   `x` (phased leg-cycle in `rigAt`, `animate.ts:107-118`) — currently almost never used in the sampled
   plans (both examples above have `idle: false`, static `x`). Authoring more `keys` with an `x` move
   per `_stage` call is a planning/authoring change, not an engine change. *Difficulty: low–medium*
   (mostly a matter of writing richer plans; the checker's C01 rule already guards against walking
   off-frame).

4. **Procedural crowd/multi-character scenes.** The engine's `StageScene.characters[]` already
   supports an arbitrary number of characters (not just two) with independent idle-phase offsets so a
   crowd doesn't move in lockstep (`animate.ts:161`, `index * 1.7` phase offset) — this just isn't
   exercised by `scenekit._stage`, which is written for a small named cast. A `04_engine_architecture.md`
   cross-reference: a sibling project's (now-deleted `noesis_studio`) crowd system is a possible
   pointer if the owner wants to look at that approach, but it should not be copied wholesale per the
   "no disguised copying of others' scripts" rule — it's referenced here only as a pointer, not
   duplicated. *Difficulty: medium* — needs a new `_crowd`-style `scenekit` method and probably a
   simple layout/positioning helper (grid or scatter placement), but no new engine primitives.

5. **Simple 2D object/scene animation — panning illustrated/multi-layer scenes instead of static
   photos.** The `_parallax` method (`scenekit.py:415-427`) already renders a still photo to a 2.5D-
   panned video clip via `agents/parallax` — this is the one place the repo already does something
   more than a flat Ken-Burns move on a photo, but it's pre-baked offline per scene (not live-animated
   in the Remotion engine) and appears unused by the two sampled projects. Expanding it — more photos
   routed through `_parallax` instead of `_image`, or a cheap multi-layer "cut the photo into
   foreground/background and pan them at different rates" pass — is a real lever for "animation, not
   B-roll" without inventing a new character system. *Difficulty: medium* — the tooling exists, it
   just needs to be used more and possibly made faster/more automatic (it currently needs a rendered
   clip per shot, which is slower than a plain image layer).

6. **A lightweight 3D option.** The one real 3D-adjacent precedent in the repo is
   `agents/globe/` — it drives **MapLibre GL** (`globe.html:11-12`, `maplibregl.Map`) in a real
   browser via Puppeteer (`render.mjs:29-79`, `headless: true`), flying a 3D camera over NASA Blue
   Marble satellite imagery and terrain, and renders each shot offline to an `assets/clips/
  globe_<id>.mp4`, which is then played back as an ordinary `video` layer inside the normal 2D
   engine. This is a proven, working "render a real 3D scene offline, ship it as a video clip, no
   WebGL in the live render path" pattern — and it is currently the *second-largest* "animated"
   category in `why_us_rich_latin_america_poor` (11.9% of scenes) once B-roll stills are excluded.
   Extending this same trick to other 3D content (e.g. a Three.js scene instead of MapLibre, rendered
   the same offline-headless-browser-to-mp4 way) is the most honest path to "3D if needed" the owner
   asked about — it reuses a pattern that's already shipped and already passed review, rather than
   adding a live 3D renderer to the Remotion pipeline. *Difficulty: medium-high* — the
   render/headless/Puppeteer plumbing already exists and is reusable, but building a *new* 3D scene
   (not just a map) worth looking at (ships, buildings, battles) is real asset/scene-design work, not
   a quick config change. Note also the owner's 3 Nov 2026 rejection of a three.js animated cold open
   for long videos ("not at all good") — any new 3D work should be scoped carefully (a single
   establishing shot, not a whole opener) and shown to the owner early rather than built out fully
   on spec.

**Bottom line for Codex**: the single highest-leverage, lowest-risk change is #1+#2+#3 together —
they're all "use more of what `rigAt`/`StageLayout` can already do" rather than new engine work, and
they directly address the gap in §2 (static held poses). #5 is the next most promising "real
animation, not just a moving camera on a photo" lever, since the tooling is already built. #4 and #6
are the right scope for genuinely new capability, but should follow #1–#3/#5, and #6 specifically
should start from the one 3D pattern (`agents/globe`) that's already shipped and approved, rather than
introducing a new 3D stack.
