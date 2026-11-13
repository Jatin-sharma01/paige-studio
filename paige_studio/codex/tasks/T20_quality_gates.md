# T20. Quality gates (automatic checks that replace looking at every still)

Read `paige_studio/codex/STANDARDS.md` first. Files: `cli/historyBeats.ts`, `engine/src/history/layout.ts`, `agents/reference/study.py` (the reference measuring tool), `out/ziro_study/*/summary.json`.

## Build `npm run gate -- <project>` (single command, prints PASS/FAIL table, writes `out/<name>/gate_report.md`)
1. **Rhythm gate**: the T15 table vs the UK column of bible section 2 (allowed bands).
2. **Mix gate**: studio ~30%, maps 15 to 20%, scenes 35 to 40%, real pictures 5 to 8%, cards 3 to 5% (K1 warnings fold in). Text-only shots under 15%, run limit 2.
3. **Variety gate**: no cast look in more than 25% of scene shots (except host), no set kind more than 6 times without a state change, ≥ 25 different props used in a 40 min video, ≥ 12 sets, ≥ 40 distinct cast looks.
4. **Layout gate**: all layout.ts warnings must be zero or acknowledged in `projects/<name>/gate_ack.json` with a reason per shot.
5. **Readability gate (stills)**: renders one still at the midpoint of every shot at 480x270 and measures (a) text height at 1080p equivalent ≥ 28 px, (b) contrast ≥ 4.5, (c) fraction of near-empty frame (edge density below threshold in more than 1/3 of the frame) — warn; (d) duplicate-frame detection across shots (perceptual hash distance < 6 flags near duplicates). Contact sheets of failures saved under `out/<name>/gate/`.
6. **Sync gate**: runs the project's `npm run syncaudit` and `npm run check` equivalents if they exist and folds in the result; says "not run" if the audio is missing instead of passing.
7. **Reference comparison**: for 5 randomly seeded 20 s windows, builds side-by-side sheets of our shots next to a same-length window of the reference study sheets (K3 already does this; reuse), saves to `out/<name>/gate/compare/`.
8. Exit code non-zero on any FAIL so scripts can stop.

## Acceptance
- Run on `obama_bailout`; paste the table in the report (expected to FAIL several rows; do not fix the sheet).
- Run on a synthetic "good" fixture that passes everything.
- Unit tests for each gate with planted cases.
- Runs in under 5 minutes on the 204-shot sheet; report the time.
