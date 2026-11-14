TASK: J2-0
COMMIT: this J2-0 commit (git log -1 --format=%H --grep="^J2-0:")
FILES CHANGED: ENGINE_MENU.md; engine/previews/history_exteriors.golden.json; engine/previews/history_proofs*; engine/previews/history_bad_marks.json; codex/review/QUEUE.md; this report.
WHAT NOW EXISTS:
- 828 full-resolution stills: 89 cast-pack roles x 3, 40 stand-ins x 3 age presets, 28 rooms x 7 light/state variants plus t=3, 31 exteriors x 6 conditions plus t=3.
- Labelled 320px-wide tiles; complete per-condition sheets; full-size frames serve as hero stills.
- Pixel-diff regions and actor-mark pixel/geometry evidence, plus a machine-readable warning list for J2-1.
COMMANDS RUN:
- npm run menu: 64 source types, 41 legacy cast, 195 props, 389 labelled fixtures; no parse warnings.
- npm run beats -- obama_bailout: success before and after; SHA-256 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282.
- npx tsx engine/previews/history_proofs_render.ts: 828 stills, no video.
- npx tsx engine/previews/history_proofs_marks.tsx: all 59 named sets sampled; no live silhouette/detail keys.
- python engine/previews/history_proofs_analyse.py: sheets, RGB samples, region counts.
- npx tsc --noEmit -p .: clean.
STILLS:
- [ actor_marks.jpg ](../../../out/history_format/proofs_2026-11/actor_marks.jpg)
- [ cast_alternate.jpg ](../../../out/history_format/proofs_2026-11/cast_alternate.jpg)
- [ cast_base.jpg ](../../../out/history_format/proofs_2026-11/cast_base.jpg)
- [ cast_female.jpg ](../../../out/history_format/proofs_2026-11/cast_female.jpg)
- [ exteriors_day.jpg ](../../../out/history_format/proofs_2026-11/exteriors_day.jpg)
- [ exteriors_dusk.jpg ](../../../out/history_format/proofs_2026-11/exteriors_dusk.jpg)
- [ exteriors_fog.jpg ](../../../out/history_format/proofs_2026-11/exteriors_fog.jpg)
- [ exteriors_night.jpg ](../../../out/history_format/proofs_2026-11/exteriors_night.jpg)
- [ exteriors_rain.jpg ](../../../out/history_format/proofs_2026-11/exteriors_rain.jpg)
- [ exteriors_snow.jpg ](../../../out/history_format/proofs_2026-11/exteriors_snow.jpg)
- [ interiors_banner.jpg ](../../../out/history_format/proofs_2026-11/interiors_banner.jpg)
- [ interiors_day.jpg ](../../../out/history_format/proofs_2026-11/interiors_day.jpg)
- [ interiors_doorOpen.jpg ](../../../out/history_format/proofs_2026-11/interiors_doorOpen.jpg)
- [ interiors_evening.jpg ](../../../out/history_format/proofs_2026-11/interiors_evening.jpg)
- [ interiors_lightsOff.jpg ](../../../out/history_format/proofs_2026-11/interiors_lightsOff.jpg)
- [ interiors_night.jpg ](../../../out/history_format/proofs_2026-11/interiors_night.jpg)
- [ interiors_papers.jpg ](../../../out/history_format/proofs_2026-11/interiors_papers.jpg)
- [ motion_regions.jpg ](../../../out/history_format/proofs_2026-11/motion_regions.jpg)
- [ standins_30.jpg ](../../../out/history_format/proofs_2026-11/standins_30.jpg)
- [ standins_45.jpg ](../../../out/history_format/proofs_2026-11/standins_45.jpg)
- [ standins_60.jpg ](../../../out/history_format/proofs_2026-11/standins_60.jpg)
- Heroes (1920x1080): ../../../out/history_format/proofs_2026-11/interiors_day/oval_office.png; ../../../out/history_format/proofs_2026-11/exteriors_day/castle.png; ../../../out/history_format/proofs_2026-11/exteriors_night/palace.png.
SELF-CHECK:
1 PASS menu regenerated.
2 PASS props baseline recorded and unchanged.
3 PASS full cast/interior/exterior matrix generated (including exactly 155 requested non-day exterior stills).
4 PASS six added variants documented in exterior golden manifest.
5 PASS measured all 59 t=1/t=3 pairs; no set has fewer than 2 detected pixel regions. Method: RGB max-channel difference >8, 12px dilation, 4-connected components, discard components with <12 changed pixels. Counts are spatial regions, NOT proof of two independent ambient loops: dust particles/cloud fragments can split one loop into several regions. Full bounds and pixel counts: ../../../out/history_format/proofs_2026-11/motion.json.
6 PASS zero keys use silhouette/detail now: all route to SCENES or explicit architectures. Job wording predates the final civic redraw. Strings retained.
7 PARTLY all marks sampled with RGB plus underlying SVG shape; furniture collisions listed below. Standard front-facing adult at scale .95, default pose, no action/back placement. Actual standing ground is 930 indoors / 900 outdoors; seated ground is declared ground minus 96. Shoe sole sample is ground + .7125. No water or wall collision identified in these sample points; capitol center sits on pool rim, desert right on a rock. Arbitrary actor sizes, facing, actions and full shoe footprint can differ; this is not a universal collision proof.
SMALL-SIZE CHECK: cast labels embedded in source frames are small; separate sheet labels added. Fine medals, badges, shoe details and mark labels need full-size inspection. Snow sheet includes falling snow but several buildings/grounds retain day colours. No visual approval asserted.
NOT DONE / UNSURE: no new dependencies installed (uses existing Pillow, NumPy, SciPy, Remotion and Puppeteer). Stand-in appearance remains [VERIFY]. Pixel regions do not establish semantic motion-loop independence. Existing unrelated changes were left untouched. Owner authorized continuing J2-1 through J2-6 without intermediate review, overriding one-step-per-chat only.
ENGINE REQUESTS:
- Scene.tsx ignores markGround for standing actors: near_left/near_right have declared y=1000 but render at y=900. Fix belongs to Claude.
- Review the following furniture-overlap marks, especially seated marks (the background furniture may be intentional staging, but soles lie over furniture pixels).
- cabinet_room: seat_1 (chair), seat_2 (chair), seat_3 (conference), seat_4 (conference), seat_5 (conference), seat_6 (conference), seat_7 (conference), seat_8 (conference), seat_9 (conference), seat_10 (chair), seat_11 (chair)
- legislature_chamber: seat_1 (bench), seat_2 (arcdesk), seat_3 (arcdesk), seat_4 (bench)
- parliament_benches: seat_2 (bench), seat_3 (bench), seat_4 (bench), seat_5 (bench), seat_6 (bench), seat_7 (bench)
- hearing_room: seat_1 (chair), seat_2 (desk), seat_3 (desk), seat_4 (desk), seat_5 (desk), seat_6 (chair)
- courtroom: seat_1 (desk)
- supreme_bench: seat_1 (curtain), seat_2 (arcdesk), seat_3 (arcdesk), seat_4 (arcdesk), seat_5 (arcdesk), seat_6 (arcdesk), seat_7 (arcdesk), seat_8 (curtain), seat_9 (chair)
- press_briefing_room: seat_1 (chair), seat_2 (panel), seat_3 (panel), seat_4 (panel), seat_5 (chair), seat_6 (camera)
- boardroom: seat_1 (chair), seat_2 (conference), seat_3 (conference), seat_4 (laptop), seat_5 (conference), seat_6 (conference), seat_7 (chair), seat_8 (chair)
- prison_cell: seat_1 (bed)
- hospital_ward: seat_1 (bed), seat_2 (bed)
- factory_floor: lectern (conveyor), witness (conveyor)
- living_room_tv: seat_1 (sofa)
- diner: seat_1 (booth), seat_2 (booth), seat_3 (booth)
- airport_lounge: seat_1 (bench), seat_2 (bench), seat_3 (bench)

