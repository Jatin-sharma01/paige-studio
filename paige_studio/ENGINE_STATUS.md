# Ziro engine: what is left

Updated 14 Nov 2026. The one list of what remains before daily videos. Edit this file; do not start a second list.

## Done on 14 Nov

- Scaffolder (`19184cb`, `54b7d0d`): named people get their own look, a role dress or a neutral suit; whole name tags; props only from spoken nouns; 11.2 shots a minute; weak shots flagged; cast-needed list.
- Golden check (`b91a6cd`): counts changed pixels, limit 8. A small redraw now fails.
- Flags (`07518a3`): 38 drawn, 2 simplified (`[VERIFY]`: Spain, Mexico). `flagSize: 'big'` added.
- Research and writing (`9c10ba4`, `5e7724e`, `8d9a33a`): `rules/SOURCES.md`, `rules/RESEARCH_PACK.md`, WRITING.md sections 10 to 13, `npm run scriptlint`.
- Cleanup (`cfab314`, inside `b91a6cd`): one dead file removed; the rest is listed in `CLEANUP_REPORT.md` for the owner.

## Remaining, in order

1. ~~Golden drift.~~ Done 15 Nov: all 411 failing stills traced to deliberate later commits (Paige v2, ground line and snow, ambient motion and light, transitions) and re-baselined; 1,422 pass, 0 fail. Write-up: `engine/previews/golden/drift_sorted.md`. Open: about seven busy stills (snow, palace, golden room) draw one of two ways from run to run in the browser GPU; the harness now redraws a failing still 4 more times and keeps the most common drawing, so a rare one-off failure can still appear ("Unstable still" in the log).
2. **First real render.** `npm run render:shots` has never run. Test: a silent 60 second showcase clip. Needs the owner's word.
3. **Scaffolder, second pass.**
   - 225 of 558 shots (40%) are flagged for review on `obama_bailout`; 98 have nothing showable in the words, 105 took a set from a topic word. Target under 20%.
   - Wrong-set rate is not measured yet. Add the measure.
   - 7 shots over 12 s. Rhythm gates still failing: non-studio maximum (64 s against 60), whips, push percent, change gap.
   - `events()` no longer counts a chart start as a visible change; confirm that is right by eye.
4. **Cast.** Looks needed for the pilot, by shot count: John McCain 23, Sarah Palin 13, George W. Bush 11, Henry Paulson 11, Jeremiah Wright 8, Hillary Clinton 7.
5. **Pilot video**, on the owner's word, after 1 to 4.
6. **Owner decisions on cleanup** (`CLEANUP_REPORT.md`): the older "original" animation system, `ENGINE_MENU.md` in git, `ENGINE_BUILD_PLAN.md`, overlapping logs in `docs/log/`, finished Codex reports.

## Polishing

- Big waving flags show faint vertical seams (Iran, Brazil).
- Flags: Spain and Mexico emblems, Argentina's sun face, Iran's stripe script and colours.
- Hair and cloth lag, shade on moving actors, sound files.
- Aligner artifact in `projects/obama_bailout/words.json` ("John McCain Cain", shot 104).
- Old research packs mark sources per source, not per claim, so they fail `scriptlint --research` until converted.
- `scriptlint` "nothing showable" test is a keyword guess; share its noun list with the scaffolder so both agree on what can be shown.
- Sources not confirmed by fetch (CBO, GAO, Congress.gov, HathiTrust, Hansard and others) are marked "owner pastes" in `rules/SOURCES.md`.

## Owner verdicts waiting

Art sheets, actor shade, whip length, flag sheets, the new scaffold contact sheet.
