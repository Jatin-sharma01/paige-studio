# Video 13: scenes remaining for Claude

Updated 13 Nov 2026. Project: `paige_studio/projects/obama_bailout/`.

**Update, 13 Nov 2026 (Claude):** shots 8, 9, 11, 15 and 38 are replaced with the new rally scenes and are in the project for the owner's review; shot 37 is still pending. Details: `paige_studio/ENGINE_BUILD_PLAN.md`, section 7.

## Owner decision and current state

The owner rejected the scene designs in shots 8, 9, 11 and 15 wherever reused, and the design/characters in shot 37. Use the Ziro history workflow only. If a suitable replacement does not exist, leave the current shot in place and record the missing scene for Claude to build later.

**Six shots remain pending: 8, 9, 11, 15, 37 and 38. None of these replacements is complete or approved.** Shot 38 is the only additional use of the exact `grant_park` set in the current 207-shot cut. Their current visuals remain visible in Paige Studio as temporary placeholders; nothing was silently substituted with an old-engine animation or a text-only card.

This pass changes this document only. No engine code, beat rows, sound, timing, photos, narration, signoffs or Studio settings were changed. It opens no browser preview and renders no video or stills.

## Engine verification

These shots already use the Ziro history engine. The issue is the existing artwork/staging, rather than an old-engine shot being loaded:

1. `scenes.json` declares `format: "history"` and `beatSheet: "beats.json"`.
2. `cli/project.ts` sends history projects to `cli/historyProject.ts`, which compiles the beat sheet into `props.history`.
3. `engine/src/Episode.tsx` selects `HistoryPlayer` when `props.history` exists; its separate legacy branch is not selected for these shots.
4. `engine/src/history/Player.tsx` renders `template: "scene"` through `./Scene`.
5. `engine/src/history/Scene.tsx` uses `./Sets`, `./Cast` and `./props`. The cast renderer is the history engine's `Person`, not the legacy rig.

The history engine already has generic crowds, stages, actors, poses and interior rooms. The missing deliverable is an owner-accepted replacement design for these particular shots; this is not a claim that the whole scene template is absent. No suitable approved replacement for the rejected designs is identified in this pass. Claude owns the new set/character/action design.

## Replacement queue

Shot numbers are one-based and stable. Time ranges come from the current compiled narration timings. Anchors are examples from the existing beat rows, not permission to invent wording.

| Shot | Current range | Narration starts | Needed scene | Status |
| --- | --- | --- | --- | --- |
| 8 | 00:38.88–00:46.10 | On that mild November | Night rally establishing view | Pending Claude design |
| 9 | 00:46.10–00:48.52 | People wept | Emotional crowd close-up | Pending Claude design |
| 11 | 00:51.24–00:58.14 | The young senator | Speaker at rally stage | Pending Claude design |
| 15 | 01:16.76–01:22.54 | How did a presidency | National-unity crowd view | Pending Claude design |
| 37 | 03:04.38–03:09.42 | That broke | Small-donor / big-donor visual metaphor | Pending Claude design |
| 38 | 03:09.42–03:15.29 | The crowds | Large stadium rally | Pending Claude design |

### Shot 8: Night rally establishing view

Replace the entire Grant Park skyline/lawn/stage composition with a distinct, detailed crowd-and-stage scene. Keep the existing Chicago locator in shot 7.

Current source: `beats.json`, row 8. Spoken anchors: `@Thousands`. Keep the existing narration and shot boundary unless the owner separately agrees to retiming.

### Shot 9: Emotional crowd close-up

Two or three readable individual reactions; the narrated action is weeping. Do not reuse the wide rally layout or replace it with a shrug.

Current source: `beats.json`, row 9. Spoken anchors: `@wept`. Keep the existing narration and shot boundary unless the owner separately agrees to retiming.

### Shot 11: Speaker at rally stage

A closer Obama-at-lectern view with a distinct audience angle and readable speech text. Use the named Ziro cast; no legacy rig.

Current source: `beats.json`, row 11. Spoken anchors: `@stepped; @Change`. Keep the existing narration and shot boundary unless the owner separately agrees to retiming.

### Shot 15: National-unity crowd view

A distinct composition for cheering and unity, rather than another copy of the opening wide rally.

Current source: `beats.json`, row 15. Spoken anchors: `@crowds cheering; @national unity`. Keep the existing narration and shot boundary unless the owner separately agrees to retiming.

