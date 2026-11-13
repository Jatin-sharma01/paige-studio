# T09. Vehicles, animals and things that move

Read `paige_studio/codex/STANDARDS.md` first. Files: `props.tsx`, `Scene.tsx`. Existing: horse, dog, car, bus (13 Nov), the `move` field.

## Build (all with wheels/legs/propellers that turn, shadows, flip, front, `move`)
Vehicles: sedan, limousine, motorcade (3 cars + 2 motorbikes + flag car), police_car (light flash), ambulance, fire_truck, taxi, van_news (dish up), truck, tractor, bicycle, motorbike, bus (exists), tram, train_steam, train_modern, subway_car, ship_cargo, ship_liner, warship, submarine (periscope), canoe, rowing_boat, passenger_plane (take-off roll + lift), jet_fighter, bomber silhouette, helicopter (rotor spin), presidential_jet (generic), drone, rocket_launch, tank, armoured_car, jeep, cart_ox, chariot, stagecoach, wagon, sled, hot_air_balloon, steam_ship, rickshaw.
Animals: horse (exists, add gallop/walk/stand, rider), camel, elephant, donkey, ox, cow, sheep (flock of 12), pig, chicken, dog (exists, add run), cat, pigeon (flock), eagle, wolf, bear, lion, rat, fish_school, whale.
Moving things: conveyor with boxes, escalator, elevator doors, revolving door, curtain open/close, drawbridge, barrier arm, windmill, crane, pumpjack, flag on pole, clock hands, ticker tape, falling coins/bills, falling paper, snow, rain, smoke column, fire.

## Rules
- `move` extends to paths: `{"path": [[x,y],[x,y],...], "speed": 260, "ease": "linear|in|out"}`; vehicles bank with direction, face along path.
- `ride`: an actor sits in/on a vehicle or animal (horse, bike, car window, helicopter door) and moves with it.
- `fleet`: `{"kind": "tank", "count": 6, "layout": "column"}` auto-spaces.
- Sound cue names recorded per vehicle (engine, horn, siren, hooves, rotor) for T16.
- Keep silhouettes simple, outline 3 px, D2 detail.

## Acceptance
- Sheet of every vehicle and animal at 160 px. 6 motion strips (5 frames each at 0.2 s): car driving in, helicopter rotors, plane take-off, motorcade passing, sheep flock, falling bills.
- Motorcade hero still with a stand-in (T03) waving from a limo (use T02 head_of_state_modern if T03 is not done).
- Old `horse`, `dog`, `car`, `bus` still render as before.
