TASK: T15 (built by Claude, 14 Nov 2026)
COMMIT: see git log, "T15: transitions and camera"
FILES CHANGED: new engine/src/history/transitions.ts, rhythm.ts; edited Player.tsx, types.ts, beats.ts (one warnings call), cli/historyBeats.ts, cli/historyGoldenManifest.ts, engine/schema/beatsheet.schema.json, ENGINE_MENU.md, ZIRO_STYLE_BIBLE.md (section 18), codex/review/QUEUE.md; new engine/previews/history_transitions.tsx, history_transitions_data.ts, history_transitions_render.ts, history_transitions_sheets.py, history_transitions.test.ts; 14 new golden PNGs and manifest. No dependency added.

WHAT NOW EXISTS:
- `out`: cut, whip, spotlight, scroll, fade_black, match, dip_white, pop_in (old sheets unchanged; cut and whip as before).
- Shot fields `outDir` (whip: left/right/up/down), `outPoint` [x,y] fractions, `outSize` (match radius px).
- `camera` {move: push|pull|hold, at, until, amount, to}: eased push/pull, `to` settles the region at the frame centre. Applies to the template and its tags/marks together.
- `transitionWarnings` (in npm run beats), `rhythmReport` (the Rhythm table and warnings) and `rhythmHints` (`npm run beats -- <name> --rhythm`).

COMMANDS RUN:
- npx tsc --noEmit -p .: clean.
- npx tsx --test engine/previews/*.test.ts: 60 tests pass (6 new).
- npm run golden:manifest, golden --init, golden: 1199 old passed unchanged, 14 new, 1213 total, 0 failed.
- npm run menu, npm run schema: regenerated.
- npm run beats -- obama_bailout --rhythm: props SHA-256 66915bf4...d41d282, unchanged (cues unchanged too; rhythm is printed only).
- npx tsx engine/previews/history_transitions_render.ts, python engine/previews/history_transitions_sheets.py: stills only.

RHYTHM TABLE (obama_bailout, from the real run):
Rhythm (against the UK column):
measure | this video | UK | target
shots per minute | 12.7 | 12.4 | 10 to 12
shot length, median (s) | 4.5 | 4.3 | 4.5 to 5.5
shots over 12 s | 0 | 12 | under 15
hard cuts, share of changes | 99.5% | 93% | 93 to 95%
whip transitions | 1 | 28 | 15 to 30
other transitions | 0 | n/a | rare
time on the grey studio | 41.5% | 30% | 30%
studio blocks: median (s) | 5.3 | 5.1 | 5 to 9
scene/map blocks: median, longest (s) | 6.7, 30.1 | 10, 27 | 10 to 20, never over 60
push-ins on shots over 2.5 s | 0% | 25% | 15 to 25%
seconds between visible changes | 1.9 | 2.7 | 3 or less
  - hard cuts are 99.5% of shot changes; the target is 93 to 95% (1 whip)

STILLS (out/history_format/T15/): overview.jpg (1280 px: 3 frames per transition, 2 per camera move), sheet_transitions.jpg (4 frames across each cut: whip, whip up, spotlight, scroll, fade_black, match, dip_white, pop_in), sheet_camera.jpg, heroes/hero_t_spotlight_2.png, hero_t_match_2.png, hero_c_push_1.png (1920x1080), stills/ (all frames), props.json (scratch shots).

SELF-CHECK:
- Eight transitions, nothing else: PASS.
- Camera push/pull/hold, `to`, eased: PASS. "Never on studio unless exhibit-only": PARTLY, it warns on a studio shot with no exhibits; it cannot know the exhibit fills the frame.
- Checks (cut share, whips, push share, no push under 2.5 s, 12 s shots, studio and scene blocks, mix table as one Rhythm report): PASS. Gates: cut share and push share only run with 30 boundaries / 20 eligible shots, whips 15 to 30 only for 40+ minutes.
- Auto hints: PASS, suggestions only.
- Test with planted failures and a clean case: PASS. The clean case asserts none of the rule warnings fire except the push share is not asserted.
- Strips for whip, spotlight, scroll, match, dip_white: PASS.
- Old shots unchanged: PASS (1199 goldens identical, props hash same).

SMALL-SIZE CHECK: the match ring is thin at 320 px; the pop_in card shadow is not visible at 320 px. Whip and fades read.

NOT DONE / UNSURE:
- Whip window is the measured 2 frames each side, not the task's 6 to 8 (bible section 9 says 2 to 4); changing it would alter the existing whip golden.
- Cues for the sound pass are unchanged: only whip has a cue kind, so scroll, fade and the rest sound as cuts. The one approved whoosh is not wired to the new ones.
- Transitions that need the leaving shot (scroll, match, pop_in) draw it frozen on its last frame, so its ambient motion stops for those 6 to 8 frames.
- Camera push_to last frame in the contact sheet shows a thin light line at the top edge (looks like the exterior set's own top edge, not the camera); not investigated, Scene.tsx is out of scope.
- Not owner-approved. Camera on a map was not tested (no terrain in scratch props).

ENGINE REQUESTS: sound cues for the new transitions; a studio flag saying the exhibit fills the frame.

FIX 1 (review): the camera now shifts and scales with the shift clamped so the picture always covers the 1920x1080 frame (push and pull, any `to`); unit test on corner targets. Golden changed: camera.push_to_last only (re-captured); the old thin empty strip at the top is gone. overview.jpg regenerated.
FIX 2 (review): cue kinds written to history_cues.json after a shot with `out`: whip, iris (spotlight), scroll_wipe, fade (fade_black), match_cut, flash (dip_white), card_pop (pop_in). Names only; history_sfx.py stays silent for kinds it does not list. They are not counted as an inside change.
