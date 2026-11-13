# Claude review of Codex character and set work, 14 November 2026

Continues from `T07_progress_handoff_2026-11-14.md`. Nothing here is owner-approved yet. Nothing is committed.

## Characters (recipe rig, every pack and stand-in person)

Finding: all 12 garments were the same trapezoid smock with the same three trim marks, so roles could not be told apart. Vest, apron and overalls had sleeves in the garment colour. Ties took the pale trim colour. Broad and slim builds stretched the head with the body (the "potato head" senator).

Changed:

- New `engine/src/history/Wardrobe.tsx`: one tailored drawing per garment (suit with lapels, shirt front, tie, pocket square; shirt with collar, placket and belt; double-breasted belted coat; robe with yoke, centre band and folds; uniform with epaulettes, pockets and belt; dress with waist and pleats; apron and overalls over a shirt; hoodie; open lab coat; waistcoat). Two tones per cloth, shade on the right.
- Accessories redrawn: lanyard with card, medal bar with ribbons, sash with rosette, name badge, scarf.
- Sleeves now match what is worn (shirt sleeves under vest, apron, overalls), with cuffs. Shoes replace the oval feet.
- Head no longer stretches with build. Helmet gets a nose guard, ridge and rivets.
- Recipes, names and beat-sheet fields are unchanged. Old sheets keep working.

Proofs: `out/history_format/wardrobe/full_000.00.png` (every garment), `full_000.03.png` (poses and faces), `full_000.07.png` and `full_000.20.png` (cast pack pages). Preview: `engine/previews/history_wardrobe.tsx`.

Not done: the legacy `CAST` people (soldier, king, farmer...) still use the old tunic drawing. Stick legs are kept because the style bible names them as the format. The pastel costume palette (owner-approved in T01) is kept, so a "night" suit is still mid blue. The 320 px contact sheets for T02 and T03 were not regenerated.

## Castle (set key `castle`)

Redrawn from nothing in `engine/src/history/Castle.tsx`; the old drawing is removed from `ExteriorHeroes.tsx`. Generic western European stone castle of the 1200s, not a real building: square great tower with corner turrets and banner, curtain wall with wall-walk, twin-drum gatehouse on corbels, raised portcullis, courtyard seen through the gate, lowered drawbridge on chains, wet moat with reflections, hall roof with chimney smoke. Round courses bow with the eye level, light from the upper left. Ambient loops: banner, two torches, water, smoke, reeds.

The moat is now mid-distance and the whole near bank is ground, so all five shared marks stand on earth. The proof uses the marks, not hand-set x values. A hay cart and mooring post sit in the front layer, over the actors. Palette added as `EXTERIOR_PALETTE.castle` in `theme.ts`.

Proofs: `out/history_format/t07/claude/full_001.00.png` (day), `full_001.40.png` (night), `full_001.43.png` (snow, rendered but not inspected).

Known weak points: ivy reads as a shrub; snow does not whiten the ground or roofs; `near_left` and `near_right` actors render at the same depth as the other marks.

## Interiors (all 28 rooms), second pass the same day

`engine/src/history/RoomArt.tsx` rewritten. The old box did not share one vanishing point; the new one does (960, 390). Each room now takes a style row: floor (wood, tile, carpet, stage, checker, concrete, marble), wall (wainscot, wood panel, plain, studio, tile, stripe, block) and ceiling (cornice, strip lights, truss, beam, coffer). Side walls are a step darker than the back wall, with a skirting board, floor light and a perspective door. Every furniture piece is redrawn in two tones with a contact shadow; sink, stove and machine are now three different drawings. Recipes and marks are unchanged.

Proofs: `out/history_format/t06/claude/rooms_1.jpg`, `rooms_2.jpg` (640 px tiles), full frames at half size beside them.

Known weak points: rooms are still roomy for the furniture and actors (item sizes come from the recipes, not changed); newsroom and trading floor still share a layout; evening, night and state variants were not re-rendered.

## Palaces (`palace`, `palace_old`)

Both redrawn in `engine/src/history/Palaces.tsx`; the old drawings are removed from `ExteriorHeroes.tsx`. `palace` is a maintained baroque palace of about 1700 (domed centre, mansard roofs, horseshoe stair, parterre, fountain, gate piers in the front layer). `palace_old` is a worn town residence of about 1500 (stepped-gable hall, arcaded loggia with timber gallery, leaning stair tower, patched plaster, cobbled yard, well, hens, barrels in the front layer). Neither is a real building. Palettes `EXTERIOR_PALETTE.palace` and `.oldPalace`. All marks stand on the court or yard.

