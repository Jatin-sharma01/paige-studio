TASK: J2-3
COMMIT: resolve with git log -1 --format=%H --grep=^J2-3:
FILES CHANGED: cli/historyGate.ts engine/previews/history_gate.tsx engine/previews/history_gate_analyse.py engine/previews/history_gates.test.ts engine/src/history/gates.ts, package.json, queue and report.
WHAT NOW EXISTS: Gate command, midpoint measurements and five seeded reference comparisons.
COMMANDS RUN: npm run gate -- obama_bailout; npx tsx engine/previews/history_gates.test.ts
STILLS / REVIEW PATHS (relative to paige_studio): out/obama_bailout/gate_report.md; out/obama_bailout/gate/readability_failures.jpg; out/obama_bailout/gate/compare/; out/obama_bailout/gate/render_errors.json
SELF-CHECK: 207 shots processed in 27.3s, 206 successful stills. Gate correctly exited nonzero. Synthetic 480-shot fixture passed all 24 structural checks and 24 planted failures were caught.
SMALL-SIZE CHECK: technical review only. Visual sign-off remains with Claude and owner.
NOT DONE / UNSURE: Shot 48 document lacks lines and throws during rendering. The synthetic good case covers structural checks only. Pixel contrast uses perimeter background estimates.

# Quality gates: obama_bailout

Gate | Status | Measured | Target
---|---|---|---
Rhythm shots/minute | FAIL | 12.66 | 10–12
Rhythm median seconds | FAIL | 4.46 | 4.5–5.5
Rhythm shots over 12s | PASS | 0.00 | 0–14
Rhythm hard cut percent | FAIL | 99.51 | 93–95
Rhythm push percent | FAIL | 0.51 | 15–25
Rhythm short pushes | PASS | 0.00 | 0–0
Rhythm maximum change gap | FAIL | 9.20 | 0–3
Rhythm studio block median | PASS | 5.26 | 5–9
Rhythm nonstudio maximum | PASS | 30.12 | 0–60
Mix studio | FAIL | 41.52 | 27–33
Mix maps | FAIL | 13.53 | 15–20
Mix scenes | FAIL | 23.68 | 35–40
Mix pictures | FAIL | 3.34 | 5–8
Mix cards | FAIL | 17.93 | 3–5
Mix text-only percent | FAIL | 56.52 | 0–15
Mix text-only run | FAIL | 12.00 | 0–2
Variety maximum cast share | FAIL | 26.09 | 0–25
Variety unchanged set uses | FAIL | 22.00 | 0–6
Layout | PASS | 0 unacknowledged warnings | 0
Compiler | PASS | 0 errors | 0
Midpoint renders | FAIL | 1 errors | 0
Readability text height | FAIL | 9 small text runs | >=28px at 1080p
Readability contrast screening | WARN | 26 low-contrast runs | >=4.5 perimeter-background estimate
Readability empty frame | WARN | 122 sparse shots | <=1/3 sparse regions
Readability duplicate frames | WARN | 124 near-duplicate pairs | pHash distance >=6
Readability capture coverage | FAIL | 206/207 | all midpoint stills measured
Reference comparison | PASS | 5 seeded 20s windows written | review sheets; not a visual verdict
Sync audit | PASS | exit 0 | 0
Project check | PASS | exit 0 | 0

Runtime: 27.3s. Readability contrast/empty-frame and duplicate checks are screening proxies; human review remains required.

ENGINE REQUESTS: see consolidated owner review checklist.
DRAWING PROBLEMS SEEN (not fixed): see J2-0 mark findings and J2-3 render failures.
