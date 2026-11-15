# Decisions the owner has already made (don't re-litigate these)

These came out of a direct conversation with the owner. Codex should treat them as settled direction, not open questions — implement toward them, but it's fine to ask the owner before any individual irreversible/expensive sub-step (see the open questions listed under each item).

## 1. Adopt noesis_studio's satellite-tile map approach, going forward

**Decision: "let's use noesis map from now onwards."**

What this means concretely (full technical detail in `noesis_analysis/08_maps_and_globes_deep_dive.md`):
- `noesis_studio` does **not** have a better 3D globe — they actually deleted their globe entirely. What they improved is their **flat 2D map**: a NASA Blue Marble satellite-tile base (5-level JPEG tile pyramid, drawn via Canvas), state-level borders, and **id-based place/region references** instead of inline `[lon,lat]` polygon rings baked into every scene (this alone cut their main project's `scenes.json` from 950KB to 222KB).
- Our own 3D globe (`paige_studio/agents/globe/globe.py` — MapLibre GL, NASA GIBS imagery, terrain/hillshade, offline-rendered to cached MP4 clips) is already more advanced than anything noesis currently has. **Do not touch or "improve" the globe based on noesis** — there's nothing to port there; if anything it's an asset to be proud of and possibly reuse the same "render once to a cached clip" trick for other animated 3D content (see `06_current_animation_vs_broll.md`).
- The actual target for this port is our flat **`MapLayer`** (`paige_studio/engine/src/layers/` — check `04_engine_architecture.md` for the exact current file) and its `schema.ts` type, which today is architecturally the same as noesis's *old, now-deleted* flat map: flat color fill, no satellite texture, and it still carries the same inline-polygon-ring bloat noesis just removed.
- This is a **breaking schema change** (any `scenes.json`/`plan_outline.py` content using inline map regions needs a migration path) and needs a one-time NASA tile build (~400MB+ of tile data). The noesis analysis recommends keeping the old flat-vector mode available as a fallback rather than a full replacement, because the satellite imagery has a ~6° zoom floor before it goes soft, whereas the current vector map can zoom in much further.
- **Open question for the owner before starting:** is paige's current `library/maps/build_maps.py` already carrying state-level (admin-1) border data, or does that need building from scratch too? (Flagged as unverified in the noesis analysis.)

## 2. Add a real music feature

**Decision: "we need music also."**

Today, `paige_studio`'s scene schema has a single-string `music` field and essentially no review UI or server support for it. `noesis_studio` has a genuinely more developed model: per-scene `sfx` arrays close to what paige already has, plus dedicated `Audio.tsx` / `Music.tsx` / `Sounds.tsx` review panels and a cue-array model for music instead of one string per scene. Full detail in `noesis_analysis/07_ui_timeline_chapters_deep_dive.md`.

Recommended scope: build review-app support (a Music panel, a Sounds panel) backed by a richer schema for music cues, modeled on noesis's approach but implemented as paige's own code (not copy-pasted — paige's schema/conventions differ in places).

**Open question for the owner:** should `music` become a cue array (closer to noesis's model) — this is a schema decision that affects every existing project's `scenes.json`, so confirm before changing the schema.

## 3. Lean toward animation, away from B-roll/templates

**Decision, paraphrased from the owner:** "we need to improve our videos, instead of relying on images and templates heavily, we can have our own animation... we need to improve our animations, make 2D animations or 3D if needed, whichever is easy and has quality."

This is the single biggest and most open-ended item. `06_current_animation_vs_broll.md` gives the concrete current baseline (what fraction of a real video today is static B-roll vs. actually-animated drawn-character beats) and a set of honestly-assessed technical options. Read that file before proposing specific work here — don't guess at the current ratio, it's measured there.

Important constraint: the owner wants **our own** animation style and characters, not noesis's art or anyone else's — if borrowing a *mechanism* from noesis (e.g. their procedural crowd system, their painted "acts" like run/sit/fall/take/bow/recoil — see `noesis_analysis/02_paint_and_rig_character_system.md` and `noesis_analysis/06_feature_candidates_for_fable.md`), redo the actual art/character in paige's own existing look, don't reuse noesis's drawings.

## 4. Chapter/timeline navigation in the review app

Noesis has a real multi-track scrubbable timeline (`Timeline.tsx`) and a cheap, high-value chapter-tree sidebar (`ChapterTree.tsx`) that paige lacks. Full detail and a sequenced port plan (chapter tree first — cheap; full timeline scrubber last — big, has prerequisites) in `noesis_analysis/07_ui_timeline_chapters_deep_dive.md`.

## 5. Explicitly rejected / nothing to do here

These were investigated and found to be **already at parity or ahead** in paige_studio, or explicitly unwanted by the owner — don't spend effort on them:
- The drawn-character animation **rig mechanism itself** (`engine/src/rig/animate.ts` etc.) — byte-identical between both projects; paige's pose/gesture/look library is a superset of noesis's. Nothing to port.
- The **checker** (`rules/check/check.ts`) — paige's rule set is a strict superset of noesis's, plus paige-only rules grown from real production mistakes.
- An **"options" panel** — noesis has no such panel at all; paige's existing `Options.tsx`-equivalent (see `04_engine_architecture.md`/`noesis_analysis/07_...md` for the exact file) is already more advanced (picks persist across rebuilds). Don't touch it on noesis's account.
- Noesis's **cloud/collaboration features** (comments, chat, multi-person same-project editing — `Chat.tsx`, `panels/Comments.tsx`, `review/server/session.ts`, `door.ts`, `reviewers.ts`, `Share.tsx`) — the owner explicitly does not want these ported, full stop.