Proofs: `out/history_format/t07/claude/full_000.10.png`, `full_000.97.png`. Night, snow and motion not checked.

## The 23 first-draft exteriors, third pass the same day

All 23 were single silhouettes on a ground band. Each now has its own drawing:

- `engine/src/history/ExteriorKit.tsx`: shared pieces (tower with window grid and roof caps, house, tree in five kinds, lamp, car in six kinds, fence in five kinds, smoke, ground). Palette `EXTERIOR_PALETTE.town`.
- `engine/src/history/ExteriorScenes.tsx`: financial_district, skyline_day, skyline_night, suburb_street, main_street_small_town, rust_belt_factory (open and closed), protest_square, motorcade_road, embassy_gate.
- `engine/src/history/ExteriorCountry.tsx`: farm_field (green and dry), airport_apron, border_crossing, military_base, battlefield_open, trench_line, refugee_road, village_square, rally_stadium, bridge, oil_field, mine_entrance, desert, mountains_snow.
- `Exteriors.tsx` routes any key found in `SCENES` to its drawing and skips the old silhouette. Set keys, states, marks and warnings are unchanged. The `silhouette` and `detail` strings in `exteriorRecipes.ts` are now unused for these keys but left in place.

No words on any sign. War sets show objects and aftermath only. Several sets have a front-layer piece over the actors.

Proofs (640 px tiles): `out/history_format/t07/claude/city.jpg`, `country_1.jpg`, `country_2.jpg`.

Known weak points: only the day view was checked for all but skyline_night; snow only recolours the ground in some sets; the factory forecourt is empty; cars are small beside the actors; no 320 px tile check; ambient loops exist in most sets but were not counted per set. The 4 Codex-revised sets (capitol, harbour, mansion, courthouse) and parliament were not touched.

## Still open

Flags 7 of 40. T09 to T24. `npm run menu` and the props-hash check not rerun.

## Not touched (list below is from the first pass and is now out of date)

`palace` and `palace_old` (still rejected), the 23 first-draft exteriors, all 28 interiors (same box and camera in every room, items too small), flags (7 of 40).

## Checks

`npx tsc --noEmit -p .` clean. Tests run and passing: cast pack, stand-ins, crowds, actions, exteriors, interiors, props v2, prop usage, scale, mix, blocks. `npm run menu` and the `obama_bailout` props hash were not rerun (no fields changed). No MP4 rendered, no push.

## Fourth pass the same day: skies, weak points, parliament

- `engine/src/history/ExteriorSky.tsx`: every exterior has its own sky look (day colours, sun position and size, one of six cloud kinds, one of four horizon shapes, optional rays, dim sun or contrail). Dawn, dusk and night keep the look's layout with the time palette; bad weather swaps in a grey deck and hides the sun.
- Financial district: crossing removed, two larger cars. Cars enlarged in every set. Factory forecourt dressed (parking bays, cars, pallets, skip, truck).
- `parliament_square` redrawn (turreted front, centre tower, clock tower, railings, statue, paved square); old drawing no longer routed; land changed from water to street.
- Weather checked by eye on four sets only: suburb snow, main street rain at night, farm dusk, desert dawn (`out/history_format/t07/claude/weather.jpg`). The full matrix is Codex step J2-0.
- Still untouched: capitol, harbour, mansion, courthouse (Codex's revisions).
- Codex job 1 task files and reports deleted at the owner's request; new job in `codex/CODEX_JOB.md`.

## Fifth pass: capitol and port

- `engine/src/history/ExteriorCivic.tsx`: `capitol_dome` (colonnaded drum and ribbed dome, portico, pilastered wings, end pavilions, pool, flower beds) and `port_docks` (container ship, yellow gantry crane with a moving trolley and load, quay stacks, reach stacker, truck, far-shore cranes) redrawn and routed through `SCENES`. Proof: `out/history_format/t07/claude/civic.jpg`. Day view only.
- `executive_mansion` and `courthouse_steps` keep Codex's drawings on purpose: reviewed with the new skies (`civic_before.jpg`) and judged good enough. They are the only two sets still drawn in `ExteriorHeroes.tsx`; the capitol and harbour functions there are now unused.
