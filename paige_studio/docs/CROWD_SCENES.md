# Occupancy-aware queue — civic-queue

Five distinct original characters share one forward path to a service desk.
A small reservation planner compares body/shoe envelopes with the nearest
leader and delays the start of a complete planted journey when needed. A
waiting glance and distinct departure times make the change readable. It refuses
blocked layouts rather than forcing through contact. The two-lane civic-crossing
and the standing civic-gathering below remain available independently.

Source: actions/locomotion/queueReservations.ts and its test, and
scenes/documentary/CivicQueue.tsx under engine/src/original/. This is avoidance
within a reserved, authored lane; no general pathfinding, overtaking, moving
turns or physics/contact. The input lane is checked at 60Hz with clearance,
then the test checks resolved motion at 240Hz, including actual delayed starts,
blocked-route refusal, deterministic seeking, planted support and rest-to-rest.

Run `npm run animationpreview -- --recipe civic-queue` or add
`--cast-pair 2,0 --outfits traveler,laborer`. Both rendered. First pass repeated
faces; final staging assigns five distinct profiles, then was re-rendered and
visually checked. Clip package and real video-layer playback passed. 36 previews,
15 recipes and 22 animation test files. Shared suite 29/29 passed
(out/studio_checks/2026-11-10T22-55-42-299Z/report.json).

# Moving crowd checkpoint — civic-crossing

Added ten original actors on two depth-separated lanes. Each actor takes four planted steps from rest to rest; leader-first starts preserve spacing. Foreground placement was adjusted after the first render to avoid paired silhouettes overlapping at the terminal pose. This is fixed choreography, not reactive collision avoidance or a general pathfinding system. Cast/outfit pairs seed six recurring profiles. No turns, dialogue or verified period reconstruction.

Sources: actions/locomotion/crowdTraffic.ts (+240Hz tests), scenes/documentary/CivicTraffic.tsx and the shared journey.ts, under engine/src/original/. Recipe civic-crossing uses the standard animation workspace/draft/render/install/assign flow. No real episode assignment was made.

Commands: npm run animationpreview -- --recipe civic-crossing; npm run animationpreview -- --recipe civic-crossing --cast-pair 3,4 --outfits traveler,laborer. Package/playback: npm run animationpack -- out/motion_lab/original_character/recipe_civic_crossing.json then npm run animationplayback -- out/motion_lab/original_character/recipe_civic_crossing.package.json. Both passed. Nominal six-frame sheet, alternate wardrobe still and revised terminal still inspected under out/motion_lab/original_character/.25/25 shared checks passed: out/studio_checks/2026-11-10T21-58-09-516Z/report.json. A subsequent placement-only adjustment passed its dedicated test and was re-rendered. Inventory32previews/12recipes/18animation test files.

Next: curved routes, location arrival/contact, direction changes and reactive navigation. Those remain separate authored/tested systems; the standing gathering below is unchanged.

# Original standing crowd

Recipe: civic-gathering. Catalogue category: crowds, id civic-crowd.

An18-person standing ensemble in three depth rows, using our six original
profile looks, scaled proportions, existing continuous clothes and planted idle
feet. Independent deterministic clocks stagger quiet attention, explanation
gestures and occasional raised hands. Back-to-front rendering gives occlusion;
row-dependent profile ordering and offset blocking avoid identical neighbour
columns. The upper set leaves room for an authored explanation/overlay.

It is a generic illustration, visibly labelled. It does not depict an actual
meeting, protest, dialogue or historic crowd. No Noesis artwork/source assets.
Current figures repeat six looks; they are not18unique character designs.
No locomotion, route finding, avoidance, whole-body direction changes, chant
lip sync, physical crowd contacts or historically verified outfits are provided.

Choose An original standing crowd in Animations. The existing cast/clothing pair
seeds the ensemble; the first two designated actors use those cast indices and
the remaining profiles rotate across depth rows. Outfits alternate between the
two selected presets. Only wide framing is supported. Existing delay/speed,
durable draft, short-render, install and shot-assignment controls are reused.
The nominal action sample is six seconds plus its terminal frame; it does not
depict a complete crowd arriving/departing. Planner action=gather/setting=civic
can propose it only as illustration. Exact event evidence/period constraints
still block treating generic figures as a verified historical depiction.

```powershell
npm run animationcatalog -- --category crowds
npm run animationpreview -- --recipe civic-gathering
npm run animationpreview -- --recipe civic-gathering --cast-pair 4,2 --outfits laborer,traveler
npm run animationpack -- out/motion_lab/original_character/recipe_civic_gathering.json
npm run animationplayback -- out/motion_lab/original_character/recipe_civic_gathering.package.json
```

Source: engine/src/original/scenes/documentary/CivicCrowd.tsx;
engine/src/original/actions/performance/crowd.ts and its co-located test.
Tests sample12seconds at240Hz for deterministic/continuous gestures and arm
reach, depth ordering and bounds. Standing support uses the existing idle rig.
Rendered nominal and alternate wardrobe/cast previews; inspected a six-frame
sheet and wardrobe still. First render showed repeated profile columns; revised
blocking/profile sequencing and rerendered. Source label moved right and widened
to avoid chapter-tag space and text overflow. Actual Episode->FullLayout->VideoLayer
playback fixture passed. No real episode installed/assigned/edited during this
studio-first package. Browser authoring UI QA remains unavailable.
