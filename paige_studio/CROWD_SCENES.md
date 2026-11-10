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
