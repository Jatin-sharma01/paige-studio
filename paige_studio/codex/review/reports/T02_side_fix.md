TASK: T02 owner visual correction
COMMIT: this commit (T02: fix turned character width, eyes and scarf layering)
FILES CHANGED: engine/src/history/Cast.tsx; engine/previews/history_cast_pack.tsx; this report.
WHAT NOW EXISTS:
- Removed translucent cheek contour beside the ear on recipe characters.
- Turned bodies retain88% width instead of64%; hand anchors use the identical new transform.
- Side requests use two-eye three-quarter artwork; no single-eye profile outline.
- Scarf suppresses underlying lapel/collar strokes to avoid crossing details.
- Pair proof spacing increased from250 to340 px after widening; this deliberately supersedes the old T02 proof-spacing requirement for this owner correction.
COMMANDS RUN: local tsc --noEmit -p paige_studio passed; history_cast_pack.test.ts passed; existing stills_props.mjs rendered12 pair frames; local remotion still rendered full-size judge/lawyer proof. Stills only.
STILLS: ../../../out/history_format/side_fix/judge_lawyer.png; ../../../out/history_format/side_fix/pairs.jpg (all12 pairings inspected).
SELF-CHECK: PASS removed cheek line; PASS two visible eyes; PASS wider turned body; PASS scarf/lapel overlap removed. Final pair sheet shows separated silhouettes and connected hands/legs.
SMALL-SIZE CHECK: small badges and paper details still need close placement. Side view is intentionally a mild three-quarter cheat rather than a literal profile.
NOT DONE / UNSURE: visual acceptance remains with owner. Previous t02 sheets are retained as earlier evidence, not current previews. Unrelated Claude changes remain unstaged.
ENGINE REQUESTS: none.
