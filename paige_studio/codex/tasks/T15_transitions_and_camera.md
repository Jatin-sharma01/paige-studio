# T15. Transitions, camera and shot rhythm

Read `paige_studio/codex/STANDARDS.md` first. Files: `Player.tsx`, `beats.ts`, `layout.ts`, bible sections 2 and 9. Owner rules: plain cuts by default; transitions only where required (7 Nov); no parallax; no shake.

## Build
1. **Transitions** (`"out"` on a shot): `cut` (default, 93 to 95%), `whip` (directional blur wipe, 6 to 8 frames, with the one whoosh sound already approved), `spotlight` (circle iris on an actor), `scroll` (chapter scroll), `fade_black` (chapter ends, max 3 per video), `match` (same prop/position carried across the cut), `dip_white` (flashback, rare), `pop_in` (new object enters the same frame, not a cut). Nothing else.
2. **Camera**: `push` (1 to 2.5%/s, total 4 to 14%), `pull` (rare, warn if over 2 per episode), `hold`; target region option `to`. Eased in/out. Never on studio unless exhibit-only.
3. **Checks in `npm run beats`**: transition share (warn outside 93 to 95% cuts), whips 15 to 30 per 40+ min video, push-ins 15 to 25% of shots over 2.5 s, no push-in under 2.5 s, no shot over 12 s without an inside change (count changes at 3 s max gap), shots over 12 s under 15, studio block lengths, scene block lengths (never over 60 s), the shot-mix table (K1 already warns on the mix; fold these into one report called `rhythm` at the end of the output with a table against the UK column).
4. **Auto rhythm hints**: `npm run beats -- <name> --rhythm` prints where gaps over 3 s occur and suggests one of: add stamp, add pill, add prop pop, split the shot. Suggestions only; never edits the sheet.

## Acceptance
- Strip of each transition (4 frames across the cut) for whip, spotlight, scroll, match, dip_white.
- Test file with planted rhythm failures (all warnings fire) and a clean case (none fire).
- Output of `npm run beats -- obama_bailout` shows the rhythm table; paste it in the report with the engine-side numbers vs UK column.
- No change to render output of old shots (props hash allowed to differ only where a rhythm field is newly printed; explain).
