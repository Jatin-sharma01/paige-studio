TASK: J3-7
COMMIT: Resolve the local close-out commit with `git log -1 --format=%h --grep="^J3-7:" paige`.

FILES CHANGED: `codex/review/QUEUE.md`, `codex/tasks/ORDER.md`, `codex/review/reports/J3-7_report.md`.

WHAT NOW EXISTS: Job 3 close-out results and a commit index. Claude review remains open for all seven steps.

| Step | Local commit on paige | Detailed report |
|---|---|---|
| J3-1 Validator | 5b5f953 | [Validator](J3-1_report.md) |
| J3-2 Menu | 39e066c | [Menu and coverage exceptions](J3-2_report.md) |
| J3-3 Golden fixtures | 803ca7e | [Fixture inventory](J3-3_report.md) |
| J3-4 Scaffolder | 09b1d06 | [Draft gates and flagged rows](J3-4_report.md) |
| J3-5 Render speed | 0508945 | [Segment checks and estimate](J3-5_report.md) |
| J3-6 Sound | 529f3c1 | [Cue table and unmatched names](J3-6_report.md) |
| J3-7 Close-out | This commit | Current report |

COMMANDS RUN (from paige_studio):

| Command | Result |
|---|---|
| `npx tsc --noEmit -p .` | Exit 0, no diagnostics. |
| `npx tsx --test <all engine/previews/*.test.ts paths>` | All 34 files ran. 85 passed, zero failed or skipped, including the synthetic FFmpeg stitch fixture. |
| `npm run golden` | Exit 0 on retry using the normal Windows temp directory. 1,417 passed, zero failed, zero new, 19,413,864 baseline bytes, 111.8 s. First attempt stopped before rendering because Webpack rejected the sandbox temp path. Exact error below. |
| `npm run menu` twice | Both exited 0 with zero parse warnings. Both generated files had SHA-256 `97bebe26c8752417fcae464a3fdd9e949fc25f8e1bb72324281b60f8d78cc39a`. Git showed zero diff from HEAD. |
| `npm run beats -- _showcase` | Exit 0, 445 shots, 1,359.5 seconds, 323 compiler warnings. Exact-field coverage in the preview suite was 877/960. |
| `npm run beats -- obama_bailout` before and after | Both exited 0 with 207 shots, 981.2 seconds and three compiler warnings. Both props files matched the required SHA-256 `66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282`. |
| `git status --porcelain=v1 -uall -- projects` before and after | Identical 395 entries comprising 127 deleted, four modified and 264 untracked paths. |

Initial golden attempt (exit 1):
~~~~text
ValidationError: Invalid configuration object. Webpack has been initialized using a configuration object that does not match the API schema.
 - configuration[0].output.path: The provided value "C:\\Users\\user\\AppData\\Local\\Packages\\openai.codex_2p2nqsd0c76g0\\AC\\#!sandbox.{b78bd506-adf0-44f1-ab90-af1cbd192425}\\Temp\\remotion-webpack-bundle-ijdHS7" contains exclamation mark (!) which is not allowed because it's reserved for loader syntax.
   -> The output directory as **absolute path** (required).
~~~~

STILLS: [Golden baselines](../../../engine/previews/golden/) and [comparison output](../../../out/history_format/golden_current/). No new baselines.

SELF-CHECK:
- PASS for the command reruns, menu determinism and the required before/after props hash.
- FAIL for the literal clean-project-status criterion. All 395 entries predated close-out. Their before/after status lists matched.
- PASS for the queue, run order and step commit index.

SMALL-SIZE CHECK: Golden comparisons use 480 × 270 stills. No 320 px readability review was performed.

NOT DONE / UNSURE:
- Episode 13 shot 48 still needs sourced document lines. Shots 123 and 139 warn about portrait widths of 720 and 1,170 px respectively. T23 restaging awaits the owner's reopening.
- The showcase leaves 83 authoring values uncovered. J3-2 lists each exception. The golden clip fixture covers layout and treatment only. Playback, decoding and sound remain unverified.
- All 422 scaffolder rows await editorial review. Of 162 picture requests, 153 need sourced files. Sixty scenes use illustrative TV studio staging. Quote attribution, document authentication and rhythm flags remain open. J3-4 lists the rows and reasons.
- The segment planner and stitcher are standalone. Production export still uses chunk rendering. The 45-minute estimate assumes throughput. Full-video speed, GPU use and audio sync remain unmeasured. Direct Remotion calls bypass the Paige CLI final-render guard.
- Sound slots default to silence. No listening assessment was performed. The compiler emits generic scene-prop cues. Mover sound selection and timing require explicit cues.
- Claude's separate drawing and staging queue remains in [ORDER.md](../../tasks/ORDER.md). The prior review records actor ground lines, Capitol and desert marks, and exterior snow coverage. Close-out did not re-evaluate those drawings.

ENGINE REQUESTS: Owner input on sound slots for unmatched cues if those cues should play. [Full list](J3-6_report.md).
DRAWING REQUESTS (not done): None from J3-7.
