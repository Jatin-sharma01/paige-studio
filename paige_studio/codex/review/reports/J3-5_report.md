TASK: J3-5
COMMIT: Resolve the local commit with `git log -1 --format=%H -- codex/review/reports/J3-5_report.md` from paige_studio.
FILES CHANGED: cli/historyStillCache.ts, cli/historyStitch.ts, cli/historyBeats.ts (owner authorized the print call), cli/paige.ts, engine/previews/history_stitch.test.ts, codex/review/QUEUE.md and this report.
WHAT NOW EXISTS: Per-shot keys include compiled visual props, single and multiple asset contents, engine tree, renderer version, rounded frame range, shot index, voice animation data and incoming transition dependencies. Changing global voice animation data conservatively invalidates all keys. The plan persists its last key list atomically. Each row distinguishes a changed key from an absent segment. The stitch command recomputes the current plan and stream-copies the ordered visual segments. Beats prints cost tiers for every shot and ranks five by template and top-level layer count. The normal final render entry checks the history manifest before starting work, including with --force.

COMMANDS RUN (from paige_studio):

- `npm run beats -- obama_bailout` before and after. Both wrote props SHA-256 66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282. The five highest estimated costs were shots 37, 2, 20, 59 and 77.
- `npx tsx cli/historyStitch.ts plan obama_bailout` listed 207 rows in 1.36 s including CLI startup, hashing and manifest I/O. After compatible silent segments exist at the listed paths, use `npx tsx cli/historyStitch.ts stitch PROJECT OUTPUT.mkv`.
- `npx tsx --test engine/previews/history_stitch.test.ts` passed both tests. The fixture encoded each input with `ffmpeg -v error -loop 1 -framerate 30 -i INPUT.png -frames:v 60 -vf scale=160:90 -c:v ffv1 SEGMENT.mkv`. It replaced the second segment with the first image after changing that shot. Concat used `ffmpeg -v error -nostdin -f concat -safe 0 -i segments.txt -map 0:v:0 -c copy joined.mkv`. ffprobe counted 180 decoded frames. FFmpeg framemd5 matched the ordered segment frames one by one.
- `npx tsc --noEmit -p .` exited 0. Git listed zero tracked FINAL_OK files. A search including ignored files found zero under projects.

STILLS: Existing [argue](../../../engine/previews/golden/action.argue.png), [bang_gavel](../../../engine/previews/golden/action.bang_gavel.png) and [bow](../../../engine/previews/golden/action.bow.png) PNGs supplied the synthetic segments. No new artwork or dependencies.

SELF-CHECK: PASS for single-shot invalidation (one cache miss after one edit), exact stitch frame count and order, missing-marker refusal, marker absence, printed cost hints and unchanged compiled props.

45-minute estimate (illustrative planning scenario). Assume 1920×1080, 30 fps, a cold cache, 45 minutes of continuous output, four workers collectively sustaining an assumed 15 finished frames/s including encode, and 60 s total overhead for planning, worker startup, concat and audio mux. Assume stable hardware, adequate local disk, a similar template mix throughout, no retries and sufficient memory. The calculation is 45 × 60 × 30 = 81,000 frames, then 81,000 / 15 + 60 = 5,460 s, or 91 minutes. At assumed aggregate rates of 10 and 30 fps the corresponding estimates are 136 and 46 minutes. For a warm cache substitute the total missing segment frames for 81,000. No throughput assumption was measured by rendering.

SMALL-SIZE CHECK: The 160×90 fixture was checked for frame identity only.
NOT DONE / UNSURE: Existing benchmark cold.json recorded six 1080p stills in 3.38 s with four workers. Still timing and the planner measurement do not establish video encode speed, GPU utilization, full-video throughput or audio sync. The synthetic fixture is silent. The planner and stitcher are standalone tooling for segment producers. The existing production export retains its chunk renderer. Direct Remotion CLI commands bypass the Paige CLI guard.
ENGINE REQUESTS: None.
DRAWING REQUESTS (not done): None.
