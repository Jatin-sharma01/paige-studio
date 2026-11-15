TASK: J3-2
COMMIT: Resolve with `git log -1 --format=%H -- paige_studio/codex/review/reports/J3-2_report.md`.
FILES CHANGED: cli/historyMenu.ts, ENGINE_MENU.md, engine/previews/history_menu.test.ts, engine/previews/history_showcase.test.ts, codex/review/QUEUE.md and this report.
WHAT NOW EXISTS: Source-derived writer vocabulary, flag status for all 40 entries, allowed sets for individual loops, and a showcase coverage check with named-field exceptions.

The old whole-file text search counted 880 / 880. The expanded inventory counts 877 / 960 explicit uses. Implicit defaults, engine-selected loops, sheet-level stand-in recipes and prop-qualified action strings receive no credit for a literal shot field. Every unused name is below.

| Group | Used / total | Unused |
|---|---:|---|
| templates | 6 / 6 | |
| chart types | 47 / 47 | |
| card kinds | 9 / 9 | |
| explain kinds | 6 / 6 | |
| text cards | 9 / 9 | |
| motifs | 6 / 7 | none |
| tag kinds | 8 / 8 | |
| mark kinds | 4 / 4 | |
| documents | 10 / 10 | |
| stamps | 6 / 6 | |
| media | 8 / 8 | |
| picture marks | 6 / 6 | |
| PoseName | 21 / 21 | |
| Brows | 8 / 8 | |
| PaigeFace | 4 / 4 | |
| PictureLook | 14 / 14 | |
| Duotone | 2 / 3 | none |
| Mood | 3 / 3 | |
| RigGarment | 0 / 12 | shirt, suit_jacket, long_coat, robe, uniform, dress, apron, armour, overalls, hoodie, lab_coat, vest |
| Outfit | 8 / 8 | |
| Transition | 8 / 8 | |
| camera moves | 3 / 3 | |
| exhibit kinds | 19 / 19 | |
| enters | 5 / 5 | |
| slots | 2 / 2 | |
| dress | 5 / 5 | |
| actions | 46 / 49 | hold_up, toss, drop |
| movers | 76 / 76 | |
| cast | 41 / 41 | |
| cast pack | 89 / 89 | |
| props | 195 / 195 | |
| rooms | 28 / 28 | |
| exteriors | 31 / 31 | |
| lights | 7 / 7 | |
| weather | 7 / 7 | |
| times | 5 / 5 | |
| ambient | 2 / 3 | auto |
| loops | 0 / 26 | banner_sway, drape_sway, lamp_glow, light_shafts, curtain_sway, ceiling_fan, lamp_breath, scales_sway, jury_breath, chair_sway, sun_glints, leaf_fall, jet_pass, air_motes, dust_motes, flag_ripple, clock_hands, camera_light, screen_glow, machine_gears, conveyor_belt, stove_steam, birds_crossing, cloud_drift, sun_rays, contrail |
| flags | 21 / 40 | ES, BR, AR, CA, SA, EG, NO, BE, TR, IL, IR, MX, ZA, NG, KR, NZ, VE, SU, GR |
| room marks | 2 / 16 | mark:lectern, mark:witness, mark:seat_1, mark:seat_2, mark:seat_3, mark:seat_4, mark:seat_5, mark:seat_6, mark:seat_7, mark:seat_8, mark:seat_9, mark:seat_10, mark:seat_11, mark:seat_12 |
| exterior marks | 3 / 5 | mark:left, mark:right |
| foreground | 0 / 4 | plant, chair_back, railing, microphone |
| legacy sets | 3 / 3 | |
| accents | 6 / 6 | |
| items | 18 / 18 | |
| legacy foreground | 7 / 7 | |
| crowd layouts | 7 / 7 | |
| exterior state | 4 / 4 | |
| room state | 4 / 4 | |
| map layers | 17 / 17 | |
| border styles | 3 / 3 | |
| flows | 7 / 7 | |
| markers | 8 / 8 | |
| events | 4 / 4 | |
| tokens | 2 / 2 | |
| flow icons | 4 / 4 | |
| lettering | 3 / 3 | |

COMMANDS RUN:
- `npm run menu` twice. Both outputs had SHA-256 97bebe26c8752417fcae464a3fdd9e949fc25f8e1bb72324281b60f8d78cc39a.
- `npx tsx --test engine/previews/history_menu.test.ts engine/previews/history_showcase.test.ts` passed all five tests.
- `npx tsc --noEmit -p .` passed.
- `npm run beats -- obama_bailout` before and after produced props SHA-256 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282.

STILLS: None. This step changes authoring documentation and tests.
SELF-CHECK: PASS for repeat generation, source-list checks, field-specific coverage with explained exceptions, and 47 chart rows matching the engine.
SMALL-SIZE CHECK: No visual changes.
NOT DONE / UNSURE: The 83 uncovered entries remain listed for showcase authoring. Concurrent T17 commit 2e291f7 captured an intermediate generated menu.
ENGINE REQUESTS: None. No new dependencies.
DRAWING REQUESTS (not done): None.
