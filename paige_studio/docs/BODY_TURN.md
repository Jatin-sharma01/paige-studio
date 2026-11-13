# Original planted body turn

civic-turn is a six-second, wide-only original recipe. One modern clothed
performer takes four alternating steps through front, profile and rear, with a
short side hold and a held terminal pose. This is a new full-body half-turn,
separate from the old rear-walk/head-attention studies. No imported art.

Source: engine/src/original/actions/locomotion/turnInPlace.ts (+240Hz test),
characters/TurningCharacter.tsx, scenes/documentary/CivicTurn.tsx and
scenes/studies/TurnProof.tsx. Stable world foot positions/orientations outside
swing; leg reach and floor planes checked. New coat planes show two front
lapels only in front/three-quarter views, one narrow side edge in profile, and
back seam/vent in rear. Sleeves use one closed cloth path with matching clipped
details. Initial squared shoulders, narrow feet and duplicate collar patch were
corrected after rendered inspection. The approved profile rig is unchanged.

Run from paige_studio:

```powershell
npm run animationpreview -- --body-turn
npm run animationpreview -- --recipe civic-turn --cast-pair 3,4
npm run animationpack -- out/motion_lab/original_character/recipe_civic_turn_cast3-4.json
npm run animationplayback -- out/motion_lab/original_character/recipe_civic_turn_cast3-4.package.json
```

First command renders three body/coat silhouettes. Alternate beard/glasses cast
renders and packages through the real Episode video layer. The revised direction
sheet and final collar close-up were inspected.29/29 consolidated checks pass
(out/studio_checks/2026-11-10T22-29-23-980Z/report.json); the final collar-only
adjustment was re-rendered and inspected afterward. Inventory34previews/13recipes/
20animation test files. Modern original coats only, including alternate cast;
no period garments, walking turns, holding/contact, reactive collision avoidance
or full cloth simulation. No real episode assignments made.
