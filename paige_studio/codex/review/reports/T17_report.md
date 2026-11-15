TASK: T17
COMMIT: see git log, "T17: ambient motion and light"
FILES CHANGED: new engine/src/history/Ambient.tsx; edited theme.ts (LIGHT, AMBIENT, P.sky.golden), roomRecipes.ts, exteriorRecipes.ts, RoomArt.tsx, Exteriors.tsx, ExteriorSky.tsx, ExteriorKit.tsx (SnowContext, tree caps), ExteriorCivic.tsx, ExteriorHeroes.tsx, Palaces.tsx; cli/historyGoldenManifest.ts; ENGINE_MENU.md, engine/schema/beatsheet.schema.json; ZIRO_STYLE_BIBLE.md section 18; codex/review/QUEUE.md; new engine/previews/history_ambient.test.ts, history_t17_render.ts, history_t17_sheets.py; 9 golden PNGs re-captured, 31 added, manifest. No dependency added. Scene.tsx not touched.
WHAT NOW EXISTS:
- Loops (all 8 s period, deterministic): rooms light_shafts, ceiling_fan, curtain_sway; exteriors sun_glints, leaf_fall, jet_pass, air_motes. Existing loops are registered as base: dust_motes, screen_glow, clock_hands, flag_ripple, camera_light, conveyor_belt, machine_gears, stove_steam (rooms); birds_crossing, cloud_drift, sun_rays, contrail (exteriors).
- Field `set.ambient`: auto (default, only enough new loops to reach 2), full, off. Rooms and exteriors.
- Light: rooms `light` adds dawn, golden, overcast, lamplit (wash, window floor patches, warm pools); exteriors `time` adds golden. theme.ts LIGHT holds direction, colour, strength for all seven.
- Snow: lawn beds white (Capitol, Palace, mansion verges), every Tree (round, pine, bare) has a white cap via SnowContext.
- Warnings in npm run beats for bad set.light, set.ambient (room and exterior).
COMMANDS RUN: tsc clean; engine/previews/*.test.ts 63 pass (1 new file); npm run golden 1204 passed + 9 failed (all exteriors_snow), baseline re-captured, then 1244/1244 pass (31 new fixtures); beats obama_bailout props SHA-256 66915bf4...d41d282 unchanged; npm run menu, schema.
STILLS: out/history_format/T17/overview.jpg, sheet_light.jpg, sheet_ambient_strips.jpg (8 sets x 6 frames at 0.5 s, metric printed per row), heroes/hero_oval_golden.png, hero_tv_lamplit.png, hero_capitol_golden.png, snow/m.jpg (all 31 exteriors in snow).
SELF-CHECK:
- Light model per set: PARTLY. Wash, floor patches, pools and exterior golden done; "one-step shade on the shadow side of actors" not done.
- Ambient library: PARTLY. 7 new loops plus the registered old ones; not built: rain/snow (already exist), steam, fire, windmill, crane, water ripples, banner sway, traffic lights, hair/cloth lag.
- Foreground plane and depthFade: NOT DONE. Performance timing: NOT DONE.
- Strips for 8 sets with diff metric: PASS. Metric = mean grey-level change per second between frames 0.5 s apart; threshold 0.3 chosen; measured 0.46 (financial_district) to 2.51 (rally_stadium).
- Before/after light on and off for 6 sets: PARTLY (light settings shown on 2 sets, ambient pairs on 6; no off/on pairs).
- Unit test every set kind has 2 loops: PASS (28 rooms, 31 exteriors). Legacy Sets.tsx kinds (exterior, sea, interior) not registered.
- Snow lawns and tree caps: PASS (9 goldens changed). Cars: the cap filter only sees edges against open sky, cars sit on opaque ground, so none are capped (checked suburb, financial).
- Right-edge 1 px line: NOT FIXED. Measured at max push with `to` near the right edge: a 1 px ink column at x 1919 in 13 exteriors (embassy_gate, port_docks, financial_district and others, and left edge in 4). Cause is outlines of set shapes that end exactly at x 1920 (stroke centred on the frame edge); not an unfilled gap. Fix needs a 4 px overscan in Scene.tsx or art that runs past the frame; left alone.
SMALL-SIZE CHECK: shafts (opacity 0.06), sun glints and air motes are hard to see at 320 px; fan and leaves read.
NOT DONE / UNSURE: 9 snow goldens changed; other goldens passed within threshold but sets with fewer than 2 old loops now carry a faint new loop (shafts etc.) so they are not pixel-identical at frame 30. Frame 0 of ambient loops is not blank. Jet crossing is behind buildings only.
ENGINE REQUESTS: camera overscan; per-set loop list in the beat sheet.

FOLLOW-UP (review, commit "T17: set-fitting loops, more loops, frame overscan"):
- Overscan: Scene.tsx draws the art 0.42% larger (about 4 px a side) only while a shot has `camera`; at rest nothing changes. Edge scan at max push on all 31 exteriors: 13 sets with a 1 px ink column before, 0 after. Goldens changed: camera.push_last, pull_last, push_to_last (re-captured).
- Allowed-sets rule: each new loop has a rule (ROOM_RULES, EXTERIOR_RULES in Ambient.tsx) and `auto`/`full` pick only from allowed loops. Ceiling fan only in diner, classroom, kitchen_table, factory_floor, hospital_ward, airport_lounge, polling_place, living_room_tv (none in oval_office, tv_studio). Jet only on the modern list (not castle, palaces, trench, battlefield, village, refugee road, airport which has a contrail). Light shafts and curtain sway only in rooms with a window. Leaf fall only on sets that draw trees. Fallbacks everywhere: dust, and a slow soft `lamp_breath` (ceiling light pulse, 5% a cycle).
- New loops: banner_sway (rooms that draw a banner: campaign_hq), drape_sway (rooms that draw a curtain piece: supreme_bench, debate_stage, hospital_ward), lamp_glow (rooms with pendant or spot lamps: diner, debate_stage, tv_studio, trading_floor), lamp_breath (all rooms, last choice).
- Skipped, because the item is already animated or not drawn: steam (stove already steams, factory smoke already rises), fire/flame (castle torches and the oil flare already flicker, no static fire), water ripples (capitol pool, palace fountain, castle moat, rivers already ripple), windmill (farm wind pump already turns), crane (port gantry trolley and beacon already move), traffic lights (no set draws one), flag sway (flags already wave).
- Golden: 9 changed (3 camera, 6 T17 ambient.full fixtures whose loops changed under the new rule), 8 added, 1252 total, 1252 pass. All other old goldens unchanged within threshold.
- Strip metric (mean grey change per second): 0.07 (courtroom, only the soft lamp breath) to 1.65 (diner); the earlier 0.3 threshold is not met by rooms that only carry the deliberately soft loop.

FOLLOW-UP 2 (commit "T17: actor shade, foreground plane, depth fade"):
- Actor shade: DONE, opt-in (shot field actorShade, default off). Flat clipped darker copy on the shadow side from LIGHT dir and strength; acting actors (with actions) not shaded.
- Foreground plane and depthFade: DONE, opt-in (shot fields foreground, depthFade, default off/empty). Four dark two-tone pieces; veil colours DEPTH in theme.ts. No parallax.
- Hair/cloth lag: SKIPPED, not cheap (every look is a separate rig and the pose ease is per limb).
- Light off/on pairs for 6 sets: DONE (4 rooms lightsOff, 2 exteriors night), sheet out/history_format/T17b/overview.jpg.
- Courtroom and supreme_bench: new ambient:"full" loops scales_sway, jury_breath, chair_sway (default pick unchanged).
- Golden: 0 changed, 15 added, 1300 total. Performance timing still not measured.
