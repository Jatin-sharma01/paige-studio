# T22. Render speed (a 45 minute video must finish in a sane time)

Read `paige_studio/codex/STANDARDS.md` first. Files: `remotion.config.ts`, `engine/previews/history_episode.tsx`, memory note "faster export plan". **This task builds the tooling; it does not render the final video.** You may render short clips only where the task says (a measured benchmark clip of at most 60 seconds is allowed here).

## Build
1. **Benchmark**: `npm run bench:render -- <project> --seconds 30` renders a 30 s clip at 1080p, reports frames/s, per-template cost (sample the cost of each shot kind), CPU/GPU use, peak memory.
2. **Scene-level cache**: render each shot to its own segment keyed by a hash of (shot JSON, referenced assets, engine source hash of templates it uses). Unchanged shots are reused; changed shots re-render; stitch with ffmpeg concat at the end (no re-encode when codecs match; audio laid once at the end).
3. **Parallel segments**: N workers by CPU count with a cap; progress printed per shot.
4. **GPU encode** path through ffmpeg NVENC/AMF if present, auto-detected, fallback to x264; keep quality settings documented (crf/qp).
5. **Cost hints**: `npm run beats` prints the five most expensive shots (by template cost) with a hint (reduce actors, simplify set).
6. **Partial render**: `npm run clip -- <name> --from 20 --to 45` and `--shot 57..64` exist (check what is already there) and use the cache.
7. **Safety**: never touches delivered projects; refuses `--final` without the owner flag file `projects/<name>/FINAL_OK`; the rules in `CLAUDE.md` (no final until the owner says) stay in force.

## Acceptance
- Benchmark output for `obama_bailout` 30 s; cache test: second run with one changed shot re-renders only that shot (assert segment counts).
- Segment stitch is frame-accurate: a test compares frame counts and audio length to the single-pass clip.
- Report estimated total time for a 45 min video from the benchmark (state assumptions).
