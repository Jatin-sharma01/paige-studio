# Engine architecture

This document explains, with real code, how Paige Studio turns a plan into a rendered video. It is
written for an AI coding agent with no other context on this repo. All paths are relative to
`paige_studio/` unless given in full. Line numbers are accurate as of this read of the repo
(branch `paige`).

The pipeline, top to bottom:

```
agents/builder/scenekit.py (Video class)   -- a human-authored plan of (anchor, kind, args) rows
        |  Video.build() -> Video.write()
        v
agents/builder/director.py                 -- optional automated "editing pass" over the scene list
        v
projects/<name>/scenes.json                 -- the single source of truth for one video (schema.ts)
        v
engine/src/layouts/{Full,Host,Stage,Kinetic}Layout.tsx   -- one React/Remotion component per `layout`
        v
engine/src/paint/PaintCanvas.tsx            -- a <canvas> that every layout draws into, then MS-Paint-ifies
        v
engine/src/rig/{animate,draw,props}.ts      -- turns a `CharacterInScene` into a drawn stick figure
        v
rules/check/check.ts                        -- a linter run over scenes.json before anything renders
```

Nothing in this pipeline uses WebGL, a 3D engine, or a video-generation model. Every pixel on screen
(apart from real photos/documents/video clips and the one globe exception below) is drawn by hand
with the 2D Canvas API, frame by frame, as pure functions of time.

---

## 1. `engine/src/schema.ts` — the shape of `scenes.json`

This file (381 lines) is the single contract between the Python authoring side and the TypeScript
rendering side. Everything below is this file's actual types, not a paraphrase.

### 1.1 Episode level

```ts
export type EpisodeProps = {
  title?: string;
  channel?: string;        // library/channels profile: host, theme, fps, look defaults
  fps?: number;             // default 30
  px?: number;              // MS Paint pixel size: 1 = smooth, 2 = default, 3 = chunky
  theme?: string | ThemeOverride;
  audio?: string;           // narration mp3/wav
  words?: Word[] | string;  // Whisper word timestamps (or a path to them)
  places?: Record<string, [number, number]>;
  scenes: Scene[];
  music?: string;
  chapterTag?: boolean;
  assets?: Record<string, AssetInfo>;  // filled by tools, used for credit lines
  review?: ReviewMark;                 // filled by the review page
  lane?: 'plate' | 'fg' | 'overlay';    // fast-lane exporter only
};
```
(`schema.ts:7-26`)

### 1.2 The four scene `layout`s

A `Scene` is a discriminated union on `layout`:

```ts
export type Scene = StageScene | HostScene | FullScene | KineticScene;
```
(`schema.ts:46`)

All four share `SceneBase` (`schema.ts:49-72`): `id`, `start`, `end`, `template` (which
`library/templates` entry this came from, informational), `note` (shown to the owner on the review
page), `year` badge, `caption`, per-scene `theme` override, `sfx`, `cutouts` (photo cutouts),
`transition` (one of 16 named moves — fade/push/cut/whip/zoom/wipe/flash/paint/bucket/tear/
shutter/pixel/slam/doors/scribble/film/glitch), `motion` (camera push/punch/focus), `stamps`
(rubber stamps / lawn signs / price tags), `marks` (hand-drawn circles/arrows/underlines/spot).

The four layouts, verbatim:

```ts
// ---- stage: characters acting across the frame ----
export type StageScene = SceneBase & {
  layout: 'stage';
  background?: Background;
  ground?: number;             // y of the floor line, default 900
  characters: CharacterInScene[];
  objects?: SceneObject[];
  texts?: TextItem[];
  camera?: Camera;
  outline?: string | false;
};

// ---- host: the host on one side, a screen box on the other ----
export type HostScene = SceneBase & {
  layout: 'host';
  side?: 'left' | 'right';
  background?: Background;
  host?: Partial<CharacterInScene>;   // default: Paige, pose "explain", talks whole scene
  screen: Layer[];                     // what's in the box; each layer replaces the one before
  texts?: TextItem[];
  close?: boolean;
  big?: boolean;                       // board fills most of the frame, text ~30% larger
  boxIn?: 'drop' | 'rise' | 'slide' | 'swing';
};

// ---- full: one layer fills the frame, the host can pop into a corner ----
export type FullScene = SceneBase & {
  layout: 'full';
  layers: Layer[];
  background?: Background;
  host?: Partial<CharacterInScene> & {side?: 'left' | 'right'; at?: number; until?: number};
  texts?: TextItem[];
};

// ---- kinetic: words type onto the screen ----
export type KineticScene = SceneBase & {
  layout: 'kinetic';
  text: string;
  emphasis?: string[];
  size?: number;        // default 110
  color?: string;
  style?: 'paper' | 'marker' | 'hit' | 'strips' | 'chalk' | 'over' | 'notebook';
  background?: Background;
  host?: Partial<CharacterInScene> & {side?: 'left' | 'right'; at?: number; until?: number};
};
```
(`schema.ts:104-150`)

Plain-language summary of the four:
- **stage**: a little theatre set, full frame — one or more rigged stick characters acting, a real-
  image or preset backdrop, objects, free-floating text cards, a scripted camera (zoom/follow/focus
  keyframes).
