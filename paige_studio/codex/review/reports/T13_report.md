TASK: T13 (built by Claude, 14 Nov 2026)
COMMIT: see git log, "T13: picture treatments"
FILES CHANGED: new `engine/src/history/Treatments.tsx`, `treatmentChecks.ts`; edited `Studio.tsx`, `Card.tsx`, `types.ts`, `theme.ts` (`TREAT`), `beats.ts` (warnings only), `cli/historyBeats.ts`, `cli/historyGoldenManifest.ts`, `engine/schema/beatsheet.schema.json`, `ENGINE_MENU.md`, `ZIRO_STYLE_BIBLE.md` (section 18), `codex/review/QUEUE.md`; new `engine/previews/history_treatments.tsx`, `history_treatments_data.ts`, `history_treatments_render.ts`, `history_treatments_sheets.py`, `history_treatments.test.ts`; 25 new golden PNGs and manifest. No dependency added.

WHAT NOW EXISTS:
- Studio exhibit `picture` with `look`: plain, polaroid, framed, passport, pinned, film, wanted, badge, museum, stack, contact, compare, wipe, split. Fields: `file`, `files`, `caption`, `sub`, `heading`, `credit`, `date`, `duotone` (sepia/ink/none), `fit` (cover/contain), `shape` (rect/ellipse), `focus`, `marks`, `labels`, `pick`, `tone`.
- `marks`: arrow, circle, highlight, blur, magnifier, pin (fractions of the picture).
- Studio exhibit `clip` (`file`, `from`, `to`, `volume`, `look`, `caption`, `credit`, `date`, `duotone`): OffthreadVideo, muted unless `volume` is set.
- `enter: "wipe"` on any exhibit (left-to-right reveal).
- Photo exhibits `image` / `images` accept `slot`, `enter`, `until`: when any is present they draw in the drawing layer (`SvgPhotos`); with none they take the old HTML path unchanged.
- R01 on card `photo`: `push` (0.01 to 0.025 a second, clamped), `pan`, `vignette`, `grain` (seeded per frame), `duotone`, `credit`. None set means the old drawing.
- `npm run beats`: warnings for under 1280 px wide, pan across the short edge, wrong picture count per look, marks/focus out of range, bad clip, push out of range, B02 duplicates inside `files`/across shots; writes `out/<project>/credits.json`.

COMMANDS RUN:
- `npx tsc --noEmit -p .`: clean.
- `npx tsx --test engine/previews/*.test.ts`: 54 tests pass (8 new in `history_treatments.test.ts`).
- `npm run menu`, `npm run schema`: regenerated.
- `npm run golden:manifest` then `npm run golden -- --init`: 1174 existing passed unchanged, 25 new added, 1199 total.
- `npm run beats -- obama_bailout`: props SHA-256 `66915bf4...d41d282`, unchanged (credits.json is a separate new file).
- `npx tsx engine/previews/history_treatments_render.ts` and `python engine/previews/history_treatments_sheets.py`: stills only.

STILLS (`out/history_format/T13/`): `overview.jpg` (27 tiles, 1248 px wide), `sheet_fullframe_and_looks.jpg`, `sheet_overlays_and_clip.jpg` (320 px tiles, labelled), `stills/` (one half-size still per fixture), heroes (1920x1080): `heroes/hero_pinned.png` (corkboard), `hero_magnifier.png`, `hero_wipe.png` (before/after mid-wipe), `hero_clip_wipe.png` (clip frame mid-wipe).

SELF-CHECK:
- Full-frame R01 (push, pan, vignette, grain, duotone, credit chip, date tag): PASS. Date tag is the existing shot `date`.
- Framed in studio, 13 looks (polaroid, framed, passport, pinned, film, wanted, badge, museum, stack, contact, compare, before/after wipe, split portrait): PASS.
- Overlays (arrow, circle, magnifier, highlight, blur-out, label pins, crop-in `focus`, ellipse cut-out): PASS in the studio. Cut-out on a map or scene: FAIL, not wired (Map.tsx and Scene.tsx were out of scope).
- Clip exhibit: PASS (muted default, `from`/`to`, same looks). Checked only as a still of the `film` look; audio and playback not tested because nothing is rendered.
- Still handling: PARTLY. Cover/contain with soft backdrop and low-resolution warning done. Auto choice of cover versus contain is not made; the writer sets `fit`.
- B02 and low-res tests: PASS (planted duplicate in `files`, low-res and pan-axis warn, in tests and a real run on obama_bailout, which reports real low-res pictures).
- credits.json: PASS (file, source, licence, credit from assets/index.json).
- Sheet of 24 treatments from obama_bailout pictures: PASS (24 plus the clip tile; pictures copied by path, none moved).
- Existing exhibit fields unchanged: PASS. No existing golden still changed. One behaviour change: an `image` exhibit with `until` now leaves at that time (it used to ignore it).
- T14 request (photo exhibits use `slot` and `enter`): PASS, `slot_slide` and `swap_flip` tiles.

SMALL-SIZE CHECK: credit chips, the contact-sheet frame numbers, the museum plaque text and the pin labels are unreadable at 320 px; marks (circle, arrow) and the looks themselves read. The magnifier ring is small on a 4:3 picture.

NOT DONE / UNSURE:
- Cut-out portrait on a map or scene (see above).
- `wanted` draws the word WANTED by default (override with `heading`); this is the look's own title, not sheet text.
- Marks are placed by fractions the writer guesses; there is no preview-free way to check them except a still.
- Pan direction cannot be checked without the picture size, so that warning only runs in `npm run beats`, not in the unit-level warnings.
- Clip frames in the golden set are not covered (no video in the golden composition).
- Not owner-approved.

ENGINE REQUESTS: let map `insets` and scene pictures take the same looks and `shape`; a `looks` preview command that draws one picture in every look for a quick choice.
