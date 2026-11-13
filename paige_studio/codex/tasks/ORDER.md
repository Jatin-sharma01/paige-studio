# Run order (from 14 Nov 2026)

T01 to T08 are closed. Never two writers on the same file. Commit before starting another session.

## Codex: job 2, one step per chat, in this order

| Step | Is | Main files |
|---|---|---|
| J2-0 | Housekeeping and proof sheets | previews/, out/, ENGINE_MENU.md |
| J2-1 | T18 schema and validator | types.ts, beats.ts, cli/historyBeats.ts |
| J2-2 | T21 golden stills | previews/ |
| J2-3 | T20 quality gates | cli/ |
| J2-4 | T19 scaffolder | agents/beats |
| J2-5 | T22 render speed | cli/, remotion config |
| J2-6 | T16 sound plumbing | sound.ts |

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

Codex steps and Claude tasks can run at the same time, except that J2-2 (golden stills) should be re-run after each Claude task lands.
