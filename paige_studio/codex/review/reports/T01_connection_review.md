# T01 character connection correction

Status: working-tree correction, awaiting owner visual approval. No next tasks started.

Inspected all 12 characters individually in the previous full-size group still and again in the corrected render.

| Character | Previous issue | Corrected still inspection |
|---|---|---|
| 1 Afro / gold shirt | Gap above legs | Connected |
| 2 Crown / robe | No visible connection defect | Connected |
| 3 Top hat / suit | No obvious gap | Connected |
| 4 Braids / red dress | No obvious gap | Connected |
| 5 Hard hat / overalls | Transparent chest, floating head, gap above legs | Undershirt, neck and connected legs |
| 6 Bun / hoodie | No obvious gap | Connected |
| 7 Hijab / long coat | No obvious gap | Connected |
| 8 Military cap / uniform | Floating head | Visible neck connects head and collar |
| 9 Grey hair / vest | Empty neckline and gap above legs | Undershirt and connected legs |
| 10 Long hair / apron | No obvious gap | Connected |
| 11 Headset / lab coat | No obvious gap | Connected |
| 12 Helmet / armour | Detached legs | Legs emerge from inside plate |

Changed only the recipe rig in engine/src/history/Cast.tsx for this correction. Added neck and undershirt layers; anchored legs within the garment, accounting for torso breathing, width and bow transform. Legacy rendering path untouched.

Validation: local tsc --noEmit -p . passed. Remotion still frame 136 rendered successfully after using a workspace temp directory and allowing Chromium outside the sandbox. Initial attempts failed due to an incorrect CLI path, the sandbox temp path containing an exclamation mark, and sandbox Chromium launch respectively. No downloads or videos.

Stills: out/history_format/t01_cute/group_fixed.png; fixed_01.png through fixed_12.png are inspection crops of that still. Previous inspect_01.png through inspect_12.png retain the defects for comparison.

Limits: inspected this group pose for each of the 12 characters; this does not certify all expressions, turnarounds, seated poses or animation frames. Overall aesthetic remains subject to owner approval. No new commit in this correction pass.
