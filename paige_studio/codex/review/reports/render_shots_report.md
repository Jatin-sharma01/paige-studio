# render:shots report

Command: `npm run render:shots -- <project> [--plan] [--preview-clip A-B] [--only 3,4] [--force]` (cli/renderShots.ts). `npm run render` is untouched; the owner switches by running `render:shots` instead (it writes `out/<name>/<name>.shots.mp4`, cache in `out/<name>/shot_cache/`).

Behaviour: planSegments keys per shot (J3-5); shots whose `out` is not a cut are merged with the next into one group (no join across a transition); group file `g-<key>.mkv` is rendered only if missing; stitch = ffmpeg concat stream copy + narration (aac 256k, capped at the timeline length); frame count must equal the timeline exactly or nothing is written. Refusals: full render needs `projects/<name>/FINAL_OK`; `--preview-clip` is at most 120 s and skips FINAL_OK; delivered projects need `--force` (also for clips); `--plan` renders nothing and is always allowed.

Encoder: same as cli/chunkcache.ts (libx264, crf 15, preset medium, yuv420p, png frames, gl angle). No GPU encoder (the export uses none; only shorts.ts probes nvenc). Segments are remuxed mp4 -> mkv by stream copy.

Tests (`engine/previews/render_shots.test.ts`, 4 tests, plus J3-5's 2 pass): grouping by transition, frame maths, skip/changed logic, arg parsing, guards and refusals, and a lavfi stitch (3 coloured segments + sine audio: order by pixel colour, exactly 135 frames, a wrong expected count is refused, audio 4.5 s). `--plan` on `_showcase` ran (459 segments listed).

NEVER EXECUTED FOR REAL: `renderGroup` (Remotion renderMedia on a frame range), the bundle/selectComposition step in `main`, the remux of a Remotion mp4, and the stitch of real Remotion segments (stream copy of independently encoded h264 may show a timestamp or GOP quirk; the check will catch a wrong frame count but not a visual glitch at joins). Throughput is unmeasured; cost hints are guesses.

First real test (needs owner OK to render): `npm run render:shots -- _showcase --preview-clip 0-60`, output `out/_showcase/_showcase.shots_preview.mp4`. Note _showcase has no audio in its history_props, so that clip is silent.

Changes I could not make (out of scope): none needed. Unsure: composition id HistoryEpisode is rendered from engine/previews/history_episode.tsx (the file the beats command points to), not the `Episode` composition `npm run render` uses; the two should draw the same, check on the first clip.
