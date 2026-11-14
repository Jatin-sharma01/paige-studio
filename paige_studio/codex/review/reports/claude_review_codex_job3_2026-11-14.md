# Claude review of Codex job 3 (J3-1 to J3-7), 14 Nov 2026

Reviewer ran: all `engine/previews/*.test.ts` and `cli/*.test.ts` (90 pass, 0 fail, 0 skipped; no failing names), `npm run beats` on `_showcase` and `obama_bailout`, `npm run menu` twice, the showcase test, `history_sound_test.py`, `npm run scaffold -- obama_bailout`, and 24 remotion stills of the draft. Not run (reviewer elsewhere): `npm run golden`, `npx tsc`.

## Verdicts

| Step | Verdict | Why |
|---|---|---|
| J3-1 Validator | Done | `beats.ts` imports and calls all six checkers (lines 194-204); the four crash tests pass by name; bailout warns on shot 48; props hash unchanged. 17 new warnings on `_showcase` are real findings (e.g. "banker" not in cast). |
| J3-2 Menu | Done | Menu byte-identical on two runs (SHA 97bebe26...); 47 chart types; flags carry ok / [VERIFY]; showcase test is exact-match with an exceptions list. True coverage 877 / 960 (old loose count said 880 / 880), 83 uncovered. |
| J3-3 Golden | Done (not re-run) | 117 j3.* PNGs added, no baseline touched, commit adds files only. Golden itself left to the other reviewer. |
| J3-4 Scaffolder | Partly | Gates pass and output stays in `out/`, but the draft is thin: 153 of 215 studio shots are Paige alone with a word-fragment sticky note, 153 of 162 picture requests unfilled, maps are single pins, a chart parsed "$1.2 trillion" as "$1". Gates met on a narrow definition of "text-only". |
| J3-5 Render speed | Mostly | Keys, change plan, stitch, cost hints and FINAL_OK guard exist and are tested. Stitch test joins three 160x90 stills with ffmpeg; no Remotion video render run. Planner is standalone, not wired into the real export. |
| J3-6 Sound | Done | One table in `sound.ts` (MOVER_SOUND values, TRANSITION_CUE values, extras), exported to `out/history_format/sound/cue_table.json`, Python reads it. All 7 transition kinds present. Banned-word tests pass. No audio files, all defaults null. |
| J3-7 Close-out | Done | Report matches what I measured; it honestly lists the failed "nothing under projects" criterion (395 pre-existing entries). |

## J3-1 detail
- Callers in `engine/src/history/beats.ts`: `mapWarnings` (l.195), `chartWarnings` (l.196, l.204 for studio diagrams), `tagWarnings` (l.194), `textCardWarnings`/`docWarnings`/`mediaWarnings` (l.198-200).
- Crash tests, all passing: studio holds object form, map split with named terrain, mascot with unknown country code, document with no lines.
- `obama_bailout`: exit 0, 3 warnings, shot 48 named; props SHA-256 `66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282` (matches). `_showcase`: exit 0, 0 errors, 323 warnings.

## J3-2 detail
Menu covers chart types, card kinds, text cards, tags, marks, documents, stamps, media, picture looks and marks, poses, faces, brows, outfits, exhibit kinds, enters, slots, transitions, camera moves, lights, weather, ambient and loops, flags (40, status shown). Uncovered under exact matching (83): RigGarment all 12 (shirt, suit_jacket, long_coat, robe, uniform, dress, apron, armour, overalls, hoodie, lab_coat, vest); actions hold_up, toss, drop; ambient `auto`; all 26 loops (banner_sway ... contrail); 19 flags (ES BR AR CA SA EG NO BE TR IL IR MX ZA NG KR NZ VE SU GR); room marks 14 (lectern, witness, seat_1..12); exterior marks left, right; foreground plant, chair_back, railing, microphone. Caveat: loops count as uncovered because ambient loops are engine-selected, which the test cannot see.

## J3-4 numbers (my fresh run; script `out/history_format/review_j3/measure.ts`)

| Measure | Job 2 draft | J3-4 draft (reviewer) | Gate |
|---|---:|---:|---|
| Total shots | 435 | 422 (215 studio, 118 scene, 36 map, 27 explain, 26 card) | |
| Text-only, Codex definition (cards only) | 75% | 6.2% (26) | <15% pass |
| Studio shots with no exhibit (Paige + sticky fragment only) | n/a | 153 = 36% | not gated |
| Cards + empty studio together | | 179 = 42% | |
| Bare `count` exhibits | 85 | 0 | 0 pass |
| Scenes on generic exterior | 21 of 52 | 0 of 118 (but 60 of 118 are `tv_studio`) | pass |
| Median studio block | 43 s | 7.70 s | 5-9 pass |
| Maps / charts / cards | | 36 / 27 / 26 (13 text, 13 document) | pass |
| Picture requests | | 162 requests, 9 placed files, 153 unfilled | |
| Picture used twice | | none (9 of 9 distinct) | pass |
| Longest stretch with no visible change | | 2.90 s (Codex gate; not re-derived). Longest single shot 9.0 s | <=3 pass |
| Shot mix | | scene 28%, studio 51%, map 9%, explain 6%, card 6% | |
| Charts | | cash_pile 24, gauge 2, block_scale 1 | |
| Rhythm gates (draft report) | | shots/min 8.47 FAIL, median 7.36 s FAIL, hard cuts 100% FAIL, whips 0 FAIL, push-ins 0% FAIL | not job gates |
| Compiles, 0 errors; `projects/` status unchanged by the run | | yes | pass |