### Shot 37: Small-donor / big-donor visual metaphor

Replace the two generic staffers in a window room and the floating banknote with a clear donor-influence metaphor. It is explanatory, not a claim about a real meeting. Do not invent donations, names or sums.

Current source: `beats.json`, row 37. Spoken anchors: `@broke; @big donors; @primary politics`. Keep the existing narration and shot boundary unless the owner separately agrees to retiming.

### Shot 38: Large stadium rally

A stadium-scale crowd and stage, distinguishable from the Grant Park park scene. The current reuse of Grant Park is also rejected.

Current source: `beats.json`, row 38. Spoken anchors: `@tens of thousands; @outdoor stadiums`. Keep the existing narration and shot boundary unless the owner separately agrees to retiming.

## Related generic-room repetitions to inspect

Shot 37 is not an exact reusable named set: it is an inline `interior` with `accent: "window"`, two staffers and money props. The following shots use that same general window-room family. They are **inspection candidates**, not automatically owner-rejected shots and not identical copies of shot 37. Do not blanket-replace them without checking the narration and intended scene.

| Shot | Narration starts |
| --- | --- |
| 34 | Money poured |
| 37 | That broke |
| 55 | Inside campaign headquarters |
| 59 | For four years |
| 70 | Then he did something |
| 75 | But then he turned |
| 77 | and their pensions vanish |
| 111 | but it proved |
| 113 | On June 3 |
| 120 | If you want more |
| 127 | But conservative activists |
| 130 | dragging down |
| 133 | They needed |
| 137 | Senior party leaders |
| 142 | Campaign lawyers |
| 144 | an outsider |
| 148 | The base caught |
| 151 | She talked about |
| 163 | At her events |
| 166 | She drew a sharp |
| 168 | Reporters traveling |
| 170 | Inside campaign headquarters |
| 172 | Television interviews |
| 179 | Palin bypassed |
| 181 | The performance |

## Instructions for the later Claude engine pass

- Start with the six pending shots above. Replace the Grant Park design everywhere it currently appears: shots 8, 9, 11, 15 and 38. Shot 38 needs an appropriate stadium, not a literal Grant Park backdrop.
- Work within `engine/src/history/` for new drawing capabilities. Do not import the old engine's scene layouts or character rigs as a fallback.
- Do not treat brighter colour, more identical crowd members, a generic room, or a reused photo as completion of the replacement request.
- Keep shot 9 readable at its current 2.42 seconds: a clear emotional action with minimal text.
- All text, years, numbers and quotes must come from `script.final.md`; keep timed reveals on spoken `@words`. Do not invent a real donor meeting to explain shot 37.
- Show the owner stills of the replacement designs before marking them accepted. Once accepted, update `beats.json` and the main Video 13 project, retaining stable shot numbers.
- Compile, rebuild effects and mix if the visuals/cues change, then run the checks below. Review in the main Paige Studio project, not a separate custom browser viewer. No final video render until the owner authorizes it.

```powershell
npm run beats -- obama_bailout
python agents/sound/history_sfx.py obama_bailout
python agents/sound/history_mix.py obama_bailout
npm run beats -- obama_bailout
npm run check -- obama_bailout
npm run syncaudit -- obama_bailout
```

## Work performed in this pass

- Read the production rules, handoff rules/report format, history style bible, current beat rows, voiced script and history shot types.
- Traced the main Studio renderer to establish the actual engine used.
- Searched all 207 beat rows for the rejected Grant Park set and recorded all five occurrences.
- Recorded shot 37 separately and inventoried 25 window-room scenes for later inspection.
- Created this single handoff/work-log file at `paige_studio/projects/obama_bailout/SCENES_REMAINING.md`.
- Left the six rejected visuals pending, as permitted by the owner's instruction. No new scene artwork was designed.

## Verification and limits

The queue was checked against the current `beats.json` and compiled `out/obama_bailout/history_props.json`: 207 rows; exact Grant Park occurrences `[8, 9, 11, 15, 38]`; all six pending rows exist and use `template: "scene"`. No rebuild is required for this documentation-only pass. The existing engine/integration edits from the prior review remain separate uncommitted work and are not included in this pass's commit.

The earlier timing, colour, sound and main-Studio changes are not acceptance of these six designs. Earlier chapter logs remain `T1_CHAPTER1_WORK_LOG.md` and `T1_CHAPTER2_WORK_LOG.md`. This document is the current scene-design handoff.
