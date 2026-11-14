TASK: J2-2
COMMIT: resolve with git log -1 --format=%H --grep=^J2-2:
FILES CHANGED: cli/historyGolden.ts cli/historyGoldenManifest.ts engine/previews/history_golden.tsx engine/previews/history_golden_compare.py engine/previews/history_golden_compare.test.py engine/previews/golden, package.json, queue and report.
WHAT NOW EXISTS: Golden manifest and 480x270 PNG references, single-key updates, prefix selection, drift diagnostics and explicit initialization.
COMMANDS RUN: npm run golden:manifest; npm run golden -- --init; npm run golden; python engine/previews/history_golden_compare.test.py
STILLS / REVIEW PATHS (relative to paige_studio): engine/previews/golden/manifest.json; engine/previews/golden/; out/history_format/golden_verify.log; out/history_format/golden_mutation/outline_widened.png
SELF-CHECK: 1090/1090 passed on the second full render in 86.6s. PNG references total 14,397,370 bytes. Seed fixture rendered twice with identical file hash. Scratch outline widening triggered pHash distance 14 and mean difference 5.56. Menu fixture coverage: 0 missing at capture.
SMALL-SIZE CHECK: technical review only. Visual sign-off remains with Claude and owner.
NOT DONE / UNSURE: The regression was planted in a scratch raster, preserving Claude’s art. Initial black captures were discarded after correcting composition props. Photo fixture uses a plain synthetic field. New Claude art requires separate coverage and review.
ENGINE REQUESTS: see consolidated owner review checklist.
DRAWING PROBLEMS SEEN (not fixed): see J2-0 mark findings and J2-3 render failures.