- **host**: Paige (or whoever `host.look` names) stands to one side; a "screen box" on the other side
  shows a sequence of `Layer`s (an image, a map, a chart, a text panel, a data-visual panel…).
  This is the workhorse of the channel — the "host explains over a picture/graphic" shot.
- **full**: one `Layer` (or a time-sequence of them) fills the whole 1920×1080 frame — this is where
  plain B-roll photos, documents, video clips and the pre-rendered globe clips live. The host can pop
  up small in a corner for one line (`host.at`/`until`), then disappear.
- **kinetic**: words typed onto the screen in sync with the voice track, in one of 7 visual styles.
  Paige can optionally pop up beside the text.

### 1.3 `Layer` — the 60+ things that can go in a `host.screen[]` or a `full.layers[]`

```ts
export type Layer = ImageLayer | DocumentLayer | VideoLayer | MapLayer | ChartLayer | CardLayer
  | QuoteLayer | StatsLayer | ListLayer | TimelineLayer | VersusLayer | HeadlineLayer
  | ReceiptLayer | CashLayer | PeopleLayer | PaycheckLayer | UnitsLayer | ScaleLayer | SpreadLayer
  | TitleLayer | RoadLayer | FlowLayer | TrendLayer | FlapLayer | MythLayer | BuildLayer
  | CalendarLayer | BubbleLayer | TickerLayer | DominoLayer | GaugeLayer | IcebergLayer | RaceLayer
  | StairsLayer | ChapterLayer | PileLayer | BoardLayer | JengaLayer | NestLayer | DonutLayer
  | FunnelLayer | LoopLayer | BurnLayer | FlipLayer | AlertsLayer | PressLayer | TugLayer
  | EndCardLayer | ScorecardLayer | FlipMapLayer | SeatsLayer | CalledLayer | PostLayer;
```
(`schema.ts:153-158`)

These fall into clear families:
- **Media** (real assets, not drawn): `image` (Ken-Burns `move`, `fit`, colour `grade`), `document`
  (scanned document, zoom-to-`focus` + `marks`), `video` (archive clip, muted, `from`/`rate`/`grade`).
- **Map**: `map` — a hand-painted 2D equirectangular map with camera `view`, country `highlight`,
  `pins`, `routes`, `regions` (historical shapes drawn with an animated outline-then-fill).
- **Chart**: `chart` — `counter` | `bars` | `line`, with roll-up digit animation.
- **Text/data panels** (`engine/src/layers/panels.ts`): `card`, `quote`, `stats`, `list`, `timeline`,
  `versus`, `headline` — each builds up piece by piece over time via a `times`/`step` field.
- **"Picture the number" visuals** (`engine/src/layers/visuals.ts`): `receipt`, `cash`, `people`,
  `paycheck`, `units`, `scale`, `spread`, `title`, `road` — numbers rendered as a till receipt, cash
  stacks, a crowd of 100 people, a bitten paycheck, a balance scale, etc., so a figure is "shown as
  something you can see" instead of just a number ticking up.
- **Explainer panels** (`engine/src/layers/explain.ts`): `flow` (coins travelling node to node),
  `trend` (a line drawing itself through points), `flap` (airport split-flap board), `myth`
  (claim struck through, then the fact), `build` (houses building themselves), `calendar`
  (tear-off calendar).
- **"Story/drama" panels** (`engine/src/layers/drama.ts`, `story.ts`): `bubble` (inflating balloon
  that bursts), `ticker` (market screen), `domino`, `gauge` (dial), `iceberg`, `race` (bar-chart
  race), `stairs` (a little figure climbing/falling), `chapter` (the animated chapter-opener: brush
  stroke + stamped number + progress dots), `jenga` (tower that comes down), `nest`, `donut`,
  `funnel`, `loop` (flywheel), `burn` (cash on fire), `flip` (card turning over), `alerts` (phone
  notifications), `press` (spinning newspaper), `tug` (tug of war), `scorecard`, `endcard`.
- **Election panels** (`engine/src/layers/Election.tsx`, added for Video 12): `flipmap` (US map,
  states pour into colour), `seats` (hemicycle), `called` (PROJECTED banners), `post` (social
  post/phone call card).
- **Photo panels** (`engine/src/layers/Photos.tsx`): `pile` (photos tossed on a desk), `board`
  (cork evidence board with red string links).

Every one of these is a **2D canvas drawing routine that animates shapes, text and numbers** — none
of them puts a moving character or a 3D object on screen. The only thing in this whole `Layer` union
that is a rendered character is the host standing beside the box (handled separately, see §2 and §4),
and the only thing that is genuinely 3D-rendered is the pre-baked `globe_*.mp4` clip played back as a
plain `video` layer (see File 2 for detail on `agents/globe`).

### 1.4 Characters, poses, keys, gestures

```ts
export type CharacterInScene = {
  look: string;             // library/looks.json
  x: number; y?: number; scale?: number; facing?: 1 | -1;
  pose?: string;             // library/poses.json
  hold?: Partial<Record<Hand, string>>;
  talk?: boolean | [number, number][];
  idle?: boolean;            // breathing/small head movement, default true
  keys?: Key[];
};

export type Key = {
  at: number; dur?: number;
  pose?: string; x?: number; facing?: 1 | -1;
  gesture?: Gesture | 'none'; mouth?: Mouth; eyes?: Eyes; brows?: Brows;
  hold?: Partial<Record<Hand, string | null>>;
  jump?: number;
};

export type Gesture = 'wave' | 'nod' | 'shake' | 'tilt' | 'beat' | 'bounce' | 'tremble';
```
(`schema.ts:351-378`)

