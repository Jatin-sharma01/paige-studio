# Noesis review-app UI deep dive: Timeline, ChapterTree, and the new panels

Source read directly from the fast-forwarded extraction at:
`C:\Users\user\AppData\Local\Temp\claude\9324b8d24c27c1bd\80f208ae-0d5b-46e6-9e56-f8cc46ef8884\scratchpad\noesis_studio_v2\noesis_studio\`
(read-only, not a git checkout — treat every path below as relative to that root unless marked `paige_studio/...`).

Out of scope by the owner's instruction: `review/app/Chat.tsx`, `review/app/panels/Comments.tsx`, `review/server/session.ts`, `review/server/door.ts`, `review/server/reviewers.ts`, `review/app/Share.tsx` — these are the multi-reviewer/cloud-collaboration layer (reviewer links, door/session auth, Claude chat). They exist in noesis and are referenced from `App.tsx`, but are **not analyzed here and not recommended for porting**.

---

## 1. Executive summary

- **Timeline.tsx is a genuine Premiere/Resolve-style multi-track scrubber** — ruler, chapter track, scene-block track (with live thumbnails), a real narration-loudness waveform, a sound-effects track with drag-to-move cues, a music track, and a comment-pin track, all sharing one playhead and one pixels-per-second zoom. **Paige has nothing like this.** Paige's only "timeline" is the scene-card strip (`SceneStrip.tsx`), which has no ruler, no zoom, no waveform, and is not time-proportional (cards are equal-width, not duration-width).
- **ChapterTree.tsx is a new, genuinely useful piece**: a left-sidebar accordion of chapters → scenes, each scene tagged with a traffic-light dot (error/warn/comment/ok), auto-opening the chapter under the playhead. Paige has **no chapter concept in its UI at all** — not in code, not in the schema derivation. This is probably the single highest-value, lowest-risk port.
- **SceneStrip.tsx in noesis is the complement to Timeline, not a duplicate**: a horizontal filmstrip of per-scene cards, virtualized (only cards in view exist), with a hover tooltip carrying checker issues and notes. Paige's own `SceneStrip.tsx` is similar in spirit but renders each card as a **live Remotion `<Thumbnail>`** (real-time re-render per card) rather than a **server-cached JPEG** — a real architectural difference with render-cost implications at scale.
- **Three new audio-focused panels (Audio, Music, Sounds) are entirely new territory for Paige.** Paige's engine schema already carries per-scene `sfx` and a per-scene `music` string (`paige_studio/engine/src/schema.ts:17,58`), but there is **no UI anywhere in Paige** to listen to, flag, mute, swap, or set volume on any of it, and no `paragraphs.json` narration-flagging workflow exists. This is real, scoped, portable functionality — not cosmetic.
- **Shots.tsx (noesis) and Options.tsx (paige) are the same idea, independently built**, and Paige's version is arguably *more* developed (it persists picks across rebuilds via `choices.json`, has an explicit "Rebuild with my picks" button). This is **not a gap** — skip porting this one; if anything, compare approaches only if asked.
- Noesis's `Thumbs` class (`review/server/thumbs.ts`) and Paige's `Thumbs` class (`paige_studio/review/server/thumbs.ts`) are **false cognates** — same file name, completely different purpose. Noesis's draws per-scene filmstrip stills; Paige's is the YouTube-thumbnail-image generation/portrait/map system. Do not conflate them when implementing.

---

## 2. Timeline.tsx + playhead.ts — full mechanism

### 2.1 What it is

`review/app/Timeline.tsx` (295 lines) renders a full NLE-style timeline under the video preview, built from `props.scenes`, `chapters`, `comments`, and server-fetched sound/loudness data. It occupies the space the video preview and the scene strip leave (see `paige_studio` section 5 on panel sizing — noesis's version of this same height-trading mechanism is `layout.ts`/`layout.test.ts`, described in §2.5).

Tracks, top to bottom (`Timeline.tsx:206–291`):
1. **Ruler** — time labels at adaptive intervals.
2. **Chapters** (16px) — one button per chapter, labelled with its title, positioned at `c.start * z`.
3. **V1 Scenes** — one button per scene, width = `(s.end - s.start) * z`, with the scene's cached JPEG still as a CSS `backgroundImage`, and a `chapter` CSS class on scenes that are chapter-card scenes.
4. **A1 Voice** — an SVG waveform (see §2.3) rendered from the narration's loudness file.
5. **A2 Effects** — one small cut-mark per scene boundary, plus one draggable button per sound-effect cue.
6. **Music** (conditional, only if `props.music?.length`) — one block per music cue, tooltip shows mood/energy/bed/turn.
7. **Comments** — one pin per open comment, positioned by `(c.frame / fps) * z`.
8. A single `<Playhead>` absolutely positioned over everything via `left: x`.

### 2.2 Zoom, scroll, and the playhead

State: `pps` (pixels-per-second, persisted to `localStorage` under `noesis.tl.pps`), `fit` (computed so the whole video exactly fills the available width), and `z = clamp(pps ?? fit, fit, MAX_PPS)` where `MAX_PPS = 400`.

- **Ctrl/Cmd + wheel zooms around the mouse** (`Timeline.tsx:114–128`): `zoomTo(z * (deltaY<0 ? 1.25 : 0.8), clientX - rect.left)`. `zoomTo` (`:104–113`) recomputes `scrollLeft` so the point under the cursor stays under the cursor: `scrollLeft = ((scrollLeft + anchorX) / z) * next - anchorX`.
- **Plain wheel scrolls sideways** when `|deltaY| > |deltaX|`.
- **A zoom slider** (`<input type="range" min=0 max=100>`) maps linearly to a **logarithmic** zoom between `fit` and `MAX_PPS`: `fit * (MAX_PPS/fit) ** (value/100)` (`:196`), and the displayed `zoomBar` value is the inverse log (`:177`).
- **Scrubbing**: `scrub()` (`:136–146`) — pointerdown on the ruler or empty track area starts a `pointermove`/`pointerup` listener pair on `window` that calls `onSeek(frameAt(clientX))` on every move; `frameAt` (`:130–134`) converts a client X to a frame via `(x / z) * fps`, clamped to `[0, total-1]`.
- **The playhead itself** (`playhead.ts`, 28 lines) is a tiny external store **outside React state**, using `useSyncExternalStore`: a module-level `frame` variable and a `Set` of subscriber callbacks. `playhead.set(f)` only notifies if `f !== frame`. Two hooks: `useFrame()` (subscribes, redraws every frame — used only by the `<Playhead>` component and the top-bar "where" readout) and `usePlayhead(pick)` (subscribes but only re-renders when the *derived* value, e.g. active scene id, changes — used everywhere else, like `ChapterTree`'s active highlight). This is the key perf trick: **frame-rate updates don't cascade through the whole tree**, only the one `<div className="nle-head">` that needs to move every frame.
- `<Playhead>` auto-scrolls its container when it would go off-screen (`:47–50`): if `x < scrollLeft || x > scrollLeft + clientWidth - 24`, it recenters at roughly 1/3 from the left.

### 2.3 The waveform

`waveShape(levels: number[])` (`Timeline.tsx:56–64`) turns a raw loudness-level array (written by `agents/align/align.py`, read via `levelsFile(audio)` from `engine/src/timing`) into one closed SVG path:
- Downsamples to at most 3000 points by taking the **max of each bucket** (not average) — explicitly to avoid `Math.max(...hundreds_of_thousands)` blowing the call stack.
- Normalizes against the loudest point (`top`).
- Builds a path that goes up across the top (`50 - v*48`) then back across the bottom (`50 + v*48`), mirrored — a classic "closed waveform blob" shape, `viewBox="0 0 n 100"`, stretched to `seconds * pps` width via `preserveAspectRatio="none"`.

The `<Voice>` component (`:67–80`) fetches `/project/${levelsFile(audio)}` once per `audio` prop change, shows a muted placeholder with an exact CLI hint (`agents/align/align.py`) if the file is missing, and otherwise renders the SVG.

**Paige-relevant note**: Paige's `engine/src/timing` module — check whether this is the same file paige already has (`paige_studio/engine/src/timing.ts`) and whether `agents/align/align.py` already writes a loudness/levels file in Paige. If Paige's align step already produces this, the waveform port is mostly a UI-only job; if not, that's the real missing piece.

### 2.4 Sound-effect drag-to-move

`grab()` (`:148–169`) handles pointerdown on an effect chip: tracks `x0`, `at0` (the effect's current `at` offset within its scene), computes a `clamp(dx)` that keeps the effect inside `[0, scene.end - scene.start - 0.05]`. A move under 4px is treated as "not yet a drag" (so a click still works); once past 4px, `setDrag({scene, index, dx})` shows the chip sliding under the pointer via inline `left` offset. On pointerup: if it never moved, treat as a click → `onCue(scene.id, index)` (selects it, opens Sounds tab — see `App.tsx:426–431`); if it moved and the user is the owner, `POST /api/sound {scene, index, at}` persists the new offset (rounded to 3 decimals).

### 2.5 Layout plumbing (shared with the rest of the page)

`layout.ts` (12 lines) + `layout.test.ts` define a tiny pure-function system for the three height-draggable regions (video preview, timeline, scene strip):
- `Range = {min, max, start}`, two instances: `VIDEO = {120, 900, 360}`, `SHOTS = {64, 300, 110}`.
- `clamp(v, r, max=r.max)` and `drag(from, grow, slack, r)` — the core rule is: **the timeline has no size of its own**; it fills whatever the video and the shot-strip panels leave, so dragging the video-preview bar down or the shots-strip bar up "steals" room from the timeline, bounded by `slack` (how much the timeline currently has above its own CSS `min-height`). This is computed live in `App.tsx:234–239` (`slack()`) by reading the DOM (`.nle` element's `offsetHeight` minus its computed `min-height`).
- Six unit tests in `layout.test.ts` pin this behavior exactly (grow-until-slack-exhausted, shrink-to-minimum, never-exceed-maximum, already-squeezed-under-minimum).

This is a **generalizable pattern** independent of the timeline's own code — it's really "how three stacked panels share a fixed-height parent," and Paige would need an equivalent if it ever adds a timeline, since Paige's `SceneStrip` currently has its own, simpler, single-panel drag-resize (`paige_studio/review/app/SceneStrip.tsx:43–87`, a direct pointer-delta-to-height mapping with `localStorage` persistence) — there's no three-way slack negotiation because there's no third panel competing for space.

---

## 3. ChapterTree.tsx + chapters.ts — full mechanism

### 3.1 chapters.ts (22 lines) — deriving chapters

```ts
export type Chapter = {title: string; start: number; scenes: Scene[]};

