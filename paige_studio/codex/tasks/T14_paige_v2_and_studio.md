# T14. Paige v2 and the studio shot

Read `paige_studio/codex/STANDARDS.md` first. Files: `Paige.tsx`, `Studio.tsx`, `voice.tsx`. Bible section 5.

## Goal
Paige fills the host slot better than the reference's stick figure: more acting, same place and scale (48% frame height, centred near 19% from left), readable at phone size.

## Build
1. **Poses (14)**: idle, point_right, point_up, present (both hands to exhibit), shrug, both_arms_up, hand_to_chin, hand_on_hip, arms_crossed, counting_fingers (1 to 5), facepalm, lean_in, step_back, wave. Pose swaps ease 4 to 6 frames. Idle breath and blink.
2. **Face**: 8 brow states (flat, up, worried, angry, sad, smug, surprised, soft), eyes can glance toward the exhibit, 12 mouth shapes (exists via letters, keep), cheek puff, laugh, sigh. Keep the approved Paige art and colours (`library/` or existing assets); only add parts. Show before/after side by side in the report.
3. **Outfits per series**: `default`, `suit_jacket`, `judge_robe`, `trench_coat`, `lab_coat`, `hard_hat`, `crown`, `winter_coat`, selectable in the beat sheet (`"outfit"`), reused across the episode.
4. **Head-and-shoulders crop** for maps (bottom-right, ~18% of frame width), with the same mouth shapes and 4 poses (nod, frown, point toward map, shrug).
5. **Prop in hand**: any T08 prop through `holds` from the studio too (clipboard, mic, gavel, magnifier, pointer stick).
6. **Studio composition**: grey `#c3c3c3`; subtle floor shadow; exhibit slot right; second exhibit slot small left-top optional; **cut-in guest character** slot (a cast figure beside Paige); transitions of exhibit (pop, slide, flip, swap) all word-anchored; studio ambient (soft light pulse, tiny dust specks) as D4 for studio.
7. **Studio set-dressing variants** (still grey, only small elements): `clean`, `desk` (desk + lamp), `board` (corkboard behind), `chalk` (blackboard), `screen` (a big wall screen). Default is `clean`; others only by beat sheet.

## Acceptance
- Pose/mouth/brow sheet, outfit sheet, head-crop sheet. 4 hero stills: Paige pointing at a chart, as judge with gavel, with a guest stand-in, head-crop on a world map.
- Paige's silhouette at 320 px stays recognisable in every outfit.
- Existing `poses`, `brows`, `talk` fields unchanged.