Usefulness, 30 consecutive shots (101-130) against the script:
- Good: 116 campaign_hq for the Schmidt campaign passage; 120 and 122 debate_stage for the Oct 2 debate; 125 senate_floor for "McCain was a creature of the Senate".
- Bad: 114 hearing_room for "Reporters ... began hearing shouts" (keyword on "hearing"); 119 courtroom for "Supreme Court decisions" while Palin is the subject; 107, 111, 118, 121, 130 all tv_studio "illustrative portrait" with no scene content; 109 (crowd chanting) is a bare text card.
- Systemic: sticky notes carry mid-sentence fragments ("is 94 . white.", "million in the the", "10, 2016, Donald Trump"); 77 of 401 stickies are not verbatim script substrings (alignment-transcript artefacts, not invented facts). Chart bug: shot 191 "$1.2 trillion" became `$1`; chart titles are cut mid-sentence ("-year -old investment firm"). Every `from` is a fragment. Maps are one satellite pin each, no layers or movers. Several scenes are empty rooms (sheet #9, #80, #150, #273, #291).
- Invented facts: none found; on-screen text is transcript words. All 422 rows flagged `verify`.
- Judgement: a mechanical first cut that saves typing set names, not a usable draft.

Contact sheet: `paige_studio/out/history_format/review_j3/scaffold_sheet.jpg` (24 stills sampled evenly, 1280 px wide; git-ignored because `out/` is ignored).

## J3-5 detail
Exists: segment key (props + engine tree + assets + shot index + transition deps + voice data), persisted key list, plan (changed vs absent segments), `historyStitch.ts` (stream-copy concat), cost tiers printed by `beats`, `guardHistoryFinal` refusing without `projects/<name>/FINAL_OK`; no FINAL_OK tracked. Stitch test: 3 segments from golden PNGs (action.argue, action.bang_gavel, action.bow) via ffmpeg ffv1 at 160x90, 60 frames each, concat -c copy, 180 frames decoded. No Remotion video render run. The 45-minute estimate (91 min at an assumed 15 fps aggregate) is labelled an estimate with its assumptions.
Missing for shot-by-shot rendering: nothing renders a segment (no per-shot Remotion render with frame range into the plan's segment paths); no audio per segment or mux; not wired into `npm run render` (chunk renderer remains); direct Remotion calls bypass the guard; no measured throughput; segment codec and size must match production output.

## J3-6 detail
`sound.ts` imports `MOVER_SOUND` from `Movers.tsx` and `TRANSITION_CUE` from `transitions.ts`; everything is null unless the owner fills a slot. Owner-rule test: no thud, stamp, bump, blip or slam in cue or slot names even with all slots filled; slam, slam_text and type are null. About 55 cue kinds have no fitting slot; Codex lists them as an owner request.

## Drawing and forbidden paths
- Codex commits (5b5f953, 39e066c, 803ca7e, 09b1d06, 0508945, 529f3c1, 747251c) touched in `engine/src/` only `history/authoring.ts`, `history/beats.ts` (validator wiring), `history/scaffold.ts` and new `history/sound.ts`. No drawing file changed. Drawing edits visible in `git diff f2933ff..` ranges are Claude's T17 commits (2e291f7, f2933ff).
- No Codex commit touches `projects/`, delivered videos or `tools/`. Uncommitted working-tree changes to `projects/obama_bailout/*` exist, not from the J3 commits; the props hash is unaffected.
- No new dependencies, no audio files, no video renders by Codex.

## Still missing before nonstop video production
1. Scaffolder needs sentence-level units, clean sticky text, correct number parsing, map layers and routes, actors in scenes, fewer lone Paige shots; 153 picture requests remain manual.
2. Rhythm gates fail on the draft (shot rate, hard cuts, no whips or pushes).
3. A shot-segment renderer and audio mux wired to the final render, then a measured speed test.
4. Owner decisions: sound slot files and about 55 unmatched cue kinds; showcase shots for the 83 uncovered names (Claude's file).
5. Episode 13 beat sheet fixes: shot 48 document lines, portrait widths on shots 123 and 139.