export const chapters = (p: EpisodeProps): Chapter[] => {
  const out: Chapter[] = [];
  for (const s of p.scenes) {
    if (s.template === 'full-chapter-card') out.push({title: cardText(s), start: s.start, scenes: []});
    else if (!out.length) out.push({title: 'Opening', start: s.start, scenes: []});
    out[out.length - 1].scenes.push(s);
  }
  return out;
};
```
`cardText(s)` (`:9–12`) reads the scene's `card` layer (`layers.find(l => l.layer === 'card')`) and joins its `text` and `sub` fields with `": "`, falling back to the scene id. So **a chapter is purely derived from scene data already in `scenes.json`** — no separate chapters file, no server endpoint, no extra state. Any scene whose `template === 'full-chapter-card'` starts a new chapter; everything before the first such scene becomes an "Opening" chapter.

**This directly matches Paige's existing convention**: Paige's `CLAUDE.md` says "the first card says Chapter 1" and Paige has a `library/templates/full-chapter-card/template.json` concept too (the comment in noesis's `chapters.ts:1–3` literally names that same path pattern). **This means Paige's scene data almost certainly already satisfies the one precondition `chapters()` needs** — a `full-chapter-card` templated scene with `card.text`/`card.sub` layers — so this function should be portable close to verbatim.

### 3.2 ChapterTree.tsx (58 lines) — the sidebar

- Props: `chapters: Chapter[]; active?: string; counts: Counts; onPick: (s: Scene) => void`, where `Counts = Record<sceneId, {errors, warns, comments}>` (the exact same `counts` shape `App.tsx` already builds for `SceneStrip` in both noesis and Paige — see `App.tsx:275–285` in both files, byte-for-byte identical logic).
- `dot(c)` (`:11`) — a tiny pure function, exported for reuse by `SceneStrip.tsx` too: `errors ? 'error' : warns ? 'warn' : comments ? 'note' : 'ok'`.
- Each chapter is a collapsible `<button className="chapter-head">` with a caret (▾/▸), a "worst status" dot computed by sorting all its scenes' dots by a fixed severity order (`ORDER = ['error','warn','note','ok']`, `:59`) and taking the first, the chapter title, and a scene count.
- `open: Set<number>` tracks which chapters are expanded; **the chapter containing the active scene auto-opens** via a `useEffect` keyed on `at` (the index of the chapter containing `active`), but never auto-closes others — the owner's manual toggles are preserved (`:18–20`).
- A second `useEffect` scrolls the active scene row into view (`.tree .scene.active`, `scrollIntoView({block:'nearest'})`) whenever `active` changes (`:21–23`).
- Expanded chapters list their scenes as buttons showing the dot, scene id (bold), start time, and `template ?? layout`.

### 3.3 Where it plugs into App.tsx

`App.tsx:461–475` (noesis): a foldable `<nav className="left">` column, toggled by `usePanel('tree', true)` (persisted open/closed state in `localStorage`), rendered only when `props` is loaded. Folding it leaves a thin `»` unfold button. This nav column is a sibling of `<Resizer side="left">` which lets the owner **drag its width** between 160–520px (`WIDTH.left`, `App.tsx:51`), also persisted.

**Paige has none of this.** Paige's `App.tsx` has no left nav at all — it's `rail` (icon sidebar for views/panels/Claude toggle) + `work` (video + strip) + `side` (right panel) + optional `Chat`. There is no third, independent, resizable left column, and no concept of "chapter" surfaces anywhere in Paige's review UI.

---

## 4. Panel-by-panel

### 4.1 Shots.tsx (noesis) — *not a gap, Paige's Options.tsx is equivalent or better*

`review/app/panels/Shots.tsx` (74 lines): shows the scene under the playhead, its current shot, and alternate shot `options` (from `intents.json`, written by the planner) each with their own still (`thumbs[\`${scene.id}#${n}\`]`). Clicking an option calls `POST /api/shots {scene, option}` and the server swaps the content *in place* (the old shot becomes the new "option 0", so clicking it again swaps back) — no rebuild step, immediate.