A character's whole performance in a scene is just a sorted list of `Key`s: at keyframe N, ease to a
named pose over `dur` seconds (default 0.7s, cubic ease, no overshoot — see §4), optionally walk to a
new `x`, optionally layer a short `Gesture` (wave/nod/shake/tilt/beat/bounce/tremble) on top for up to
a couple of seconds, optionally swap a held prop. That's the entire animation vocabulary for a
character; there is no skeletal mesh, no inverse kinematics beyond the two-bone leg/arm model in
`rig/draw.ts`, and no per-frame hand-authored motion — everything between keys is interpolated.

---

## 2. `engine/src/layouts/*.tsx` — dispatching a scene to a renderer

Each of the four `layout` values has exactly one React/Remotion component. `EpisodeInfo` (theme,
word timings, voice-loudness function, place lookup, asset credits) is threaded through
`EpisodeContext` (`shared.tsx:26-41`) so every layout can read it with `useEpisode()`.

**`shared.tsx`** holds what all four have in common:
- `paintLayer()` (`shared.tsx:57-129`) — a giant `if (layer.layer === 'x') paintX(...)` switch that
  calls the right `paintXxx` canvas-drawing function for every one of the ~55 `Layer` kinds listed
  above, then draws its credit line.
- `paintOverlays()` (`shared.tsx:132-147`) — draws free `texts[]`, the lower `caption`, the year
  badge, and `stamps` — identical on every layout.
- `paintScreenBorder()` — the drawn border around a host scene's "screen box".
- `RealBackground` — a Remotion `<Img>` for a scene's blurred/panned real-photo background, with
  paper-grain texture overlay.

**`FullLayout.tsx`** (62 lines): computes which `layers[]` entry is currently `showing()` (from
`engine/src/layers/Media.tsx`), draws it with `paintLayer`, optionally fades the host in/out of a
bottom corner (`rigAt` + `drawStickman`, `FullLayout.tsx:30-40`), then runs everything through
`<PaintCanvas>`. Boards (`BOARDS` set, line 14) get drawn 1.3× larger so text reads on a phone.

**`HostLayout.tsx`** (98 lines): computes box geometry from `hostGeometry()` (left/right mirrored,
`close`/`big` variants), optionally animates the box's one-time arrival (`boxArrive()` — drop/rise/
slide/swing, `HostLayout.tsx:25-39`), builds the host's `CharacterInScene` (default `look: 'paige'`,
`pose: 'explain'`, `talk: true`), calls `rigAt()` once for that character, and draws screen-box
layers + the stick figure + overlays into one `<PaintCanvas>`.

**`StageLayout.tsx`** (81 lines): the most "animated" layout — computes `rigAt()` for every character
in the scene, computes a camera (`cameraAt()`/`parallax()`), draws the background/objects/characters
inside `applyCam(ctx, ...)` so a camera zoom genuinely reframes the drawn scene (not just a CSS
transform on a flat image).

**`KineticLayout.tsx`** (369 lines): the only layout with no character rig by default. Splits
`scene.text` into tokens, works out when each token "appears" from Whisper word timestamps
(`appear` array, lines 62-69), then draws one of 7 page styles (`paper`, `marker`, `hit`, `strips`,
`chalk`, `over`, `notebook`) — each is a bespoke canvas routine (torn paper strip, chalk underline,
highlighter sweep, etc.). If `scene.host` is set, the same host pop-up code as `FullLayout` runs
(lines 74-85).

---

## 3. `agents/builder/scenekit.py` — the authoring DSL

`scenekit.py` (1178 lines) is the single Python module every video's `plan_scenes.py` imports. A human
writes a plan as a list of rows:

```python
from scenekit import Video
v = Video('why_us_rich_latin_america_poor')
v.plan([
    (0,  'kinetic', {'text': 'There is a city in the Sonoran desert called Nogales.', 'em': ['Nogales.']}),
    (1,  'image',   {'f': 'nogales_border_fence_wall.jpg', 'cap': 'Nogales: one city, two countries'}),
    (3,  'globe',   {'to': [-110.94, 31.33], 'width': 14, 'pins': [{'place': [-110.94, 31.33], 'label': 'Nogales', 'at': '@Nogales'}]}),
    ((24, 9), 'host', {'f': 'sonoran_desert_landscape_arizona.jpg'}),
])
v.write()
```
(docstring, `scenekit.py:7-15`)

### 3.1 The `Video` class

- `__init__` (`scenekit.py:100-112`) loads the project's existing `scenes.json` (for `title`/`audio`/
  `words`/`places`/`music`), loads the Whisper word timings, and derives sentence boundaries
  (`agents/builder/sentences.py`).
- `word_index(anchor)` / `cut(anchor)` / `at(value, s0, s1)` (lines 115-172) are the time-anchoring
  system: an `anchor` is either a sentence number, `(sentence, word-index)`, or `(sentence, "word")`
  — the row starts exactly where that word is spoken (minus a small lead-in). Inside a row, any time
  field (`at`, `stamps[].at`, etc.) can be `'@word'` meaning "the first time that word is said after
  the scene starts".
