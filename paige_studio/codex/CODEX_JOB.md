# Codex job 2: checks, tooling and proofs (no drawing)

Owner decision, 14 Nov 2026: **Claude draws, Codex builds the parts nobody sees.** Job 1 (T01 to T08) is closed. Its drawings were reviewed and redrawn by Claude on 14 Nov; see `review/reports/claude_review_2026-11-14.md` for what exists now.

Read first, in this order: `../../CLAUDE.md`, `STANDARDS.md` (sections 1, 3, 4 and 5 still apply), `review/reports/claude_review_2026-11-14.md`, then this file.

## Hard rules for this job

1. **Do not change how anything looks.** These files are Claude's and are read-only for you: `engine/src/history/Wardrobe.tsx`, `Cast.tsx` (drawing code), `RoomArt.tsx`, `Castle.tsx`, `Palaces.tsx`, `ExteriorKit.tsx`, `ExteriorScenes.tsx`, `ExteriorCountry.tsx`, `ExteriorSky.tsx`, `ExteriorHeroes.tsx`, `props.tsx`, `flags.tsx`, `Paige.tsx`, `theme.ts` palettes. If a check fails because of a drawing, write it in the report under ENGINE REQUESTS. Do not fix it.
2. Never judge a picture as good or approved. You report what a still contains and what a check measured. Claude and the owner judge looks.
3. Stills only, never an MP4. No push. One local commit per step on `paige`, message `J2-<step>: <what>`.
4. Old beat sheets keep working. `npm run beats -- obama_bailout` must give the same props SHA-256 before and after every step unless the step says otherwise. Do not edit any file under `projects/`.
5. No new dependencies without naming them in the report.
6. One step per chat. Stop after each step and write its report.

## Steps, in order

### J2-0 Housekeeping and proof sheets (do this first)

The art changed on 14 Nov but the proofs and manifests are from before. Bring them up to date without touching the art.

1. `npm run menu` and commit the regenerated `ENGINE_MENU.md`.
2. Record the `obama_bailout` props SHA-256 as the new baseline in the report.
3. Regenerate full contact sheets into `out/history_format/proofs_2026-11/`, tiles 320 px wide, labelled with the key:
   - every cast-pack role (base, female, alternate) and the stand-ins;
   - all 28 interiors in day, evening and night, plus the door, papers, banner and lights-off states;
   - all 31 exteriors in day, and a weather and time matrix: each exterior in `night`, `dusk`, `snow`, `rain`, `fog` (155 stills, one sheet per condition).
4. Update `engine/previews/history_exteriors.golden.json` for the preview variants added on 14 Nov (castle night and snow, suburb snow, main street rain at night, farm dusk, desert dawn).
5. For each interior and exterior, count the things that move between `t = 1` and `t = 3` (render both frames, diff the pixels by region) and list any set with fewer than 2 moving regions.
6. `exteriorRecipes.ts` still carries `silhouette` and `detail` strings that are no longer drawn for 28 of the 31 keys. List which keys still use them. Do not delete them.
7. List every actor mark in every set whose feet land on a pixel that is water, a wall or a piece of furniture (sample the still under the mark). This is a list for Claude, not a fix.

Report: `review/reports/J2-0_report.md`.

### J2-1 = T18 schema and validator
Spec: `tasks/T18_authoring_schema_and_validator.md`. Add to it: the validator must know the new set keys and states exactly as `ROOMS` and `EXTERIORS` export them, and must warn when a beat sheet uses a `mark:` that step J2-0.7 listed as bad.

### J2-2 = T21 golden stills
Spec: `tasks/T21_golden_stills.md`. Build it straight after the validator so later steps are protected. The golden set must include every garment, every interior and every exterior as they are now. A changed golden is reported, never auto-accepted.

### J2-3 = T20 quality gates
Spec: `tasks/T20_quality_gates.md`.

### J2-4 = T19 beat-sheet scaffolder
Spec: `tasks/T19_beat_sheet_scaffolder.md`. It may only choose from names the menu lists. It never invents facts, dates, names or sign text.

### J2-5 = T22 render speed
Spec: `tasks/T22_render_speed.md`. Measure before and after on stills and on the existing preview compositions. Do not render a video to measure.

### J2-6 = T16 sound system (plumbing only)
Spec: `tasks/T16_sound_system.md`. Build the cue schema, mixing, ducking and the checks. Do not choose which sounds are used: the owner judges sound by ear and has removed sounds before (no thud or stamp, no game blips, no sound on slam text). Ship with every cue silent by default and a list of slots for the owner to fill.

## Report format

Use the format in `STANDARDS.md` section 4.6, with `TASK: J2-<step>`. Add one section at the end:

```
DRAWING PROBLEMS SEEN (not fixed): <set or character, what a check measured, the still that shows it>
```

Tick "built" for the step in `review/QUEUE.md`.

## Not in this job

T09 to T15, T17, T23 and T24 are drawing or staging tasks and belong to Claude sessions. See `tasks/ORDER.md`.
