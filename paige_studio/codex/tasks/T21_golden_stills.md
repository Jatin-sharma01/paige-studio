# T21. Golden stills (regression safety for every template)

Read `paige_studio/codex/STANDARDS.md` first. Run after Phase 3 or whenever you want protection. Files: `engine/previews/`, existing stills scripts from K2 and K4.

## Build `npm run golden` and `npm run golden -- --update <key>`
1. A manifest `engine/previews/golden/manifest.json`: for every template, set, prop, cast look, exhibit, map layer, card, document, transition, action: one fixture (tiny props file), a frame number, and a key.
2. Renders each at 480x270, compares to `engine/previews/golden/<key>.png` (committed; keep total under 30 MB, so use PNG-8 or JPEG q85; list the size).
3. Diff metric: perceptual hash distance and mean absolute pixel diff; thresholds in the manifest, default tolerant of antialiasing; failures write `out/history_format/golden_fail/<key>_{old,new,diff}.png` and a contact sheet.
4. Prints a short table: total, passed, failed, new (no golden yet).
5. Seeded randomness only; a determinism test renders the same key twice and asserts identical hashes.
6. Add fixtures for all existing items first (about 400 keys), then the manifest check enforces that any new `ENGINE_MENU.md` key without a golden entry is listed as `missing golden` (warn, not fail).
7. Runtime budget: whole run under 10 minutes; report the time. Provide `--only <prefix>` for fast runs.

## Acceptance
- First run on a clean tree: everything "new", then blessed; second run: all pass.
- Planted regression (change an outline width in one prop in a scratch branch) is caught and then reverted.
- Menu coverage report in the output.