Paige's equivalent, `paige_studio/review/app/panels/Options.tsx` (67 lines), is functionally the same idea but with one real difference: Paige's picks are **persisted to `review/choices.json` and survive a full rebuild** via an explicit "Rebuild with my picks" button (`Options.tsx:60–63`, `POST /api/rebuild`), whereas noesis swaps are immediate but (as far as this file shows) don't have an obvious "survive a rebuild" story — swaps live directly in `scenes.json`'s per-scene state, swapped live without a rebuild concept at all. Verdict: **do not port this one.** If anything is worth importing, it's small UX details (noesis shows a disabled state while "Claude is working" via a `busy` prop so a shot-swap can't race an in-flight AI edit — worth a look if Paige's Claude chat can similarly race a rebuild, but this is a one-line defensive check, not a feature).

### 4.2 Audio.tsx (noesis) — **new territory for Paige**

`review/app/panels/Audio.tsx` (149 lines): lists the narration **paragraph by paragraph**, from `/project/audio/paragraphs.json` (written by `agents/tts/voice.py` — noesis's voice tool, not Paige's `voice.py`/Voice Studio flow). Each paragraph row:
- A "▶ Play" button that plays just that paragraph's slice of the main narration file (`play(id, src, from, to)`, `:41–58` — creates a plain `<audio>` element, seeks to `from` on `loadedmetadata`, auto-stops at `to` via a `timeupdate` listener).
- A "Flag" toggle that opens an inline composer; saving calls `POST /api/comments` with a `paragraph` field set, making the flag a normal `Comment` record (reusing the whole comment/fix pipeline rather than inventing a new one).
- If the paragraph was re-voiced, **all its past takes are listed** (`p.versions`) and each is independently playable — `heard(p, v)` (`:75`) resolves the *latest* version to a time-slice of the main file, and older versions to standalone files under `audio/history/<id>.<v>.wav`.
- A "Show flagged only" filter toggle.

