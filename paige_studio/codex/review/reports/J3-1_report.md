TASK: J3-1
COMMIT: Resolve locally with `git log -1 --format=%H -- paige_studio/codex/review/reports/J3-1_report.md`.
FILES CHANGED: engine/src/history/{beats,authoring}.ts, cli/historyBeats.ts, engine/previews/history_validator_crashes.test.ts, this report and codex/review/QUEUE.md.
WHAT NOW EXISTS: The compiler runs field-specific checks on resolved shots. The CLI validates the sheet before opening its words file and reports unreadable or invalid input with a nonzero exit.

| Checker | Called before | Called now |
|---|---|---|
| mapWarnings | No | Yes, both panes |
| chartWarnings | No | Yes, explainer charts and studio diagrams |
| tagWarnings | No | Yes, tags and marks on every shot |
| textCardWarnings | No | Yes, text cards |
| docWarnings | No | Yes, document cards |
| mediaWarnings | No | Yes, media cards |
| treatmentWarnings | Yes | Yes |
| transitionWarnings | Yes | Yes |
| rhythmReport | Yes, CLI | Yes, CLI |
| ROOM_RULES / EXTERIOR_RULES | Only ambient mode values were checked | Yes, through roomLoops/exteriorLoops and the loop minimum unless off |

| Beat fragment | Previous failure | Diagnostic or resolution |
|---|---|---|
| `"holds":{"prop":"unknown_prop"}` on studio | Object has no entries() method in authoring or forEach() in prop-pack validation | A valid studio hold compiles. Unknown prop gives a shot 1 (studio) field holds.prop warning with the nearest prop name. |
| `"split":{"terrain":"us","view":{"from":{"center":[0,0],"width":80}}}` | String reached the right pane where a terrain file and bounds were expected | Registered names resolve without warning. Missing name gives `shot 1: split.terrain "missing" is not defined under "terrains"`; pane inherits main terrain. |
| `"kind":"mascots","items":[{"iso":"ZZZ","colour":"red"}]` | No country with ISO code "ZZZ" in library/maps/world.json | `shot 1: exhibits[0].items[0].iso "ZZZ" is unknown; valid codes: …` followed by all codes from the renderer's country table. Invalid item omitted. |
| `"kind":"document","heading":"Record"` | Studio renderer calls map on undefined lines | Existing warning retained and regression tested: `shot 48 (studio) field exhibits[0].lines: legacy document has no lines; supply sourced text`. The source and generated props retain the missing field. |

COMMANDS RUN:
- npm run beats -- obama_bailout before and after: exit 0, three warnings both times, no new warnings. SHA-256 both times: 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282.
- npm run beats -- _showcase before and after: exit 0, 306 to 323 warnings. The 17 additions are listed below.
- npx tsx --test engine/previews/history_validator_crashes.test.ts: four passed.
- npx tsx --test with every engine/previews/*.test.ts path: 71 passed.
- npx tsc --noEmit -p .: clean.
- rg for the six checker names in beats.ts and authoring.ts: six imports/calls found in beats.ts.

New showcase warnings by shot:
- shot 220: chips[1] look "banker" is not in the cast
- shot 240: chart: chart "waterfall" has unlabelled axes: give a unit or yLabel
- shot 255: chart: chart "shrinking_dollar" value is what one dollar is worth now, between 0 and 1
- shot 256: chart: chart "web" nodes[3] look "banker" is not in the cast
- shot 257: chart: chart "org" nodes[3] look "banker" is not in the cast
- shot 258: chart: chart "flowchart" nodes[3] look "banker" is not in the cast
- shot 259: chart: chart "cycle" nodes[3] look "banker" is not in the cast
- shot 261: chart: chart "network" nodes[3] look "banker" is not in the cast
- shot 267: chart: chart "said" columns[1] look "banker" is not in the cast
- shot 268: chart: chart "cast_board" people[1] look "banker" is not in the cast
- shot 274: exhibits[0].chart: chart "cycle" nodes[3] look "banker" is not in the cast
- shot 305: doc: receipt document does not fit the page even at 75% size: shorten the lines or use fewer of them
- shot 307: media: tv_news look "anchor" is not in the cast
- shot 308: media: phone_post look "influencer_with_phone" is not in the cast
- shot 312: media: video_call people[1] look "banker" is not in the cast
- shot 312: media: video_call people[3] look "teacher" is not in the cast
- shot 314: media: podcast look "columnist" is not in the cast

STILLS: None requested for validator plumbing.
SELF-CHECK: PASS for all four regression tests, both project compilations, bailout hash and warning, six checker names, full preview suite and TypeScript.
SMALL-SIZE CHECK: No visual changes to assess.
NOT DONE / UNSURE: Shot 48 still requires sourced text before rendering. No video or still render was used to verify rendering behavior. No new dependencies.
ENGINE REQUESTS: None.
DRAWING REQUESTS (not done): None.