- `build()` (lines 212-250) walks the plan, resolves every row's start/end time, applies directives
  (`'bg'`, `'side'`, `'mood'` — persistent state changes rather than scenes), calls
  `_split_long()` first if `direction.json` sets a `split_long` limit (so no still picture plays too
  long without Paige cutting in), then dispatches each row to a `_{kind}` method by Python
  reflection: `getattr(self, f'_{kind}')(sid, t, end, anchor, args, state, n)`.
- `write(direct=False, sfx=False)` (lines 252-296) calls `build()`, optionally runs
  `director.direct()` over the result, assembles the final `scenes.json` dict, resolves any pending
  `globe` shots via `agents/globe`, writes the file, and prints a scene-count/kind-histogram summary.

### 3.2 The ~60 `_{kind}` builder methods

Every method takes `(sid, t, end, anchor, a, state, n)` and returns a partial scene dict (merged with
`{id, start, end, note}` in `build()`). Grouped by what they build:

| method | layout/template it emits | one-line description |
|---|---|---|
| `_kinetic` | kinetic / kinetic-hook | Typed text, optional style/background/host pop-up |
| `_image` | full / full-broll-image | One or more whole pictures (Ken Burns move), optional then/now wipe, optional cropped `cover` fit |
| `_parallax` | full / full-clip | Renders a still into a 2.5D-panned clip via `agents/parallax` (pre-baked video, not live) |
| `_footage` | full / full-clip | Plays an archive film clip muted, full frame |
| `_document` | full / full-document | A scanned document shown whole, never zoomed |
| `_print` | stage / stage-paper-print | A portrait as a paper cutout "stuck" on a stage (no character) |
| `_host` | host / host-painting | Paige beside a picture (or picture sequence) in the screen box |
| `_close` | host / host-close-talk | Paige close up, bigger box; card text or a single picture |
| `_hdoc` | host / host-document | Paige beside a document |
| `_counter` | host / host-money-counter | Paige beside a counting-up number |
| `_bars` | host / host-chart | Paige beside a bar chart |
| `_globe_spec`/`_globe` | full / full-globe-map | Queues a 3D globe fly-over shot (rendered later by `agents/globe`), plays it as video |
| `_hglobe` | host / host-globe-map | Same globe shot, inside Paige's screen box |
| `_stage` | stage / stage-two-characters | A small cast of rigged stick characters acting out a beat |
| `_talk` | stage / stage-talking-closeup | Paige close on a stage, key words popping in beside her |
| `_compare` | stage / stage-compare | Two paper-print cutouts side by side with labels (no characters) |
| `_timeline` | stage / stage-timeline | Dates popping in along a line (no characters) |
| `_chapter` | full / full-chapter-card | Chapter opener (animated brush/stamp/dots, or a plain card) then a picture |
| `_quote` | host/full-quote-card | A documented quote, typed word-by-word on the voice |
| `_stats` | host/full-stats-row | 2–4 big numbers landing on their own word |
| `_list` | host/full-checklist | A checklist that reveals line by line |
| `_life` | host/full-life-timeline | A life/period timeline on one line |
| `_versus` | host/full-versus | Tale-of-the-tape two-column comparison |
| `_headline` | host/full-newspaper-headline | A newspaper front page |
| `_flow` | host/full-flow | Coins travelling node-to-node ("who pays whom") |
| `_trend` | host/full-trend-line | A line drawing itself through recorded data points |
| `_flap` | host/full-flap-board | Airport split-flap board |
| `_myth` | host/full-myth-fact | Claim struck through, then the fact |
| `_build` | host/full-house-builder | Houses building themselves (a count visual) |
| `_calendar` | host/full-calendar-flip | Tear-off calendar between two years |
| `_title` | full / full-title-drop | The video's question, built letter by letter, over a blurred picture |
| `_road` | full / full-road-trip | A road-trip signpost sequence with a camera pan |
| `_receipt` | host/full-receipt | A sum worked out on a till receipt |
| `_cash` | host/full-cash-stacks | Amounts as stacks of cash |
| `_people` | host/full-people-grid | A percentage as a crowd of up to 100 people/houses |
| `_paycheck` | host/full-paycheck | A share of income bitten out of a paycheck |
| `_units` | host/full-years-of-pay | How many units (years, houses…) a figure buys |
| `_scale` | host/full-balance | Two counts on a tipping balance |
| `_spread` | host/full-estimates-line | Estimates as pins on a number line |
| `_bubble` | host/full-bubble | A balloon inflating then bursting |
| `_ticker` | host/full-ticker | A dark market-screen line chart |
| `_domino` | host/full-domino | Cause-and-effect dominoes falling on their words |
| `_gauge` | host/full-gauge | A dial needle swinging across words |
| `_iceberg` | host/full-iceberg | What's seen vs. what's hidden, camera "dives" |
| `_race` | host/full-race | A bar-chart race through recorded periods |
| `_stairs` | host/full-stairs | A little figure climbing/falling a step per word |
| `_pile` | host/full-photo-pile | Photos tossed onto a desk, one per beat (always shown whole) |
| `_board` | host/full-evidence-board | Cork board with photos/notes joined by red string |
| `_jenga` | host/full-jenga | A block tower that trembles and comes down |
| `_nest` | host/full-nest | A small amount drawn to scale inside a huge one |
| `_donut` | host/full-donut | A share as a sweeping ring |
| `_funnel` | host/full-funnel | A crowd pouring through a funnel |
| `_loop` | host/full-loop | A flywheel of cause and effect |
| `_burn` | host/full-burn | Cash stacks on fire |
| `_flip` | host/full-flip-card | A card that turns over on a word |
| `_alerts` | host/full-phone-alerts | A phone with notifications stacking up |
| `_press` | host/full-spinning-paper | A newspaper spinning up to camera |
| `_scorecard` | host/full-scorecard | A table that fills in across the video |
| `_endcard` | full / full-end-card | The last 5–20s end-screen frame, Paige beside it |
| `_tug` | host/full-tug-of-war | A tug-of-war flag moving on its words |
| `_flipmap_file`/`_flipmap` | host/full-flipmap | US election map, states pour into colour |
| `_seats` | host/full-seats | A hemicycle of seats flipping colour |
| `_called` | host/full-called | "PROJECTED" banner cards |
| `_post` | host/full-post | A social-post or phone-call card, typed on |
| `_map` | host/full-map-campaign | 2D painted map with pins/routes/highlights |