Motion region counts:

- oval_office: 4
- cabinet_room: 7
- legislature_chamber: 5
- parliament_benches: 3
- senate_floor: 6
- hearing_room: 5
- courtroom: 5
- supreme_bench: 4
- press_briefing_room: 6
- debate_stage: 5
- tv_studio: 5
- newsroom: 6
- campaign_hq: 4
- polling_place: 4
- war_room: 5
- boardroom: 5
- trading_floor: 6
- bank_lobby: 4
- bank_vault: 5
- central_bank_hall: 4
- prison_cell: 5
- hospital_ward: 4
- factory_floor: 30
- kitchen_table: 4
- living_room_tv: 6
- diner: 4
- classroom: 3
- airport_lounge: 5
- capitol_dome: 14
- executive_mansion: 6
- courthouse_steps: 7
- palace: 12
- parliament_square: 16
- financial_district: 7
- skyline_day: 29
- skyline_night: 30
- suburb_street: 10
- main_street_small_town: 17
- rust_belt_factory: 10
- farm_field: 9
- port_docks: 11
- airport_apron: 8
- border_crossing: 5
- embassy_gate: 6
- military_base: 7
- battlefield_open: 8
- trench_line: 8
- refugee_road: 10
- village_square: 9
- protest_square: 9
- rally_stadium: 103
- motorcade_road: 36
- bridge: 41
- oil_field: 9
- mine_entrance: 13
- desert: 12
- mountains_snow: 77
- palace_old: 13
- castle: 31

DRAWING PROBLEMS SEEN (not fixed): 63 marks overlap furniture in the standard-adult sample; see actor_marks.jpg and mark_samples.json. Capitol center: pool rim; desert right: rock. Snow remains falling flakes without white roofs/ground in some sets (exteriors_snow.jpg). No art modified or signed off.
