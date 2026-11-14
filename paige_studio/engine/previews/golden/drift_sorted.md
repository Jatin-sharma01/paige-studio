# Golden drift sorted (15 Nov 2026)

411 stills failed the tight check (413 listed in drift_14_nov.txt; 2 of the listed ones were flaky and pass or fail by run).
Each group was traced by drawing the still at older commits and finding the first commit where it changes.
Result: no regressions and no "cannot tell". All 411 are deliberate later changes; looked at before/after by eye (sample sheet below).

| Group | Count | Cause commit | Decision |
|---|---|---|---|
| props, cast, cast_pack, exhibit, document, map | 295 | de89e6a T14 Paige v2 and studio (Paige is in every still; drawn at de89e6a the pixels equal today's) | shared cause, deliberate: re-baselined (6ccaed3) |
| exteriors_day/night/dusk/rain/fog, sets (capitol_dome, border_crossing, rally_stadium) | 17 | 19917c7 mark ground line, snow on roofs and ground | intended: re-baselined (1309f73) |
| interiors_* (7 variants x 11 rooms), exteriors_snow | 85 | 6106427 T17 ambient motion and light | intended: re-baselined (ee74567) |
| ambient.full_*, shade.room_golden | 13 | T17 2e291f7 / 039c651 (foreground plane, depth fade, overscan); baselines (f2933ff) were taken before them | intended: re-baselined (af6fa53) |
| transition.whip | 1 | ed84d96 T15 transitions and camera | intended: re-baselined (8c22ded) |

Not re-baselined (regressions, cannot tell): none.

## Flaky stills (same code, different pixels between runs)
exteriors_snow.mine_entrance, exteriors_snow.rally_stadium, light.snow_village, sets.palace_old, exteriors_day.palace_old, shade.room_golden.
Cause: the browser GPU rasteriser draws busy shots (many soft overlapping shapes, full-frame SVG filter) one of two ways from run to run. It is not the drawing code (no random, no clock in it): rendering with `gl: angle` or `swangle` is stable, but gives different pixels from every baseline, so it was not used.
Fix in `cli/historyGolden.ts`: snow shots are drawn one at a time (the filter shot only varied when pages rendered side by side), and any still that fails the first compare is drawn 4 more times and the most common drawing is kept. The limit was not changed.

Sample of 20 re-baselined stills, before and after: engine/previews/golden/drift_rebaselined_sample.png
