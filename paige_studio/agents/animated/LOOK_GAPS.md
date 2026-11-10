# Look gaps: our Shorts against Rick's (3 Nov 2026)

The full benchmark (every number for Rick and for each of our Shorts, plus the tools to re-measure) is in `RICK_BENCHMARK.md`.

Measured with `scripts/measure.py` and `scripts/short_qa.py`. Two references:

- The reference repo's 38 frames of Rick's older Shorts.
- His newest Short, "Why Perfect Railroads Don't Work" (65 s, about 13 million views in a day, given by the owner). A private copy is in `animated/reference/rick_new/` (not committed, never published).

The newest Short is the target. It corrects one thing the older frames suggested: his look is not dark. The newest one is bright midday sun.

## Numbers

| Measure | Short 3 | Rick, older frames | Rick, newest Short |
|---|---|---|---|
| Median brightness | 0.51 | 0.32 | 0.49 |
| Fine detail | 6.7% | 7.0% | **11.3%** |
| Colour strength (p90 chroma) | 51 | 45 | 52 |
| Frame-to-frame change, median | **2.9** | | **11.2** |
| Frames that change a lot (over 8) | 20% | | 63% |
| Hard cuts | a few dissolves | | none found |

Brightness and colour are already close. The gaps are motion and detail.

## Gaps, biggest first

1. **Motion.** His picture changes about four times as much per frame as ours. The camera is almost never still: it flies along the rails, sweeps over the canyon, rushes up to a face, pulls back to show the whole bridge. Ours drifts slowly in front of a stage.
2. **Camera position and lens.** His camera sits at ground level beside the rails, or on the gravel, with a very wide lens, so near things are huge and lines rush away to the horizon. He also goes straight to big close-ups: a face filling half the frame. Ours is at eye level, straight on, at a middle distance.
3. **Detail and scale.** About 11% fine detail against our 7%: gravel, rock layers, plank grain, iron girders. His places are big (a canyon, an iron bridge, a glass-roofed station with a clock tower), and the camera travels through them.
4. **Words in the world.** All his text is part of the scene: a banner ("FIRST LINE IN GETS IT ALL!"), a newspaper a character holds up, a station sign. He uses no floating cards. Ours float in front of the scene like slides.
5. **Acting and effects.** His characters change colour with anger, steam puffs from their heads, they sit on beams with legs dangling, lean into the lens. Smoke, sparks, dust and an explosion carry the action. Ours stand straight with arms out.
6. **Light.** Strong sun with bright rim light and hot colours. The older frames show more dusk and night with practical lights. Either works; what matters is strong direction, not dark or light.

## Fixes, in the order they will be built (Short 4 is the first to get them)

1. **Camera:** faster moves (a glide every one to two seconds), a wider lens near the ground or the props, close-ups where a character reacts, and travel through each place rather than a slow push at a wall.
2. **Detail:** dress sets from the Kenney kit (177 models downloaded, 11 used so far) and paint more texture: floors, stone, paper, machinery.
3. **Words in the world:** text on banners, papers held up, signs and printed notes in place of floating cards.
4. **Acting and effects:** colour changes, steam, sparks, smoke and paper flying, tied to words.
5. **Light:** strong sun or strong lamps, picked per place.

## Progress on Short 4 (3 Nov 2026)

| Measure | Short 3 | Short 4 preview 1 | Short 4 preview 4 | Rick, newest |
|---|---|---|---|---|
| Frame change, median (540 x 960) | 2.9 | 3.6 | 7.9 | 11.2 |
| Frames that change a lot | 20% | 27% | 49% | 63% |
| Fine detail (full size) | 6.7% | | 6.1% | 11.3% |
| Median brightness (full size) | 0.51 | | 0.34 | 0.49 |

What moved the motion score: a slow orbit round the subject on every camera move (`ORBIT` in `story.ts`), push-ins about 1.6x faster, and a new move every 20 to 35 frames. What is still open: detail (surfaces are flat colour where his are textured gravel, rock and grain) and brightness (a third of Short 4 is night, and his newest Short is all midday sun).

Cost: building to this level takes noticeably longer per Short than Short 3, mainly in sets and camera work. Sets built for one Short are reused in later ones, so the cost falls after the first few.
