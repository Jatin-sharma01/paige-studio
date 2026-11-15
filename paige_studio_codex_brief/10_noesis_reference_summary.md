# The noesis_studio reference material — how to use it

A separate folder, `noesis_analysis/` (sibling to this `paige_studio_codex_brief/` folder, at the repo root), contains an earlier, independent deep-dive comparing a collaborator's sibling project (`noesis_studio`, on git branch `main`) against `paige_studio`. It is **supporting reference**, not the primary brief — read this folder (`paige_studio_codex_brief/`) first and fully, and only pull in specific `noesis_analysis/` files when a task here points at one.

## What's in `noesis_analysis/` and when to read each file

- `00_overview.md` — structure comparison, high-level. **Note: this file and files 01-06 were written against an OLDER, stale checkout of noesis_studio** (local `main` was 125 commits behind at the time). They're still broadly correct about the character rig, checker, and "options panel" findings (those conclusions were re-confirmed), but treat anything about UI or maps in files 01-06 as superseded by files 07 and 08.
- `01_review_ui_timeline_sidebar_options.md` — superseded by `07_ui_timeline_chapters_deep_dive.md` for UI specifics; its conclusion that noesis has no real timeline turned out to be based on the stale checkout.
- `02_paint_and_rig_character_system.md` — **still current and important.** Confirms the drawn-character animation mechanism is byte-identical between the two projects; paige's pose/gesture/look library is a superset. Read this before touching `engine/src/rig/` or `engine/src/paint/` — there is nothing to port from noesis here, but it's the clearest existing writeup of how the mechanism itself works.
- `03_engine_layouts_and_schema.md` — background on noesis's old (now partly superseded) schema; useful for schema-design context, not a port target.
- `04_library_templates_and_looks.md` — survey of noesis's template/theme/pose vocabulary at the time. Useful for ideas, not a port target as-is.
- `05_cli_and_checker.md` — confirms paige's checker (`rules/check/check.ts`) is already a strict superset of noesis's. Nothing to port.
- `06_feature_candidates_for_fable.md` — an earlier prioritized port list, since **replaced** by the decisions in `07_decisions_already_made.md` in this folder. Don't follow its priorities over this folder's.
- `07_ui_timeline_chapters_deep_dive.md` — **current, re-done against the up-to-date noesis_studio.** The real source for the Timeline/ChapterTree/review-panel findings referenced in this brief's `07_decisions_already_made.md` item 4 and `02_repo_map.md`.
- `08_maps_and_globes_deep_dive.md` — **current, re-done against the up-to-date noesis_studio.** The real source for the map-system decision in `07_decisions_already_made.md` item 1.

## The short version, if you only read one paragraph

noesis_studio and paige_studio are two independent implementations of the same kind of pipeline, started by different people. On most axes (character animation, checker rules, settings/options UI) paige_studio is already equal or ahead — there was nothing to copy. The two genuine exceptions, approved by the owner, are: (1) noesis's newer flat-map satellite-tile system is better than paige's current flat map (not the 3D globe, which paige already wins on), and (2) noesis has UI (a multi-track timeline, a chapter-tree sidebar, music/audio/sfx review panels) that paige doesn't have at all. Everything else investigated — including noesis's cloud/collaboration features — was either already matched/exceeded by paige or explicitly rejected by the owner. See `07_decisions_already_made.md` for the authoritative, current list.
