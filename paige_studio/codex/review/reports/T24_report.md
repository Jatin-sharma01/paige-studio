TASK: T24
COMMIT: (see git log, message "T24: showcase")
FILES CHANGED: projects/_showcase/{beats.json, words.json, showcase_index.json, overview_picks.json, scratch/build_showcase.mjs}; engine/previews/history_showcase_render.ts, history_showcase_sheets.py, history_showcase.test.ts; codex/review/QUEUE.md; this report. Pictures copied into projects/_showcase/assets by the build script (gitignored, not committed).
WHAT NOW EXISTS: a 445-shot, 11-chapter showcase sheet (silent timing: one marker word per shot in words.json, 3 s per shot); coverage test listing unused menu names; stills renderer and contact-sheet script.
COMMANDS RUN:
- node projects/_showcase/scratch/build_showcase.mjs: regenerates the sheet from the menu and golden manifest.
- npm run beats -- _showcase: 0 errors, 306 warnings (listed below).
- coverage test: 880 / 880 names covered (map flow icon "plane" added after the first run).
- npx tsc --noEmit -p .: clean. engine/previews tests: 66 pass. npm run golden: 1285 passed, 0 failed. obama_bailout props SHA-256 unchanged (66915bf4...d41d282).
STILLS: out/history_format/T24/overview.jpg (1280 px wide, 33 tiles), sheet_<chapter>.jpg x11, stills/NNN.png.
SELF-CHECK:
- Every menu name used: PASS by the test, which matches names as whole words anywhere in beats.json, so short words (day, night, open) are a looser check than the others.
- No bare counter, text-only 1.8% (8 shots), change every 3 s, no parallax, no picture used twice (55 pictures, test enforces): PASS.
- Flags: only the 20 flags marked ok are real; DK is shown once, labelled "[VERIFY] placeholder flag". The 19 other verify-status flags are not shown (by design).
- Real-picture share is 2.5% by the engine's own shot-mix count (picture looks in the studio are not counted as real pictures): warning only.
NOT DONE / UNSURE:
- Studio exhibit field holds (object form in types.ts) crashes validateAuthoring (it iterates holds as an array). Left out; scene-level holds with give is shown (shot in chapter 9). Engine bug to fix.
- Map split `terrain: "us"` as a string inside split throws at render (not resolved by the compiler); the split shot shares the top terrain instead (shot 212 works).
- Mascots need real country codes (an invented code throws); FRA and JPN used.
- Warnings that remain are by design: repeated map/explain layouts (chart gallery), same-set repeats, picture-look lint calls "plain/polaroid" unknown cast looks (false positive), no assets/index.json credits, studio-share and pacing targets (this is a catalogue, not an episode).
- Small size: flags are about 40 px wide in the set at tile size; prop grids and action pairs are hard to read at 320 px; actions mostly show the settled pose at t=1.5 s.
ENGINE REQUESTS: fix studio holds validator crash; resolve named terrain in split; a lint exception for exhibit look vs cast look.