Every one of these — with the exception of `_host`, `_close`, `_hdoc`, `_counter`, `_bars`, `_stage`,
`_talk`, and the globe/map variants — is a **text-and-shape graphic**, not a character animation. Even
the ones that put Paige in the frame (`_host`, `_close`, etc.) only call `host_keys()` (below), which
gives her at most two pose changes for the whole scene.

### 3.3 Shared helpers

- **`_panel(...)`** (lines 650-658): the single dispatcher used by ~30 of the `_{kind}` methods above
  — if the row says `full: true` the panel fills the whole frame (with an optional host pop-up);
  otherwise it goes into the host's screen box with Paige standing beside it. This is *why* almost
  every data-visual layer can appear either as a full-frame graphic or a "Paige explains this board"
  shot — it's the same layer object, just wrapped differently.
- **`_visual(...)`** (lines 716-726): wraps `_panel` for the "picture-the-number" layers, and — this
  is the one place a host scene gets more than static posing — calls `point_at()` so Paige's hand
  points, then opens to "present", once per part of the visual as it lands (lines 334-341).
- **`_times(...)`** / **`_item_times(...)`** / **`_quote_times(...)`** (lines 586-647, 709-714): the
  machinery that aligns a panel's internal reveal timing to the actual spoken words from Whisper,
  so a number or list item visually lands on the word that names it.
- **`host_keys(n, dur, state, extra)`** (lines 343-348): **this is the single piece of code that
  decides how much a host scene moves.** It picks a pose pair from a fixed rotation (`POSES` /
  `SERIOUS`, lines 84-87) and returns at most two `Key`s: one at `0.3s` and — only if the scene is
  longer than 3.2s — one more partway through. That's it; a typical 4–8s host shot gets exactly one
  pose-to-pose ease, nothing else, unless `point_at` or the director's reaction logic (§5) adds more.
- **`bg(state, f, blur, dim)`** (lines 350-369): picks the blurred background image behind a host/
  stage scene, and actively avoids repeating the previous shot's background (checker rule B01).
- **`whole(f, box, at)`** (lines 203-206): wraps an image in a Ken Burns `move` (push in / pull back,
  alternating via `self._moves`), the mechanism behind almost all "B-roll motion" in this engine —
  it is camera motion on a still photo, not animation of the photo's content.

### 3.4 A worked example — `projects/obama_bailout/plan_outline.py`

This project does **not** use `scenekit.Video.plan()` directly — it's an older/parallel authoring
style that writes a markdown plan (`plan.md`) from a `ROWS` triple-quoted string with short kind
codes, which a human reviews before a separate `plan_scenes.py` turns it into `scenes.json` via
`scenekit`. The `ROWS` format (`projects/obama_bailout/plan_outline.py:18-23,36-336`):

```python
KINDS = {
    'K': 'kinetic / kinetic-hook', 'CH': 'full / full-chapter-card', 'B': 'full / full-broll-image',
    'D': 'full / full-document', 'G': 'full / full-globe-map', 'H': 'host / host-painting',
    'HC': 'host / host-close-talk', 'ST': 'host / host-stats-row', 'MC': 'host / host-money-counter',
    'CL': 'host / host-checklist', 'TL': 'host / host-life-timeline', 'PP': 'stage / stage-paper-print',
    'S2': 'stage / stage-two-characters', 'CMP': 'stage / stage-compare',
}

ROWS = """
0 | HC | Host: November 10, 2016 -- Trump arrives at the West Wing for the transition meeting |
0@walked | B | Trump walks into the Oval Office | obama_trump_oval_office_nov2016
0@gold | ST | Host beside "ten minutes, scheduled" | obama_trump_oval_office_nov2016
0@wore | K | "Trump wore a dark suit. A red tie." |
1 | K | "The meeting was scheduled for ten minutes." |
...
33 | S2 | Hillary Clinton and John McCain both pounce on the "bitter" remark | hillary_clinton_2008_campaign, mccain_2008_campaign_trail
...
"""
```

