TASK: J2-5
COMMIT: resolve with git log -1 --format=%H --grep=^J2-5:
FILES CHANGED: cli/historyBench.ts cli/historyStillCache.ts engine/previews/history_cache.test.ts, package.json, queue and report.
WHAT NOW EXISTS: Content-addressed PNG still cache, bounded workers, per-template sample timings and partial shot/time selection.
COMMANDS RUN: npm run bench:render -- obama_bailout --seconds 30 --cold; npm run bench:render -- obama_bailout --seconds 30; npx tsx engine/previews/history_cache.test.ts
STILLS / REVIEW PATHS (relative to paige_studio): out/obama_bailout/benchmark/cold.json; out/obama_bailout/benchmark/warm.json; out/obama_bailout/benchmark/cache/
SELF-CHECK: 6 cold renders in 3.38s, 6 hits in 1.73s. Source, asset, frame and scale enter cache identity. One modified shot changed one key. Delivered-project guard and still-only entry point.
SMALL-SIZE CHECK: technical review only. Visual sign-off remains with Claude and owner.
NOT DONE / UNSURE: PARTLY: sample covers six midpoints. Browser subprocess/GPU utilization, video encode/stitch, audio sync and full-video throughput have no measurements. Existing production clip/build paths have not been replaced. The runner measures its own RSS/CPU only.
ENGINE REQUESTS: see consolidated owner review checklist.
DRAWING PROBLEMS SEEN (not fixed): see J2-0 mark findings and J2-3 render failures.
