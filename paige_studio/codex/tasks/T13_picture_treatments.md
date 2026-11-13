# T13. Real picture treatments (photos, paintings, clips, documents)

Read `paige_studio/codex/STANDARDS.md` first. Files: `Studio.tsx` (exhibits `image`, `images`, `newspaper`, `tv`), `Card.tsx`, `Player.tsx`.

## Goal
Real public-domain pictures should never look pasted on. Each is dressed to the video's look.

## Build
1. **Full-frame R01**: slow push-in (1 to 2.5%/s), optional pan only along the image's own long edge max 1%/s, vignette, subtle paper/film grain (per-frame seeded, light), duotone options (`sepia`, `ink`, `none`), caption chip with credit line (`credit` field, always shown if given), date tag.
2. **Framed in studio**: polaroid, framed painting (gilt, simple), passport photo, pinned photo with tape on corkboard, film still with perforations, wanted-poster, id-badge, museum label, photo stack (3 to 6 fan out in sequence), contact sheet (grid of 6 with one circled), side-by-side compare with divider, before/after wipe, split portrait.
3. **Image + overlay**: arrows, circles, magnifier (zoomed inset), highlight box, blur-out box (privacy/redaction), label pins, crop-in on a region (`focus: [x,y,w,h]` push-in to region), cut-out portrait (rect or ellipse crop) on map or scene.
4. **Clip support (video file as exhibit)**: `{"kind": "clip", "file": "...", "from": 12.5, "to": 18, "volume": 0}` with the same frames, only for real public-domain footage; mute by default; sound only if the beat sheet says.
5. **Still image handling**: auto-fit to aspect (cover/contain with soft backdrop), min-resolution warning (below 1280 px wide for full-frame), duplicate-picture check (B02: no picture twice anywhere) wired into `npm run beats`.
6. **Credits**: `credits.json` collected per episode (file, source, licence) for the upload description.

## Acceptance
- Sheet: 24 treatments with sample pictures from `projects/obama_bailout/assets` (copy by path, do not move).
- Hero stills: corkboard, magnifier, before/after, clip frame with wipe.
- B02 test: planted duplicate warns; low-res warns.
- No change to existing exhibit fields (aliases kept).
