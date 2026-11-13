TASK: T03 - partial follow-up, not ready for acceptance
COMMIT: this commit; resolve with git log -1 --format=%H -- paige_studio/codex/review/reports/T03_followup.md
FILES CHANGED:
- engine/src/history/standins.ts
- engine/previews/history_standins.test.ts
- engine/previews/history_standins.tsx
- engine/previews/history_standins_followup.golden.json
- codex/review/reports/T03_followup.md
- codex/review/QUEUE.md
WHAT NOW EXISTS:
- Authored recipe hats, beards, glasses, garments, accessories and colours survive resolution. Explicit shorthand overrides recipe fields; null glasses removes glasses.
- Explicit outfit swaps retain headwear and facial features while changing clothing and accessories.
- Non-finite likeness falls back to 0.4; invalid age does not apply age effects; invalid project-level outfits warn and retain safe clothing.
- Fictional six-person hearing staging with a table, microphones, papers and name tags; this grouping does not assert a historical event.
- Fictional recipe-control preview and two additional golden fixtures.
COMMANDS RUN:
- Local tsx --test engine/previews/history_standins.test.ts: PASS, including recipe precedence, outfit swap, invalid values and earliest tag occurrence.
- Local tsc --noEmit -p paige_studio: PASS after final source changes.
- npm run menu: PASS, 64 source types, 41 cast, 195 props, 358 fixtures, zero parse warnings. Generated working-tree changes were not staged because the live tree includes another engineer's work.
- Installed remotion still, StandinSeated and StandinRecipeProof: PASS. Sandbox Chromium startup failed first; approved local execution succeeded. No download or video render.
- Pillow assembly: two existing stills resized to 320 px each, saved as followup_sheet.jpg.
- Legacy episode rebuild/hash check was not repeated in this follow-up; prior T03 report records the earlier check. Changes are confined to stand-in resolution and preview fixtures.
STILLS:
- [Hearing](../../../out/history_format/t03/hearing_followup.png)
- [Recipe controls](../../../out/history_format/t03/recipe_followup.png)
- [320 px sheet](../../../out/history_format/t03/followup_sheet.jpg)
- Original 120-cell sheets and pair/outfit proofs remain listed in [T03_report.md](T03_report.md).
SELF-CHECK:
- 40 stand-ins at three sensible ages: PARTLY, original draft library remains unchanged and unverified. No claim that these are recognisable finished likenesses.
- Talking pair and six-person hearing: PARTLY. Earlier pair proof retained; hearing staging now has microphones/table/papers. Full-size inspection found no tag overlap or table/face collision. Appearance library still fails quality acceptance.
- Missing source, excessive likeness, unknown base warnings: PASS; regression tests rerun.
- State visual uncertainty plainly: PASS; every real-person draft remains [VERIFY].
SMALL-SIZE CHECK:
- Inspected both full-size stills and the combined 320 px sheet. Recipe garment, beard and glasses differences remain visible. Hearing names and paper details are too small at 320 px; faces are visible but too similar. The scarf affects the existing rig's headwear colour, visible between the custom and casual examples; this follow-up does not change the shared rig.
NOT DONE / UNSURE:
- Browser and node-repl portrait viewing both failed with "failed to write kernel assets: The system cannot find the path specified. (os error 3)". Search returns image URLs/text, not viewable image data. Local portraits index exists but the referenced images were not present in the file inventory. No downloaded portraits, no false visual-verification claims.
- Judges, central bankers and CEOs still missing from the example library; sourced signature details still missing. Age presets remain illustrative controls, not historical age claims.
- Other-template name tags, broader safe likeness controls and full-body age stoop remain incomplete. Shared Cast.tsx, Scene.tsx, Studio.tsx, Player.tsx and other engineer-owned files were left unchanged in this follow-up.
- T03 remains unchecked. Do not treat this patch as completion or visual approval; do not start the next task on that assumption.
ENGINE REQUESTS:
- Restore portrait viewing, then complete sourced individual recipes and review all 40.
- Integrate automatic tags across the remaining templates in a coordinated shared-engine change.
