# Run order (from 14 Nov 2026)

T01 to T08 are closed. Never two writers on the same file. Commit before starting another session.

## Codex: job 3 (plumbing only, draws nothing), one step per chat, in this order

Job 2 is closed (verdicts: `review/reports/claude_review_codex_job2_2026-11-14.md`).

| Step | Is | Main files |
|---|---|---|
| J3-1 | Validator: call every checker, fix four crashes | beats.ts, authoring.ts, textChecks.ts, mapChecks.ts |
| J3-2 | Menu lists every name; exact showcase coverage | cli/historyMenu.ts, previews/history_showcase.test.ts |
| J3-3 | Golden fixtures for T09 to T14 | previews/history_golden.tsx, previews/golden/ |
| J3-4 | Scaffolder rewrite with hard gates | engine/src/history/scaffold.ts, cli/historyScaffold.ts |
| J3-5 | Render speed: per-shot keys, stitch, FINAL_OK guard | cli/historyStillCache.ts, new cli/historyStitch.ts |
| J3-6 | Sound cue table (silent by default) | new engine/src/history/sound.ts, agents/sound/ |
| J3-7 | Close-out and summary | codex/review/ |

J3-1 through J3-7 are built. Claude review is pending. The [close-out report](../review/reports/J3-7_report.md) records the checks, project status exception and open items.

Full instructions: `../CODEX_JOB.md`.

## Claude: drawing and staging tasks

| Task | Main files | Can run beside |
|---|---|---|
| T09 vehicles and animals | new `vehicles.tsx` (reuse `ExteriorKit.tsx` `Car`) | T10, T11, T12, T14 |
| T10 maps | Map.tsx | T09, T11, T12, T14 |
| T11 data exhibits | Explain.tsx | T09, T10, T12, T14 |
| T12 text and cards | Card.tsx, devices.tsx | T09, T10, T11, T14 |
| T14 Paige v2 and studio | Paige.tsx, Studio.tsx | T09, T10, T11, T12 |
| T13 picture treatments | Studio.tsx | alone, after T14 |
| T15 transitions and camera | Player.tsx, layout.ts, Scene.tsx | alone |
| T17 ambient and light | RoomArt.tsx, Exterior*.tsx, theme.ts | alone, after T15 |
| Flags, 33 still missing | flags.tsx | any; each flag from a looked-up spec or left `[VERIFY]` |
| T23 Video 13 restage | projects/obama_bailout | alone, last but one, only when the owner reopens it |
| T24 showcase | projects/_showcase | alone, last |

Codex steps and Claude tasks can run at the same time, except that the golden stills (J3-3) should be re-run after each Claude task lands.