Each line is `sentence[@word] | KIND | description | comma-separated picture request names`. The
script's `main()` (lines 352-474) parses this, resolves every anchor to a real timestamp via the
aligned Whisper words, validates it (unknown kind codes, out-of-order sentences, four same-kind
scenes in a row, missing picture requests), splits any scene that would run too long (>6.5s in the
first 90s, >12s after) into extra beats, and writes `plan.md` as a markdown table for the owner's
sign-off. The actual `scenes.json` for this project (305 scenes) is produced from this plan; reading
it confirms the kind codes map exactly to the `scenekit` methods above (e.g. every `ST` row became a
`host`/`host-stats-row` scene with a `stats` layer and a two-key `host.keys`).

This is the authoring pipeline a human (or Codex) actually touches day to day: write short rows next
to picture names → scenekit resolves timing and poses and writes the JSON the engine renders.

---

## 4. The animation/character system

### 4.1 `engine/src/rig/animate.ts` — `rigAt()`

`rigAt(c: CharacterInScene, t, ground, index, opts)` (`animate.ts:36-178`) is a **pure function**:
same inputs, same output, called once per character per frame. It:
1. Looks up the base pose (`poseOf(c.pose)`, from `library/poses.json`) as a set of ~10 named joint
   angles (`sF`/`eF`/`sB`/`eB` = front/back shoulder/elbow, `hF`/`kF`/`hB`/`kB` = hips/knees, `lean`,
   `head`).
2. Walks the sorted `keys[]` up to time `t`. For each key with a `pose`, eases every joint angle
   toward the target pose over `dur` (default 0.7s) with a cubic in-out curve (`smooth()`,
   lines 63-73) — "owner, 24 Oct: arms looked snappy and bouncy; poses now ease over 0.7s with no
   overshoot". A key with an `x` instead walks the character there (`WALK_SPEED` 320px/s, with a
   phased sine-wave leg cycle computed on the fly, lines 107-118).
3. Layers a `Gesture` on top if the latest key set one — each gesture is a small sine-wave offset on
   one or two joints, fading in/out over 0.2s (lines 120-134): `wave` swings the front elbow, `nod`/
   `shake`/`tilt` move the head, `beat` lifts the forearm, `bounce` bobs the whole body, `tremble`
   jitters sideways.
4. Computes mouth-open amount for talking from, in priority order: a real narration-loudness function
   (`opts.voice`), Whisper per-word timestamps (one "syllable" cycle per ~0.18s of the word), or a
   hashed pseudo-random syllable rhythm if neither is available (lines 136-156).
5. Adds idle life when not walking: slow sine-wave breathing/head-drift offsets, per-character phase-
   shifted so a crowd doesn't move in sync (lines 158-168), plus a blink every 2–5.5s (lines 171-175).
6. Returns a flat `RigState` (`animate.ts:4-17`): x, ground, scale, facing, the eased pose angles,
   lift (jump height), shiver (gesture jitter), mouth/eyes/brows, held props.

### 4.2 `engine/src/rig/draw.ts` — turning `RigState` into pixels

`skeleton(s: RigState)` (`draw.ts:13-44`) converts the pose angles into actual joint positions using
fixed bone lengths (`BONES`, line 9: thigh 72px, shin 68px, torso 105px, head 40px, etc. at scale 1,
~350px tall figure) via simple forward kinematics (`limb()`/`up()` trig helpers) — two-bone legs and
arms hung from a hip computed to keep the lowest foot on the ground line.

`drawStickman(ctx, look, s)` (`draw.ts:46-121`) then draws, in order: an optional cape/long-hair/
ponytail shape behind the body, back arm+leg lines, torso outline (coat/dress/robe silhouette from
`look.outfit`), a scarf, the head (rotated into its own local frame so head tilt looks right), the
front arm, then whatever prop is held in each hand (`drawProp`, `rig/props.ts`). `drawHead()`
(lines 123-293) draws hair style, eyes (dot/wide/closed, angry/sad slant), eyebrows (6 named shapes,
`faces.json`), mouth (closed shapes per `Mouth` enum, or an open ellipse sized by `mouthOpen` while
talking), optional face extras (mustache/monocle/glasses/blush), and a hat (8 named styles).

This is a **procedural 2D vector stick-figure renderer**, not a sprite sheet and not a 3D rig — every
line and circle is drawn fresh each frame from the current `RigState` with plain Canvas 2D calls
(`engine/src/paint/brush.ts`'s `line`/`shape`/`circle` helpers, 42 lines total).

### 4.3 `engine/src/paint/` — the rest of the drawing pipeline

- **`PaintCanvas.tsx`** (the actual `<canvas>` host component): after a scene's `draw(ctx)` callback
  runs, it optionally adds a "sticker edge" outline around everything drawn (`addOutline()`, a
  chamfer-distance pass over the alpha channel, deliberately done pixel-wise because a CSS filter
  equivalent was measured at ~360ms/frame vs ~30ms this way) and quantizes colours to the MS Paint
  palette (`quantize()`, `palette.ts`) to get the house look.
- **`camera.ts`**: `cameraAt()` interpolates a scripted sequence of zoom/focus/follow keyframes into a
  simple `{zoom, cx, cy}`, `parallax()` derives a background camera that moves less than the
  foreground, `applyCam()`/`camCss()` apply it either to canvas drawing or to a CSS transform on a
  background `<Img>`, snapped to whole MS-Paint pixel steps so edges don't flicker (`shift()`,
  lines 42-45).
