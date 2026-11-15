TASK: T14 (built by Claude, 14 Nov 2026)
COMMIT: see git log, "T14: Paige v2 and studio"
FILES CHANGED: edited `engine/src/history/Paige.tsx`, `Studio.tsx`, `Map.tsx` (host poses and outfit), `types.ts`, `theme.ts` (`PAIGE_OUTFIT`, `STUDIO_DRESS`); new `engine/previews/history_paige_v2.tsx`, `history_paige_v2.test.ts`; `ZIRO_STYLE_BIBLE.md`, `codex/review/QUEUE.md`. `voice.tsx` not touched.

WHAT NOW EXISTS:
- Poses: the six old names (`idle`, `point`, `present`, `shrug`, `up`, `think`) plus `point_right`, `point_up`, `both_arms_up`, `hand_to_chin`, `hand_on_hip`, `arms_crossed`, `count_1` to `count_5`, `facepalm`, `lean_in`, `step_back`, `wave`. Swaps ease over 0.28 s as before; idle sway and blink are unchanged.
- Brows: `flat`, `up`, `worried`, `angry` plus `sad`, `smug`, `surprised`, `soft`.
- Faces (`faces` on a studio shot): `puff`, `laugh`, `sigh`. Eye glance toward the exhibit (`glance: true`).
- Outfits (`outfit`): `default`, `suit_jacket`, `judge_robe`, `trench_coat`, `lab_coat`, `hard_hat`, `crown`, `winter_coat`. Dress, scarf, glasses, ponytail and stick limbs always show.
- Prop in hand (`holds: {prop, at, until}`): any prop from the library.
- Map host: `host.poses` with `nod`, `frown`, `point`, `shrug`, and `host.outfit`.
- Studio dressing (`dress`): `clean`, `desk`, `board`, `chalk`, `screen`, each with a soft light pulse, a floor band and dust specks.
- Exhibits: `until`, `slot: "small"` (top-left, 42% size), `enter` of `pop`, `slide`, `flip`, `swap` (swap also sends away what was in the slot).

COMMANDS RUN:
- `npx --no-install tsc --noEmit -p .`: clean.
- `npx tsx --test engine/previews/history_paige_v2.test.ts`: 4 pass. Lettering, charts, maps, movers and the 11 other history tests: pass.
- Not run: `npm run menu`, `npm run beats -- obama_bailout` hash (Codex job 2 owns those files).

STILLS (`out/history_format/t14/`): `sheet_poses.png`, `sheet_brows_faces_mouths.png`, `sheet_outfits.png` (with a 320 px-size row), `before_after.png`, `hero_pointing_at_chart.png`, `hero_judge_with_gavel.png`, `hero_with_guest.png`, `hero_map_head_crop.png`, `hero_chalk_swap.png`, `hero_board_slide.png`.

SELF-CHECK:
- Pose, mouth and brow sheet; outfit sheet; head-crop still: PASS.
- Four hero stills (pointing at a chart, judge with gavel, with a guest, head crop on a world map): PASS. The guest is a pack character, not a named stand-in.
- Silhouette recognisable at 320 px in every outfit: PASS by eye (ponytail, glasses and scarf stay).
- Existing `poses`, `brows`, `talk` unchanged: PASS. Old pose names draw the same markup as their new aliases (tested); a studio shot without the new fields gets no dressing, light, dust or glance (tested). Not compared pixel by pixel against old renders.
- Same place and scale: PASS, position and size constants untouched.
- 12 mouth shapes: kept as they were (5 drawn shapes driven by the voice); none added.
- Exhibit transitions word-anchored: PARTLY. They take `at` like every exhibit; photo exhibits (`image`, `images`) ignore `slot` and `enter` because they are drawn as HTML, not in the drawing layer.
- Outfit "reused across the episode": PARTLY. It is set per shot; a sheet-wide default belongs in `beats.ts` (Codex).
- Head-crop poses: PARTLY. `point` and `shrug` use the arms, `frown` the brows, `nod` dips the head; at the crop the pointing hand is at the frame edge.

SMALL-SIZE CHECK: counted fingers and the brows are hard to tell apart at 320 px; outfits and big poses read. On the `desk` dressing the desk hides Paige below the chest, so hip and step poses are lost there.

NOT DONE / UNSURE: no validator warnings were added for the new fields (unknown prop in `holds`, exhibit `until` before `at`). Ink labels on the dark `chalk` and `screen` get a pale edge so they read; it is a fix, not a designed light-on-dark style. Not owner-approved.

ENGINE REQUESTS: a sheet-level `outfit` default; draw photo exhibits in the same layer so they can use `slot` and `enter`.
