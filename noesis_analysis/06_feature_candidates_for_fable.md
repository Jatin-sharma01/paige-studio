# Feature candidates for paige_studio — honest, re-scoped priority list

**Read this first**: this analysis started from the owner's framing — "a timeline feature, a sidebar with
chapters, a better options feature (ours is weak), and noesis's custom animated-character system." Having read
both codebases closely, that framing does not hold up for three of the four items:

- The **animated-character system** is not noesis's to lend — `paige_studio/engine/src/rig/animate.ts` is
  byte-identical to noesis's, `draw.ts`/`props.ts` and the `library/poses.json`/`looks.json`/`gestures.json` files
  share the exact same shape, and a name-by-name diff shows **paige's pose/look roster is already a superset** of
  noesis's (`04_library_templates_and_looks.md`). There is no mechanism to port.
- **"A better options feature, ours is weak"** — noesis has no Options/settings panel of any kind in its review
  app. Paige_studio's own `review/app/panels/Options.tsx` (shot-alternatives picker, added 6 Nov 2026) has no
  noesis counterpart to learn from.
- The **checker** (not explicitly asked for, but relevant context) is likewise already a superset in paige
  (`05_cli_and_checker.md`).

What's actually real and worth doing is narrower: a genuine **scene-card timeline strip** pattern (noesis has one,
cheaply built, worth comparing against whatever paige's review app currently does for scrubbing/scene-jumping), and
a genuine gap — **neither project has a chapter-jump sidebar inside one video** (noesis's "chapters" are just a
scene template, `full-chapter-card`; that's not a navigational UI). Below is every concrete, buildable item found,
ranked, each tagged **[UI pattern]** (worth examining/porting the pattern) or **[new build]** (nothing to copy,
just a feature worth building because the gap is real).

## 1. [new build] Chapter-jump sidebar — the one real, unambiguous gap found

**What**: a sidebar (or a toggle view of the scene strip) listing "Chapter 1 — <title> · 0:00", "Chapter 2 — ..."
etc., clickable to seek straight there, grouping the flat scene list by chapter the way YouTube's own chapter list
works.
**Why useful**: it's genuinely missing from both projects' review UIs today, and would materially speed up
reviewing a 40–60 minute video with 150+ scenes — right now the only navigation is linear scrubbing or clicking
individual scene cards one at a time.
**What would change in paige_studio**: no engine/schema change needed — paige's `EpisodeProps.chapterTag?: boolean`
and `ChapterLayer` (`layer: 'chapter'; n: number; title: string; total?: number`, `engine/src/schema.ts`) already
mark chapter-opener scenes. The only work is in `review/app/`: detect scenes whose `template` is paige's chapter-
card template (or whose first `layer`/screen entry is `{layer: 'chapter'}`), build a derived `{n, title, sceneId,
time}[]` list from `props.scenes`, and render it as a new sidebar/section (reusing `SceneStrip`'s `onPick`-style
seek callback). Likely touches `review/app/App.tsx` (new panel/section) and maybe a new small component modeled on
noesis's `SceneStrip.tsx` structure (plain `.map()` over detected chapter scenes, no new state management needed).
**Difficulty**: small. Pure review-app UI work; no engine change, no new data in `scenes.json`, since the chapter
marker already exists.

## 2. [UI pattern] SceneStrip's lazy-thumbnail scene-card strip — confirm paige's own timeline does this already, adopt what's missing

**What**: noesis's `SceneStrip.tsx` renders a real Remotion `<Thumbnail>` per scene card (not a pre-baked image),
only once scrolled near-viewport via `IntersectionObserver` (`rootMargin: '200px'`), frozen at 60% through the
scene's duration, and auto-scrolls the active card into view as the video plays. Cards are badge-annotated with
live error/warning/open-comment counts computed once via `useMemo` by bucketing `state.issues`/`state.comments` by
scene id (`01_review_ui_timeline_sidebar_options.md`, section 2).
**Why useful**: this is how a 150-scene video stays reviewable without choking the browser — nothing renders until
it's about to be seen. If paige's own `review/app/SceneStrip.tsx` (it exists under the same filename — check
whether it already does the IntersectionObserver-lazy-Thumbnail trick) doesn't lazily mount thumbnails, large
projects could be noticeably slower to scroll through than they need to be.
**What would change in paige_studio**: likely nothing — `paige_studio/review/app/SceneStrip.tsx` exists and almost
certainly inherited the same lazy-thumbnail mechanism from the shared ancestor (consistent with every other file
in this lineage being identical-or-superset). **Action item, not a build item**: open
`paige_studio/review/app/SceneStrip.tsx` and confirm; if it's missing the `IntersectionObserver` gate or the
60%-through-duration freeze-frame convention, add it — it's a self-contained, ~15-line change.
**Difficulty**: small (likely zero — a confirmation check, not new work).
**Caveat on "timeline"**: if what the owner actually wants is a true scrubbable/zoomable waveform timeline (like a
video editor's timeline, not a horizontal row of scene cards), **neither project has that** — this would be a
genuinely new build (a zoomable ruler + draggable playhead + waveform rendering from the narration audio), much
larger than anything found in noesis. Worth clarifying before committing to either interpretation.

## 3. [UI pattern] Sign-off staleness check (`scenesHash`) — small, concrete, worth confirming paige has it

**What**: noesis's preview approval records the hash of `scenes.json` at approval time; the Sign-off panel compares
it live and shows "scenes.json changed after this approval. Look again and re-approve." if it no longer matches
(`01_review_ui_timeline_sidebar_options.md`, section 4), and the render button itself is gated on
`previewOk = approved && hash still matches`.
**Why useful**: prevents silently exporting a final MP4 against a preview the owner approved before the last edit.
**What would change in paige_studio**: check `paige_studio/review/app/panels/SignOff.tsx` and
`paige_studio/review/server/` for an equivalent hash-staleness gate; if missing, add a `scenesHash` field to the
stage-approval record and compare it the same way noesis does. Entirely self-contained to the review server/app
layer, no engine change.
**Difficulty**: small.

## 4. [UI pattern] `cli/sheet.ts`-style single-page "every scene as a still" artifact for agents without browser access

**What**: `npm run sheet <name>` renders one still per scene (60% through) onto both a single HTML page and
individual JPGs, explicitly "for an agent without the review page to look at its work" (`05_cli_and_checker.md`).
**Why useful**: lets a non-interactive agent (or a human skimming a terminal/file browser) sanity-check an entire
video's visual plan without opening the review server or scrubbing a long render.
**What would change in paige_studio**: check whether `paige_studio/cli/` already has an equivalent; `npm run
thumbs <name>` exists per CLAUDE.md but that's for YouTube thumbnail sets, not a per-scene sheet. If there's no
"every scene as a still, on one page" command, this is a small, self-contained CLI script (mirrors
`cli/stills.ts`'s single-still rendering, looped over all scenes) worth adding.
**Difficulty**: small.

## 5. [UI pattern] `cli/format.ts`'s custom JSON pretty-printer

**What**: flattens short values onto one line, wraps long ones — keeps `scenes.json` diffable and not one-key-per-
line (`05_cli_and_checker.md`).
**Why useful**: easier code review of scene-plan diffs, smaller diffs when only one field changes.
**What would change in paige_studio**: check if `paige_studio/cli/format.ts` exists (likely, given the shared
lineage) and already does this; if some tool (e.g. `plan_scenes.py`'s JSON writer) isn't using it, wire it in.
**Difficulty**: trivial — likely already done.

## 6. [consider, not recommended] `cli/shots.ts`'s per-scene MP4 + EDL export for manual NLE editing

**What**: renders every scene as its own silent MP4 plus an `.edl` laying them on a timeline at exact frame
positions, for finishing transitions by hand in DaVinci Resolve.
**Why it's listed but not recommended**: this reflects a workflow choice (noesis's owner finishes transitions in
an NLE) that is the opposite of paige_studio's current approach (Remotion/ffmpeg does the whole assembly,
including the 16 transition types in `schema.ts`). Porting it would be building infrastructure for a workflow
paige's owner hasn't asked for and that competes with the existing transition system, not complements it.
**Action**: don't build this unless the owner explicitly says they want an NLE-based finishing step — flag as a
clarifying question instead (see final report).

## 7. [consider] `MapLayer.regions` — historical period-boundary overlays, separate from modern country highlight

**What**: noesis's `MapLayer.regions: MapRegion[]` draws historical-period shapes (`rings: [lon,lat][][]`) over the
modern base map, independent of `highlight` (which fills in *modern* countries by name) — explicitly meant for
"the states in 1790" or an old empire's actual borders, addressing the F07 checker warning about using modern
borders for historical stories (`03_engine_layouts_and_schema.md`, `05_cli_and_checker.md`).
**Why useful**: paige's memory log explicitly flags this as a live concern ("Use maps and globes more... place-
based stories: map or globe beat... 6 Nov 2026" and the general emphasis on historical accuracy in CLAUDE.md's
anti-hallucination rules) — showing a kingdom's *actual* period borders rather than today's country outlines is
directly on-brand.
**What would change in paige_studio**: check whether `paige_studio/engine/src/schema.ts`'s `MapLayer` (it exists,
same base shape as noesis's) already has a `regions`-equivalent field; if not, add
`regions?: MapRegion[]` to `MapLayer`, a renderer in `engine/src/layers/map.ts` to draw+fill period shapes (base
`noesis`'s `paintMap`/`engine/src/layers/map.ts` logic — not deep-dived in this analysis, would need a short follow-
up read), and a corresponding checker rule nudging toward it when a historical empire's map scene uses modern
`highlight`/`labels` instead (mirroring noesis's F07).
**Difficulty**: medium — new schema field, a non-trivial map-drawing addition (filling an arbitrary lon/lat
polygon path, not just a flat-fill of named countries), and sourcing the actual historical boundary data (same
category of work as `library/maps/build_maps.py`/`places.json`, which both projects already have for modern
borders — historical ones would need their own equivalent dataset, itself a real research/sourcing task, not just
code).

## 8. [not recommended] Anything from `review/app/Chat.tsx`, `panels/Comments.tsx`, `review/server/session.ts`

Out of scope per the owner's explicit instruction — these are noesis's cloud/collaboration layer (chat-with-Claude
tied to a frame selection, threaded comments, multi-user session state). Not analyzed beyond confirming they exist
and do roughly what their names suggest; paige_studio has its own Comments panel and session/server code already
serving the single-owner review workflow it actually needs.

## Summary table

| # | Item | Type | Difficulty | Real gap? |
|---|---|---|---|---|
| 1 | Chapter-jump sidebar | new build | small | Yes — genuinely missing from both |
| 2 | Lazy-thumbnail scene strip | confirm/port pattern | small (maybe zero) | Only if paige's SceneStrip lacks the lazy-mount trick |
| 3 | Sign-off `scenesHash` staleness check | confirm/port pattern | small | Only if paige's SignOff lacks it |
| 4 | Per-scene still sheet for agents | port pattern | small | Only if paige has no CLI equivalent |
| 5 | JSON pretty-printer for scenes.json | port pattern | trivial | Likely already shared |
| 6 | NLE-based shot export (EDL) | new build | large | Workflow mismatch — needs owner buy-in first |
| 7 | Historical map-region overlays | new build (schema+data) | medium | Yes, on-brand, but needs a boundary-data source |
| 8 | Character/rig system, poses/looks, checker rules, Options panel | **nothing to port** | — | **No — paige is already equal or ahead** |