- **`imagery.ts`**: `viewAt()` interpolates a background's `view.from`→`view.to` Ken Burns move,
  `softness()` resolves blur/dim defaults, `drawMarkers()` draws pins/arrows over a real image.
- **`objects.ts`** / **`scenery.ts`** / **`stamps.ts`**: drawing routines for `SceneObject`s (simple
  named props placed on a stage), the plain backdrop/paper-grain/text/caption/credit drawing shared by
  every layout, and the rubber-stamp/sign/tag/burst/speech-bubble/sticky-note overlay system.
- **`palette.ts`**: the named MS Paint colour constants (`PAINT.red`, `PAINT.gold`, …) and the colour
  quantizer.

### 4.4 `library/poses.json`, `gestures.json`, `looks.json`, `faces.json`

**`poses.json`** — 23 named poses, each `{angles: {...joint deltas from "stand"...}, face: {mouth,
eyes, brows}, emotion, use, avoid}`. Example (`poses.json:48-61`):

```json
"explain": {
  "angles": {"sF": 55, "eF": 45, "head": 3},
  "face": {"mouth": "line", "brows": "flat"},
  "emotion": "calm, teaching",
  "use": "The host's main talking pose: open hand out in front while explaining. Good for most narration in host scenes.",
  "avoid": "Big reveals (use present or pointUp) and emotional lines."
}
```
Full roster: `stand, happy, wave, explain, gesture, point, pointUp, count, shrug, cheer, hipsHands,
armsCrossed, handsBehind, think, shocked, nervous, sad, angry, fist, present, offer, facepalm, laugh,
lookUp, bow, sneaky, sit, kneel, open, weigh`.

**`gestures.json`** — 7 short layered movements, each with a `what`/`use`/`max` duration note:
`nod, shake, tilt, beat, wave, bounce, tremble`. Explicitly documented as "Keep them rare and short:
the owner wants calm, natural motion, not constant shaking" (`gestures.json:2`).

**`looks.json`** — 11 character archetypes (`paige, mascot, plain, banker, king, queen, peasant,
farmer, woman, merchant, soldier, modernSoldier, noble, president`), each `{look: {skin, line, hair,
hairColor, outfit, outfitColor, scarf, face[], hat, hatColor}, role, use, avoid}`. Example
(`looks.json:3-19`):
```json
"paige": {
  "look": {"skin": "skin", "line": "black", "hair": "ponytail", "hairColor": "#5c3317",
            "outfit": "coat", "outfitColor": "purple", "scarf": "gold", "face": ["glasses"]},
  "role": "The host of every Paige Studio video.",
  "use": "Every host scene, talking close-ups, and as the viewer's guide inside story scenes.",
  "avoid": "Playing a historical person. She is always herself."
}
```
Outfit vocabulary (drawn in `rig/draw.ts`): `coat | dress | robe | cape`; hair: `long | bun | wig |
ponytail`; hat: `tophat | crown | tricorn | straw | cap | helmet | turban | bonnet`; face extras:
`mustache | beard | monocle | glasses | blush`.

**`faces.json`** — the small enum vocab (`mouth`: line/smile/frown/o/grin/shout; `eyes`:
dot/wide/closed/angry/sad; `brows`: none/flat/raised/angry/sad/worried/skeptical), each with a
one-line meaning.

**`library/props.json`** (referenced, not fully read for this doc) and `rig/props.ts` supply held
props drawn at the hand (`moneybag, coin, banknote, goldBar, scroll, bond, ledger, key, quill, sword,
musket, cane, flag, torch`), each a few lines of `line`/`shape`/`circle` calls.

---

## 5. `agents/builder/director.py` — the automated editing pass

`director.direct(scenes, serious, kinetic_styles, kinetic_plain)` (`director.py:85-228`) is a second,
optional pass (`Video.write(direct=True)`) that is explicitly scoped to **only fill in what the hand-
written plan left unset** — "the same plan always gets the same edit" (module docstring, lines 1-15).
What it actually changes:

- Converts plain `Chapter N` cards into the animated `chapter` layer (brush stroke + stamped number +
  progress dots) (lines 94-102).
- If two consecutive `full-broll-image` scenes show literally the same picture, makes Paige pop into
  the second one pointing at it, so something changes (lines 104-111).
- Picks a kinetic-text `style` (never repeating the last one), and `emphasis` words (figures first,
  then names, then the longest word — `pick_emphasis()`, lines 47-57), for any kinetic scene that
  didn't specify one; every 4th eligible kinetic scene gets Paige popping up beside it
  (`PAIGE_EVERY`, line 34, 156-160).
- Marks dense host boards (`DENSE` set, line 26) `big: true` so their text is ~30% larger.
- Adds a very slow background `drift` (±0.03) behind a held host/kinetic board so it's never a frozen
  frame (lines 164-168).
