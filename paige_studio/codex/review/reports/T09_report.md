TASK: T09 (built by Claude, 14 Nov 2026)
COMMIT: not committed yet
FILES CHANGED: new `engine/src/history/MoverKit.tsx`, `Animals.tsx`, `Vehicles.tsx`, `Things.tsx`, `Movers.tsx`; new `engine/previews/history_movers.tsx`, `history_movers.test.ts`; edited `Scene.tsx` (mover branch in `drawProps`, new prop fields), `theme.ts` (`MOVER` palette), `ZIRO_STYLE_BIBLE.md` (section 18 paragraph), `codex/review/QUEUE.md`. `props.tsx` not touched.

WHAT NOW EXISTS (76 movers, all in `MOVERS`):
- Vehicles (40): sedan, limousine, motorcade, police_car, ambulance, fire_truck, taxi, van_news, truck, tractor, bicycle, motorbike, tram, train_steam, train_modern, subway_car, jeep, armoured_car, tank, rickshaw, cart_ox, chariot, stagecoach, wagon, sled, ship_cargo, ship_liner, warship, submarine, canoe, rowing_boat, steam_ship, passenger_plane, presidential_jet, jet_fighter, bomber, helicopter, drone_flying, rocket_launch, hot_air_balloon.
- Animals (18): riding_horse, donkey, camel, elephant, ox, cow, sheep, pig, chicken, cat, pigeon, eagle, wolf, bear, lion, rat, fish_school, whale.
- Moving things (18): conveyor, escalator, elevator_doors, revolving_door, curtain, drawbridge, barrier_arm, windmill, crane, pumpjack, flag_pole, wall_clock, ticker_tape, falling_coins, falling_bills, falling_paper, smoke_column, fire.
- Scene prop fields: `move.path`, `move.ease`, `rider`, `fleet`, `gait`, `act`, `colour`. Helpers `moveAt`, `fleetOffsets`, `actAt`, `MOVER_SOUND`.

COMMANDS RUN:
- `npx --no-install tsc --noEmit -p .`: clean.
- `npx tsx --test engine/previews/history_movers.test.ts`: 7 pass.
- history tests exteriors, interiors, actions, crowds, standins, cast_pack, props_v2, prop_usage, scale, mix, blocks: all pass.
- Not run: `npm run menu`, `npm run beats -- obama_bailout` hash (Codex job 2 is working in those files).

STILLS (`out/history_format/t09/`): `all_160.jpg` (every mover at 160 px), `sheet_1.jpg` to `sheet_7.jpg` (320 px tiles), `riders.jpg`, `motion_strips.jpg` (six strips, 5 frames at 0.2 s), `hero_motorcade.png`, `hero_farm.png`, `hero_castle.png`.

SELF-CHECK:
- Sheet of every vehicle and animal at 160 px: PASS.
- Six motion strips: PASS.
- Motorcade hero with a figure waving from a limo: PASS, using `pack:head_of_state_modern` (not a named stand-in).
- Old horse, dog, car, bus render as before: PASS by construction (non-mover props keep the old code path; a test forbids name clashes). Not compared pixel by pixel.
- `move` paths, bank and face along path: PASS (tilt capped at 28 degrees).
- `ride`: PARTLY. Done as a `rider` field on the prop, not as a scene actor: the rider cannot walk up and mount, and cannot speak with mouth sync.
- `fleet`: PASS (column, row, wedge, flock; capped at 40).
- Sound cue names: PASS (`MOVER_SOUND`); nothing plays yet (T16).
- Turning wheels, legs, propellers, shadows, flip: PASS. `front` works as for props.

SMALL-SIZE CHECK: at 160 px the motorcade is five specks (it is 1560 px wide by design); pigeon, rat and the falling things are faint; the rocket tile shows it mid-launch, so it is cropped.

NOT DONE / UNSURE:
- Spec items left out: dog run (old dog only trots), snow and rain as movers (the sets already have weather), a puller for the rickshaw.
- The validator and menu do not know mover names yet: `cli/historySchema.ts` lists only `PROPS`, so a beat sheet using a mover may be flagged as an unknown prop. Codex step: add `Object.keys(MOVERS)` to the prop library and to the menu and golden-stills lists.
- Riders of open vehicles stand, they do not sit. The walking horse's far legs hide behind the near ones when it stands.
- Night and weather tint were not checked on movers. Ships have no set to float in beyond the old `sea` set.
- Not owner-approved.

ENGINE REQUESTS: a shared "seated" pose that fits a saddle or a car seat; scene actors able to board a mover.
