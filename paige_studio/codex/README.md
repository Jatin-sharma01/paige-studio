# Engine build folder (history / Ziro format engine)

Owner decision, 14 Nov 2026 (replaces "Codex builds, Claude reviews" of 13 Nov): **Claude draws everything that is seen. Codex builds checks, tooling and proofs.** Codex never signs off its own pictures.

| Folder / file | What it is |
|---|---|
| `CODEX_JOB.md` | The current Codex job (job 2): seven steps, no drawing. Give Codex this file. |
| `MASTER_PLAN.md` | The whole workflow and targets. Read once. |
| `STANDARDS.md` | Rules every task obeys (detail ladder, stills, commit, report format). |
| `tasks/T09 ... T24` | Specs for the tasks still open. `tasks/ORDER.md` says who does which and what can run side by side. |
| `review/reports/` | One report per finished step. `claude_review_2026-11-14.md` is the state of the art after job 1. |
| `review/fixes/` | Fix prompts, when a report needs one. |
| `review/QUEUE.md` | Status board. |

Job 1 (T01 to T08) is closed. Its task files and Codex reports were deleted on 14 Nov 2026 at the owner's request; the tracked reports are still in git history.

## How to run a Codex step

1. Open a Codex chat on branch `paige`, after the latest Claude work is committed.
2. Paste: `Read paige_studio/codex/CODEX_JOB.md and do step J2-0 exactly. Stop when its report is written.`
3. Next chat, next step.

## How to run a Claude task

One session per task, on branch `paige`. Paste: `Read paige_studio/codex/STANDARDS.md and paige_studio/codex/review/reports/claude_review_2026-11-14.md, then do paige_studio/codex/tasks/T09_....md. Stills only.` Never run two sessions that write the same file (see `tasks/ORDER.md`).