- **The one place this pass adds character motion beyond what the plan wrote**: if a board layer has
  a `popAt`/`fallAt`/`changeAt`/`pullAt` (something visually bursts/falls/slams), it inserts a
  `shocked` pose key at that moment and an `explain` key 1.5s later so Paige reacts and settles
  (lines 170-177).
- Picks transitions from a fixed budget per kind so the same move never repeats back-to-back, with a
  hard minimum gap (`LOUD_GAP = 14` scenes) between "loud" transitions per the owner's "transitions
  only where required" rule (lines 178-226).

Everything else — poses, gesture choices, camera, character blocking — is whatever the hand-written
plan set via `host_keys()`/explicit `keys` in `scenekit.py`. The director never invents new poses or
gestures; it only re-sequences styles/transitions and reacts to board events.

---

## 6. `rules/check/check.ts` — the linter

`check.ts` (638 lines) runs over a finished `scenes.json` and reports `error`/`warn`/`note`
diagnostics tagged with a rule id. Grepping every rule id used in `add(...)` calls gives this full
list:

| id | what it checks |
|---|---|
| S01 | scenes.json is valid JSON / has at least one scene |
| S02 | every scene has a unique `id` |
| S03 | layout/layer enums are non-empty where required (characters, layers, bars/line chart data, counter `to`, stage scene not empty) |
| S04 | no unknown fields on a scene object |
| S05 | `template` is one of `library/templates`, or flags a brand-new scene kind for the owner to decide on |
| S06 | every scene has a `note` |
| S07 | `fps` is 24/25/30/60 |
| S08 | map/mark/focus box values are valid fractions (0–1), map view width is 2–400° |
| S09 | no leftover `{{TEMPLATE}}` placeholders |
| S10 | a map pin/route point actually falls inside the current map view |
| T01–T07 | timing: start<end; first scene starts at 0; scenes in order with no gap/overlap; a scene isn't under 1s; a layer's `at` is inside the scene; keys are in time order; the episode ends at (not before/far past) the narration's end |
| F01 | no literal `[VERIFY]` left on screen |
| F02 | a number shown on screen is actually said in the nearby narration |
| F03 | every chart has a `source` |
| F04 | a year shown goes backwards (flagged as a note, not an error — flashbacks are fine) |
| F05 | no placeholder words (lorem/todo/tbd/sample/demo) |
| F06 | typed kinetic text roughly matches what the voice says there |
| F07 | a map using modern borders for an old empire/kingdom should say so or use a period map |
| A01 | every asset file exists locally (no bare URLs) |
| A02 | every asset is logged in `assets/index.json` with a source |
| A03 | asset licence is on the allow-list; cc-by needs a credit line |
| A04 | an AI-illustration image can't be presented as a real photo, and a `document` layer must be a real scan |
| A05 | file extension matches the expected kind (image/doc/video), cutouts must be `.png` |
| A06 | logged assets that are unused, or logged assets whose file is missing |
| A07 | open "waiting on the owner" asset requests |
| L01–L03 | every enum value (layout/transition/pose/gesture/mouth/eyes/brows/look/prop/object/chart/mark/move/preset/kineticStyle/theme/background-preset) is a real one, with a "did you mean" suggestion |
| C01 | a character starts or walks off the 1920-wide frame |
| C03 | two characters "talk" at overlapping times (only one voice is heard) |
| C04 | a gesture with no/too-long a `dur` (gestures should be short) |
| C05 | `tremble`/`bounce` gesture used on the host (reserved for side characters) |
| C06 | a `shocked` reaction held too long (>~2s) |
| C07 | camera zoom <1 (would show the set's edge) or >3 (drawing gets thin); `follow` references a character that doesn't exist |
| C08 | `shrug`/`handsBehind`/`think` pose used on the host (swings her back arm behind her coat — owner rule) |
| X01 | caption/kinetic/free-text font size or caption word count too small/long to read on a phone |
| X02 | a chart has too many data points (>8) to read on a phone; a free text box likely runs off the frame edge |
| X03 | too many words typed on screen at once in a kinetic scene (>~15) |
| X04 | a board heading is too long to fit/read on a phone |
| X05 | a trend/line chart's explicit min/max cuts off its own data |
| P01 | four scenes of the same layout in a row (note, not an error) |
| P02 | host on-screen share too low (<10%) or too high (>70%) across the whole video |
| P03 | one layer/kinetic text held too long without anything changing |
| P04 | a scene in the first 90s runs too long without a cut |
| P05 | three number-boards in a row — suggests a "picture the number" visual instead |
| P06 | three plain typed kinetic scenes in a row with no style/emphasis |
| P07 | more than half the scenes use the default fade — suggests running the director or varying `tr=` |
| P08 | fewer than one "story panel" every 30–45s (the "editing style" pacing rule) |
| P09 | no sound effects placed anywhere in the video |
| B01 | the exact same background image used on consecutive host/stage shots, or reused within the last 40 shots |
| B02 | the exact same picture/document/clip shown as the *main* subject more than once anywhere in the whole video |
| J01 | a loud transition joins two scenes that "look alike" (same family) — should be a cut or dissolve instead |

This list is the concrete, checkable definition of "production quality" for this channel today —
notably, nothing in it currently measures or constrains *how much of the video is animated character
work vs. static B-roll/panels*; see File 2 (`06_current_animation_vs_broll.md`) for that baseline and
how it might be turned into a rule.
