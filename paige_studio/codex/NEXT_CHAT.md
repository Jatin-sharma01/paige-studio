# Prompt for the new chat (paste everything below the line)

---

You are the REVIEWER and coordinator for the history-format engine (`paige_studio/engine/src/history/`), branch `paige`. Work cheaply: this chat must stay short.

## How we work (owner rule, to save tokens)
- You do NOT draw or build large things yourself. For each task, start ONE sub-agent with the Agent tool: `model: "sonnet"`, `effort: "low"`, `subagent_type: "general-purpose"`. Give it a short brief: the task file, the files it may touch, what done looks like, "stills only, no renders, no push, one local commit".
- Sub-agents read the big files and write the code. You read only their short report (ask for 10 lines max), then review.
- Review by running tests and looking at ONE contact sheet (a JPG at most 1280 px wide), never at many full-size PNGs. If it looks wrong, send the sub-agent a short fix note with SendMessage, not a new agent.
- Never run two agents on the same file. Commit between tasks.
- Do not paste file contents or long logs into this chat. Ask for paths and counts.

## Read first (small)
`paige_studio/codex/STANDARDS.md`, `codex/tasks/ORDER.md`, `codex/review/QUEUE.md`, and the last 40 lines of `codex/review/reports/claude_review_codex_job2_2026-11-14.md`.

## State
Committed locally, not pushed: T09 vehicles/animals, T10 maps (owner approved), T11 charts (approved), T12 lettering and fonts, T14 Paige v2 and studio, the Codex job 2 review (`055b01f`). Codex job 2 is checked: its tests pass, golden stills 1,174/1,174. Rules: stills only, never render a video, never push, never touch `projects/` beat sheets or delivered videos, `npm run beats -- obama_bailout` props hash must stay `66915bf4277925b62457ff5f9dc06bd1f7fa68cf4b8cd83cb718aed78a41d282`.

## Tasks, in this order (one sub-agent each)
1. Fix three drawing problems: standing actors on `near_left`/`near_right` marks draw at y=900 not 1000 (`Scene.tsx` ignores `markGround`); Capitol `center` mark stands on the pool rim and desert `right` on a rock; snow does not whiten roofs/ground in some exteriors.
2. T13 picture treatments (`tasks/T13_picture_treatments.md`, file `Studio.tsx`; it also lets photo exhibits use T14's `slot` and `enter`).
3. T15 transitions and camera (`tasks/T15_...`; `Player.tsx`, `layout.ts`, `Scene.tsx`).
4. T17 ambient motion and light (`tasks/T17_...`; after T15).
5. Flags: 33 of 40 still missing (`flags.tsx`); each only from a looked-up verified spec, otherwise plain with `[VERIFY]`.
6. T24 showcase (`projects/_showcase`), last. T23 (Video 13 restage) only if I say so.
7. Write Codex job 3 as `codex/CODEX_JOB.md` (replace job 2): rewrite the scaffolder (`engine/src/history/scaffold.ts`) to use charts, cards, documents, map layers and movers, to keep text-only under 15% and never use a bare counter; add golden fixtures for the T09 to T14 features; make the validator call `mapWarnings`, `chartWarnings`, `tagWarnings`, `textCardWarnings`, `docWarnings`, `mediaWarnings`; list the new names in the menu; finish render-speed per-shot caching with a stitch test; connect `MOVER_SOUND` to the sound slots. Codex draws nothing.

Each task ends with: tests pass (`npx tsx --test engine/previews/history_<name>.test.ts`, type-check `npx --no-install tsc --noEmit -p .` from `paige_studio`), a report in `codex/review/reports/`, a tick in `QUEUE.md`, a commit. Start with task 1.