This is a complete, working narration-QA workflow with history/A-B listening built in. **Paige has no equivalent anywhere.** Porting would need: (1) Paige's voice step to write an equivalent `paragraphs.json` with `{id, text, start, end, versions}`, keeping old takes on re-voice instead of overwriting, and (2) this panel largely as-is (it already reuses the generic comment machinery Paige also has).

### 4.3 Music.tsx (noesis) — **new territory for Paige**

`review/app/panels/Music.tsx` (71 lines): lists every music cue (`props.music: Cue[]`), each a block with mood/energy/turn flag, a play button (plain `<audio>` on the cue's `file`), an on/off toggle, a bed-swap `<select>` (only shown when more than one bed of the same `mood` exists in the library, fetched from `GET /api/music`), and a volume slider (`range 0.02–1`). Every change is `POST /api/music {index, ...patch}`, applied immediately (no rebuild). Note it fetches the bed library only `if (owner)` — reviewers never see it.

Paige's schema already has a per-scene `music?: string` field (`engine/src/schema.ts:17`) but it's a **single bed reference per scene**, not an array of timed cues with mood/energy/volume/turn metadata, and there is **no UI or API surface for it at all**. Porting this panel means first deciding whether Paige's music model should become cue-based like noesis's (bigger schema change) or stay per-scene (smaller panel, less functionality).

### 4.4 Sounds.tsx (noesis) — **new territory for Paige**

`review/app/panels/Sounds.tsx` (96 lines): every sound-effect cue across every scene, flattened and time-sorted, each row: play button, scene id + tag (or "added by hand" if it has no `cue` source), on/off toggle, and (when more than one sound in the library "fits" that tag) a swap `<select>` + volume slider. Selecting a row (`onSelect`) is the same `CueRef {scene, index}` the Timeline's draggable chips use (`cueKey()` exported and shared, `App.tsx:218,429,531,621,629`) — **this panel and the Timeline's effects track are two views onto the same selection state**, which is a nice cross-component pattern worth imitating if Paige ports the Timeline too.

Paige's schema already has per-scene `sfx: {file, at?, volume?}[]` (`engine/src/schema.ts:58`) — closer to noesis's model than the music field is — but again, **no UI surface exists for it**. This is probably the easiest of the three audio panels to port since the schema shape is already close (missing: a `tag`/`cue`/`off` concept and a sound-effect library endpoint akin to `GET /api/sounds`).

### 4.5 SignOff.tsx — same as Paige's, trivial differences

Both noesis's and Paige's `SignOff.tsx` implement the same three-stage (`plan` → `preview` → `final`) approve/ask-for-changes flow with a staleness check (`scenesHash` mismatch after approval) and an inline MP4 render progress bar. Noesis's version is essentially identical in structure (`review/app/panels/SignOff.tsx` vs `paige_studio/review/app/panels/SignOff.tsx`) — **no gap, no port needed.**

### 4.6 Assets.tsx — same as Paige's

Noesis's `Assets.tsx` (146 lines) and Paige's (same filename, same shape: `AssetRequest[]`, `AssetFile[]`, drag-and-drop upload, per-request cutout checkbox + source field, file-license problem flags) are **near-identical**, down to shared types (`AssetFile`, `AssetRequest`) and the same `upload()` helper signature in `api.ts`. **No gap.**

### 4.7 Checks.tsx — same as Paige's

Both are a straightforward grouped-by-scene issue list with error/warn/note counts and click-to-jump. Noesis's version (34 lines) and Paige's version are structurally the same component. **No gap.**

### 4.8 General pattern across panels

Every data-mutating panel in noesis (`Shots`, `Audio`, `Music`, `Sounds`, `Assets`, `SignOff`) follows the same shape: **read-only props from the WebSocket-pushed `ReviewState`, one `call('POST'|'PATCH', ...)` per mutation, optimistic local UI state only for transient things (which row is "flagging", which is "saving"), and a `toast()` callback for errors** — i.e. there is no separate "settings" sub-pattern distinct from the rest of the app; it's the same comment-and-call convention Paige already uses throughout its own panels. This means porting any one of these panels doesn't require porting any new *architectural* pattern — only new state shapes, new server routes, and (for Audio/Music) new upstream data producers.

---

## 5. Side-by-side comparison table

| Noesis UI piece | What it does | Paige's current equivalent | Gap assessment |
|---|---|---|---|
| `Timeline.tsx` + `playhead.ts` | Zoomable/scrollable multi-track scrubber: ruler, chapters, scene blocks, voice waveform, SFX (draggable), music, comment pins; one shared playhead via `useSyncExternalStore` | None. Paige has no time-ruler, no waveform, no draggable SFX, no zoom. Only a frame counter in the toolbar (`paige_studio/review/app/App.tsx` "where" span) | **Large gap.** Highest ceiling, highest cost. |
| `ChapterTree.tsx` + `chapters.ts` | Left-sidebar accordion: chapter → scenes, status dots, auto-opens active chapter, scroll-into-view | None — no chapter concept anywhere in `paige_studio/review/` | **Medium gap, but cheap.** `chapters()` is 14 lines and needs no new data (reuses the existing `full-chapter-card` convention Paige already follows per `CLAUDE.md` §3). |
| `SceneStrip.tsx` (noesis) | Virtualized filmstrip, server-cached JPEG stills, hover tooltip with issues/notes | `paige_studio/review/app/SceneStrip.tsx` — similar UX, but renders each card as a **live Remotion `<Thumbnail>`** (`Thumb` component, lines 120–153), not a cached JPEG; uses `IntersectionObserver` instead of scroll-position math for virtualization | **Not a gap**, different valid architecture. Paige's is simpler to keep in sync (no cache invalidation) but costlier to render if a video has hundreds of scenes. Noesis's server-render approach (`review/server/thumbs.ts`) is the piece that *would* help Paige scale, decoupled from any Timeline port. |
| `Projects.tsx` | Project list/create page | `paige_studio/review/app/Projects.tsx` — essentially identical in structure and even in demo/video grouping | **No gap.** |
| `panels/Shots.tsx` | Swap in an alternate shot for the current scene, live, no rebuild | `paige_studio/review/app/panels/Options.tsx` — same idea, picks persist across rebuilds via `choices.json` | **No gap** — Paige's version is arguably ahead. |
| `panels/Audio.tsx` | Per-paragraph narration QA: play slice, flag as comment, A/B against past takes | None | **New functionality.** Needs a `paragraphs.json`-equivalent producer + the panel. |
| `panels/Music.tsx` | Per-cue music control: play/toggle/swap-bed/volume | None (schema has only a single `music?: string` per scene, no UI) | **New functionality** + schema decision (cue array vs. per-scene string). |
| `panels/Sounds.tsx` | Per-SFX-cue control: play/toggle/swap/volume, shared selection with Timeline | None (schema has `sfx: {file, at?, volume?}[]` per scene already, but no UI, no tag/library concept) | **New functionality**, schema already closest to ready of the three audio panels. |
| `panels/SignOff.tsx` | 3-stage approve/changes flow + render progress | `paige_studio/review/app/panels/SignOff.tsx` — same | **No gap.** |
| `panels/Assets.tsx` | Asset request/upload/license tracker | `paige_studio/review/app/panels/Assets.tsx` — same | **No gap.** |
| `panels/Checks.tsx` | Rule-checker issues grouped by scene | `paige_studio/review/app/panels/Checks.tsx` — same | **No gap.** |
| `layout.ts` (3-way panel slack negotiation) | Drag video/timeline/strip sizes, timeline absorbs the difference | `paige_studio/review/app/SceneStrip.tsx` has its own single-panel drag-resize, no 3-way negotiation (no third panel exists yet) | Only relevant **if** Timeline is ported — would need Paige's own `layout.ts`-equivalent. |
| `review/server/thumbs.ts` (noesis) | Server-side renderer draws and caches one JPEG per scene (and per shot-option) at `out/<name>/thumbs/<hash>.jpg`, hash covers scene+look+file dates, priority queue favors on-screen hashes | `paige_studio/review/server/thumbs.ts` — **different system entirely**: YouTube-thumbnail (marketing image) generation, portraits, maps, templates | **False cognate — not comparable.** If Paige ports the Timeline or wants cached stills instead of live Remotion renders, it needs a *new* file; it should **not** touch or extend Paige's existing `thumbs.ts`. |

---

## 6. Concrete port recommendations

Ordered roughly by value-for-effort, each self-contained enough to hand to an implementer with no other context.

### 6.1 ChapterTree (small, do first)

**Build:**
- New file `paige_studio/review/app/chapters.ts` — copy noesis's `chapters.ts` almost verbatim (14 lines of logic). Confirm Paige's chapter-card scenes use the same `layers.find(l => l.layer === 'card')` shape with `text`/`sub` fields by checking `paige_studio/library/templates/full-chapter-card/template.json` and a real `scenes.json` from a delivered project before assuming the field names match exactly.
- New file `paige_studio/review/app/ChapterTree.tsx` — copy noesis's component (58 lines). It needs a `Counts` type and `dot()` function; Paige's `App.tsx` already computes an identical `counts` object inline for its own `SceneStrip` (see `paige_studio/review/app/App.tsx` lines ~72–82) — extract that into the new `ChapterTree.tsx` (as noesis does) and import `dot`/`Counts` from there into `SceneStrip.tsx` too, to keep one source of truth, matching noesis's own pattern (`SceneStrip.tsx` imports `{dot, type Counts} from './ChapterTree'`).
- Edit `paige_studio/review/app/App.tsx`: add a new collapsible left `<nav>` column (Paige currently has no left column at all — its layout is `rail` + `work` + `side`). This is the biggest unknown: Paige's CSS grid (`paige_studio/review/app/style.css`) would need a new grid column, plus a resizer and open/close persistence (`usePref`, which Paige's `api.ts` already has — reuse it instead of noesis's bespoke `usePanel`).
- No server changes needed — chapters are fully client-derived from `props` already pushed over the WebSocket.

**Difficulty: small.** Mostly additive files plus one layout change in `App.tsx`/`style.css`.

### 6.2 Server-rendered, cached scene stills (medium, independent of Timeline)

**Build:**
- New file, e.g. `paige_studio/review/server/sceneStills.ts` (do **not** reuse or edit `paige_studio/review/server/thumbs.ts` — that name is taken by the unrelated YouTube-thumbnail system in Paige; pick a distinct name to avoid collision and confusion). Port the hashing/queueing logic from noesis's `review/server/thumbs.ts::stillsOf`/`Thumbs` class (lines 19–122), adapted to call whatever Paige's still-rendering primitive is (noesis uses `cli/stills.ts`'s `Stills.many()`; check whether Paige's `paige_studio/cli/` has an equivalent, or whether this needs building from Paige's Remotion renderer directly).
- Edit `paige_studio/review/app/SceneStrip.tsx` to use `<img src="/api/thumb/<hash>.jpg">` instead of the live `<Thumbnail>` component, falling back to "drawing…" while not ready (mirrors noesis's `Card` component, `SceneStrip.tsx:94–114` in noesis).
- This removes per-card Remotion render cost on every page load/resize, at the cost of a disk cache and a hash-invalidation story to get right (noesis explicitly notes engine/library code changes are *not* in the hash, so a redraw is needed by hand after an engine change — document this same caveat for Paige).

**Difficulty: medium.** Worth doing only if Paige's videos are growing past the scene counts where live-render-per-card becomes visibly slow; otherwise skip — Paige's current approach is simpler and correct.

### 6.3 Sounds panel + SFX track (medium-large)

**Build:**
- Confirm/extend Paige's `engine/src/schema.ts` `sfx` entries (currently `{file, at?, volume?}`) to add `tag`, `off`, `cue` fields matching noesis's model (`Timeline.tsx` line 262 and `Sounds.tsx` throughout reference `x.off`, `x.tag`, `x.cue`, `x.sound`).
- New server route(s) in `paige_studio/review/server/index.ts`, modeled on noesis's `index.ts` lines ~130–148: `GET /api/sounds` (library of available effects with `category`/`fits`/`seconds`/`file`), `POST /api/sound` (apply `{scene, index, off?, sound?, volume?, at?}` to a specific cue), plus an undo/redo history if desired (`GET /api/sound/history`, `POST /api/sound/undo|redo` — noesis's `App.tsx` lines 296–321 wire Ctrl+Z/Ctrl+Y to this; this piece is optional polish, skippable in a first pass).
- New file `paige_studio/review/app/panels/Sounds.tsx`, ported near-verbatim from noesis's (96 lines) once the schema/routes above exist.
- If the Timeline (6.4) is *not* also being built, this panel stands alone fine — just drop the `CueRef`/`cueKey` cross-linking to a Timeline track and keep selection local to the panel.

**Difficulty: medium**, mostly because of the schema/route work; the panel itself is small.

### 6.4 Full Timeline port (large)

Only attempt after 6.1–6.3 (or at least 6.3) are in place, since the Timeline's effects track depends on the richer `sfx` schema and the `/api/sound` route, and its voice track depends on a loudness-levels file existing.

**Build:**
- Confirm `agents/align/align.py` (Paige's) already writes a `levels.json`-equivalent next to the narration audio, matching the shape `{rate, levels: number[]}` that noesis's `levelsFile()` (from `engine/src/timing`) resolves to. If it doesn't, this is now an agent change, not just a UI change.
- New file `paige_studio/review/app/playhead.ts` — copy verbatim (28 lines, no Paige-specific logic at all).
- New file `paige_studio/review/app/Timeline.tsx` — port from noesis (295 lines), adjusting track list to match whichever of 6.1 (chapters)/6.3 (sfx) are available; if music cues aren't ported (6.5, below), drop the music track.
- New file `paige_studio/review/app/layout.ts` (+ test) — port verbatim; wire into `App.tsx`'s panel-sizing logic alongside Paige's existing `SceneStrip` resize handle, generalizing it to the three-way slack negotiation noesis uses.
- Edit `paige_studio/review/app/App.tsx` to mount `<Timeline>` between the preview and the strip, with its own fold/unfold button (`pane-fold` pattern in noesis) and keyboard shortcuts (noesis ties Ctrl+Z/Y to sound undo, optional).
- Significant CSS work in `style.css` for the `.nle` block (noesis's styling isn't included in this review — read `style.css`'s `.nle*` rules directly before implementing, they weren't excerpted above since the task scoped CSS to "skim").

**Difficulty: large.** This is the most valuable single feature but has three real dependencies (loudness file, richer sfx schema, a layout-slack system) that should be sequenced, not done as one PR.

### 6.5 Audio (narration QA) and Music panels (medium-large each, lower priority)

Flagged separately because unlike 6.3's `sfx` field, Paige's `music` field (`engine/src/schema.ts:17`) is a single string, not a cue array, and there's no `paragraphs.json`-equivalent for Audio. Both require upstream producer changes (Paige's voice step, Paige's sound/music step) before the panels have anything to read. Recommend treating these as follow-on work once the owner confirms the research-pasted-article workflow (per `CLAUDE.md` §5, "Research requests") isn't a higher current priority — these are UI/pipeline investments, not urgent fixes.

---

## 7. Open questions for the owner before implementation

1. **Does Paige's `agents/align/align.py` already write a per-word or per-frame loudness/levels file?** This gates whether 6.4's voice-waveform track is a UI-only job or needs a Python change too. Not verified in this pass — `paige_studio/agents/align/` was not read (out of scope: this was a review-app UI deep dive, not an agents audit).
2. **Is the live-Remotion-thumbnail approach in Paige's `SceneStrip.tsx` actually causing slowness on any current project**, or is 6.2 (server-cached stills) solving a problem that doesn't exist yet? Worth confirming against a real long video (e.g. Video 12, which per `MEMORY.md` has a known repeated-pictures issue — unrelated, but a good stress-test candidate) before spending the effort.
3. **Should Paige's `music` schema move from one bed per scene to a timed cue array** (matching noesis) to support the Music panel, or would the owner prefer a smaller "swap this scene's single bed" panel that doesn't require a schema migration? This changes the shape of 6.5 significantly.
4. Given `CLAUDE.md`'s "transitions only where required" and "no parallax" rules (7 Nov 2026) and the general "production speed matters as much as polish" principle, confirm whether the owner wants **any** of this before or after Video 12/13's immediate production issues are resolved — none of this UI work is blocking a video shipping.
