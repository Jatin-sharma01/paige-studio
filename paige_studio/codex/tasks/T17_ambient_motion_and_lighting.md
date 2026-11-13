# T17. Ambient motion and lighting pass (the "breathing" quality)

Read `paige_studio/codex/STANDARDS.md` first. Run after T06 to T09. Files: `Sets.tsx`, `Places.tsx`, `Scene.tsx`, `Cast.tsx`, `theme.ts`.

## Goal
No held shot is dead. This is what makes it look better than the reference's flat scenes.

## Build
1. **Light model per set**: `theme.ts` gets a light object (direction, colour, strength). Actors and props pick up a one-step shade on the shadow side and a soft contact shadow; windows throw a light patch on the floor; night scenes use warm pools (lamp, screen) and cool fill. No gradients except sky and pools.
2. **Ambient library** (each loop seamless, seeded phase): cloud drift, sun glint, flag ripple, smoke rise, steam, rain, snow, falling leaves, birds crossing, dust motes in light shafts, screen flicker, ticker scroll, clock hands, ceiling fan, candle flame, fire, traffic lights, passing cars far away, crane arm, windmill, water ripples, hanging banner sway, curtains, hair/cloth secondary motion (1 to 2 px lag) on long coats, robes and ties.
3. **Camera-ready foreground plane**: any set accepts `foreground: [...]` items (plant, chair back, microphone, railing, camera operator silhouette) cropped by the frame, lower detail, darker.
4. **Depth tone**: backdrop contrast is lowered by 12 to 20% versus actors by an automatic `depthFade` applied in set drawing; do not hand-tune per set.
5. **Performance**: keep still render under 2 s per frame at 1080p for 40 actors; report timing with and without the pass.

## Acceptance
- Strips of 6 frames at 0.5 s for 8 sets proving motion (diff metric listed: mean pixel change per second between frames, must be above a threshold you pick and state).
- Before/after stills of 6 sets with the light model on and off.
- A unit test measures that every set kind has at least 2 ambient loops registered.
