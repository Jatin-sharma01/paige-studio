# Supported original posture actions

Read the current ANIMATION_HANDOFF.md and UNATTENDED_WORK.md first.

Two six-second recipes lower, hold, then recover: civic-seated-rest and civic-kneel.
They use the existing original profile character, separate foot swing windows,
planted support, and optional body lean. The resting pose is not an abruptly
swapped standing sprite. SideBench is our own vector art.

Source: engine/src/original/actions/performance/postureTransition.ts and its
test; scenes/documentary/CivicPosture.tsx; props/furniture/SideBench.tsx.
Recipe controls use library/original/recipes.ts and the normal animation
draft/render/install/assign path. No project was assigned either new action.

Run from paige_studio:

```powershell
npm run animationpreview -- --recipe civic-seated-rest
npm run animationpreview -- --recipe civic-kneel
npm run animationpreview -- --recipe civic-seated-rest --cast-pair 4,2
npm run animationpreview -- --recipe civic-kneel --cast-pair 2,0 --outfits traveler,original
npm run animationpack -- out/motion_lab/original_character/recipe_civic_seated_rest.json
npm run animationplayback -- out/motion_lab/original_character/recipe_civic_seated_rest.package.json
```

Rendered nominal contact sheets and alternate wardrobe stills were visually
inspected. The seated export also passed package validation and actual episode
video-layer playback. out/studio_checks/2026-11-10T21-48-10-764Z/report.json has
25/25 successful checks, including the short renderer proof. Numerical tests
sample240Hz for fixed leg lengths/reach, foot planting, continuous motion,
floor clearance and bench-bone clearance. They complement visual review rather
than proving every costume looks correct.

Seating requires the laborer work shirt: long coats need separately authored
seated drape and are rejected. Both actions require wide profile framing and
have no held props, cloth simulation, floor pickup, reactive balance or whole
body turns. Kneeling is an illustrative generic action, not verified depiction
of a historical event or period costume. Old actions default to zero added lean.

Next: more authored seated garments, hand support/contact, and true direction
transitions; never remove these guards just to expose unsupported combinations.
