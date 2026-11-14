TASK: J3-6
COMMIT: local commit identified by subject `J3-6: Drive history sound slots from one cue table` on paige.
FILES CHANGED: engine/src/history/sound.ts, agents/sound/history_sfx.py, agents/sound/history_slots.py, engine/previews/history_sound.test.ts, engine/previews/history_sound_test.py, codex/review/QUEUE.md, this report.
WHAT NOW EXISTS: TypeScript cue registry and JSON exporter, owner-file routing in the Python planner and slot mixer. No dependencies added. Running history_sfx.py now writes a planning report only. Use history_slots.py PROJECT --config FILE --mix for a listening mix under out/.
COMMANDS RUN:
- npx tsc --noEmit -p . passed.
- npx tsx --test engine/previews/history_sound.test.ts passed both tests.
- python engine/previews/history_sound_test.py passed.
- node --import tsx engine/src/history/sound.ts exported out/history_format/sound/cue_table.json.
- python agents/sound/history_sfx.py obama_bailout planned zero effects from 511 cues.
- npm run beats -- obama_bailout before and after produced SHA-256 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282.
- git status --short for WAV, MP3 and OGG paths showed no entries.
STILLS: None. Sound routing only.
SELF-CHECK: PASS for mover and transition coverage, banned sounds, null defaults, Python checks and no new audio files.
SMALL-SIZE CHECK: No visual changes.

Full cue table. The middle column identifies the owner slot consulted when configured.

| Cue | Owner slot | Default |
|---|---|---|
| act | — | null |
| barrier | — | null |
| bell | — | null |
| bleat | — | null |
| bray | — | null |
| bump | — | null |
| burner | — | null |
| card_pop | pop | null |
| chain | — | null |
| cheer | crowd_cheer | null |
| cluck | — | null |
| coins | coins | null |
| conveyor | — | null |
| coo | — | null |
| crane_motor | — | null |
| creak | — | null |
| curtain | — | null |
| cut | — | null |
| door_swish | — | null |
| doors | door | null |
| drone_buzz | — | null |
| eagle_cry | — | null |
| elevator_ding | — | null |
| engine | engine | null |
| escalator | — | null |
| event | — | null |
| fade | — | null |
| fire | fire | null |
| fire_low | fire | null |
| flag_flap | — | null |
| flash | — | null |
| game_blip | — | null |
| growl | — | null |
| grunt | — | null |
| heavy_steps | footsteps | null |
| hooves | hooves | null |
| horn | horn | null |
| howl | — | null |
| iris | — | null |
| jet | — | null |
| jet_fast | — | null |
| low | — | null |
| match_cut | — | null |
| meow | — | null |
| moo | — | null |
| neigh | — | null |
| oars | — | null |
| paddle | — | null |
| paper_flutter | paper_shuffle | null |
| pop | pop | null |
| propellers | — | null |
| pump | — | null |
| rails | — | null |
| reveal | — | null |
| roar | — | null |
| rocket | — | null |
| rotor | rotor | null |
| route | — | null |
| scroll | page | null |
| scroll_wipe | page | null |
| ship_horn | — | null |
| siren | siren | null |
| slam | — | null |
| slam_text | — | null |
| sleigh_bells | — | null |
| soft_steps | footsteps | null |
| sonar | — | null |
| spotlight | — | null |
| squeak | — | null |
| stamp | — | null |
| steam | — | null |
| thud | — | null |
| tick | clock_tick | null |
| tracks | — | null |
| tram_bell | — | null |
| trumpet | — | null |
| type | — | null |
| water | — | null |
| whale_song | — | null |
| wheels | — | null |
| whip | whoosh | null |
| whistle | — | null |
| wind | wind | null |
| wings | — | null |
| wood_thud | — | null |

Empty default slots: pop, whoosh, page, pen, gavel, footsteps, crowd_cheer, crowd_boo, phone_ring, keyboard, camera_flash, coins, cash_register, engine, horn, siren, rotor, hooves, rain, wind, fire, clock_tick, typing, paper_shuffle, door, applause, murmur.
NOT DONE / UNSURE: No listening assessment. Mover names can route explicit sound cues. The beat compiler emits generic cues for scene props and does not select a mover sound or its timing.
ENGINE REQUESTS: Owner input on suitable slots if sound is wanted for these unmatched cues: barrier, bell, bleat, bray, burner, chain, cluck, conveyor, coo, crane_motor, creak, curtain, door_swish, drone_buzz, eagle_cry, elevator_ding, escalator, event, flag_flap, flash, growl, grunt, howl, iris, jet, jet_fast, low, meow, moo, neigh, oars, paddle, propellers, pump, rails, reveal, roar, rocket, ship_horn, sleigh_bells, sonar, spotlight, squeak, steam, tracks, tram_bell, trumpet, water, whale_song, wheels, whistle, wings.
DRAWING REQUESTS (not done): None.
