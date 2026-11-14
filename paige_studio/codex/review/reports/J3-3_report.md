TASK: J3-3
COMMIT: Resolve with `git log -1 --format=%H -- paige_studio/codex/review/reports/J3-3_report.md` from the repository root.
FILES CHANGED: cli/historyGolden.ts, engine/previews/history_golden_t09_t14.json, 117 engine/previews/golden/j3.*.png files, codex/review/QUEUE.md and this report.

WHAT NOW EXISTS: 117 scratch fixtures. Each filename is `j3.<group>.<name>.png`.

| Group | Count | Names | 320 px contact sheet |
|---|---:|---|---|
| chart | 47 | bar, hbar, grouped, stacked, line, area, step, scatter, pie, donut, waterfall, bullet, slope, multiples, table, seats, margin, ev_bar, turnout, budget, debt_clock, gauge, swing, coalition, cash_pile, gold_stack, bill_split, block_scale, pay_gap, basket, shrinking_dollar, coin_split, steps, flowchart, cycle, funnel, pyramid, tug_of_war, dominoes, bridge, web, org, network, timeline, before_after, said, cast_board | [chart.jpg](../../../out/history_format/j3-3/chart.jpg) |
| text | 9 | quote, stat, definition, question, then_now, list, breaking, docket, ledger | [text.jpg](../../../out/history_format/j3-3/text.jpg) |
| document | 10 | letter, treaty, decree, contract, ledger_page, court_filing, bill, memo, receipt, report_cover | [document.jpg](../../../out/history_format/j3-3/document.jpg) |
| media | 8 | tv_news, phone_post, thread, front_page, video_call, post, search, podcast | [media.jpg](../../../out/history_format/j3-3/media.jpg) |
| tag | 8 | lower_third, speech, thought, shout, sticky, location, number, source | [tag.jpg](../../../out/history_format/j3-3/tag.jpg) |
| mark | 4 | underline, circle, strike, arrow | [mark.jpg](../../../out/history_format/j3-3/mark.jpg) |
| pose | 21 | idle, point, present, shrug, up, think, point_right, point_up, both_arms_up, hand_to_chin, hand_on_hip, arms_crossed, count_1, count_2, count_3, count_4, count_5, facepalm, lean_in, step_back, wave | [pose.jpg](../../../out/history_format/j3-3/pose.jpg) |
| outfit | 8 | default, suit_jacket, judge_robe, trench_coat, lab_coat, hard_hat, crown, winter_coat | [outfit.jpg](../../../out/history_format/j3-3/outfit.jpg) |
| exterior | 1 | near_marks | [exterior.jpg](../../../out/history_format/j3-3/exterior.jpg) |
| exhibit | 1 | clip | [exhibit.jpg](../../../out/history_format/j3-3/exhibit.jpg) |

The baseline in this checkout had 1,300 tracked PNGs totaling 17,672,463 bytes. The brief cites both 1,252 and 1,285. This run includes all 1,300 existing fixtures plus the 117 additions. The additions occupy 1,741,401 bytes. Total baseline size is 19,413,864 bytes.

COMMANDS RUN
- `npm run golden -- --only j3. --init` captured 117 new references in 12.6 s. The existing manifest and baseline PNGs were untouched.
- `npm run golden` twice: 1,417 passed, zero failed and zero new on both runs (115.9 s and 112.1 s).
- SHA-256 comparison of the two full runs' unquantized new PNGs: 117 of 117 matched by filename and digest.
- `npm run beats -- obama_bailout` before and after: props SHA-256 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282 both times.
- `npx tsc --noEmit -p .` clean. `npx tsx --test engine/previews/history_charts.test.ts engine/previews/history_lettering.test.ts engine/previews/history_paige_v2.test.ts` passed 13 tests. Chart rendering logged the existing React list-key warning in PayGap.
- `python engine/previews/history_golden_compare.test.py` detected the deliberately widened outline.
- `git status --short -- engine/previews/golden` showed 117 additions only after staging. Verified all new baseline dimensions with Pillow.

STILLS: Contact sheets above. Three full-resolution stills rendered with `npx remotion still` and scratch props:
- [j3.chart.slope.png](../../../out/history_format/j3-3/j3.chart.slope.png)
- [j3.exhibit.clip.png](../../../out/history_format/j3-3/j3.exhibit.clip.png)
- [j3.exterior.near_marks.png](../../../out/history_format/j3-3/j3.exterior.near_marks.png)

SELF-CHECK
- PASS: All requested names captured individually, including the original pose aliases, with both standing marks exercised in one exterior. The clip exhibit uses the wipe treatment's still-image path with the existing synthetic grey frame.
- PASS: All old references preserved. All 117 added references are 480×270 PNGs.
- PASS: 19,413,864 bytes is under 30 MB. Both full runs took under 10 minutes.
- PASS: Both full renders produced identical SHA-256 hashes for each of the 117 new frames.

SMALL-SIZE CHECK: At 320 px the memo metadata and table cell values are difficult to read. Both standing actors and the clip frame with its wipe divider are visible at that width.
NOT DONE / UNSURE: All requested features have fixtures. The clip still exercises exhibit layout and treatment only. Video decoding, playback and sound were outside this step. No dependencies added.
ENGINE REQUESTS: None.
DRAWING REQUESTS (not done): None.
