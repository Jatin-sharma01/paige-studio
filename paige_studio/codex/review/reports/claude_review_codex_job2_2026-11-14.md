# Claude's check of Codex job 2 (J2-0 to J2-6), 14 November 2026

Checked by running Codex's commands and tests on the current tree (after T09 to T14), not by reading its reports alone.

## What I ran

| Command | Result |
|---|---|
| `npx --no-install tsc --noEmit -p .` | clean |
| `npx tsx engine/previews/history_authoring.test.ts` | 30 planted bad cases and 3 clean cases pass |
| `npx tsx engine/previews/history_gates.test.ts` | 24 structural gates pass, 24 planted failures caught |
| `npx tsx engine/previews/history_scaffold.test.ts` | 30 template sentences and determinism pass |
| `npx tsx engine/previews/history_cache.test.ts` | pass |
| `python engine/previews/history_golden_compare.test.py` | planted outline change caught |
| `python engine/previews/history_sound_test.py` | pass |
| `npm run golden` | 1,174 of 1,174 pass, 0 failed, 0 new, 96 s, 16.0 MB of references |
| `npm run beats -- obama_bailout` | builds; props SHA-256 `66915bf4...d282`, the same as Codex's baseline |
| `npm run schema`, `npm run menu` | both ran; both files were out of date after T11 to T14 and are regenerated in this commit |

The golden run also confirms that T11, T12 and T14 did not change any old picture.

## Verdict per step

| Step | Verdict | Why |
|---|---|---|
| J2-0 proofs and housekeeping | Done | 828 stills, all sheets, motion counts, mark samples, baseline hash. Honest about limits (motion regions are not loops; snow does not whiten roofs). |
| J2-1 schema and validator | Done | Schema from the types, typo suggestions, anchors, coverage report, 30 + 3 tests. It later added the T09 mover names. Small gaps it states itself: duration check uses the transcript, not the audio file. |
| J2-2 golden stills | Done | Verified above. Under the 30 MB and 10 minute limits. |
| J2-3 quality gates | Mostly done | One command, table, non-zero exit, 27 s. The "good" fixture only passes the structural checks, not the still-based ones. |
| J2-4 scaffolder | Poor | See below. |
| J2-5 render speed | Partly, and partly my doing | Only a still cache and a six-still benchmark. No per-shot video segments, stitching, GPU encode, cost hints, `FINAL_OK` guard or 45-minute estimate. My job file told it not to render video to measure, which blocks most of the task. |
| J2-6 sound plumbing | As instructed, with gaps | Silent slots, mixing, ducking and a report, which is what the job asked for. No `engine/src/history/sound.ts` cue table (the table is in Python), no generated cues or beds (by instruction), and `MOVER_SOUND` from T09 is not connected. |

So four of seven are sound, two are thin for reasons that trace to the job file, and one is poor.

## J2-4 scaffolder: what is wrong

Its own draft of `obama_bailout` (`out/history_format/scaffold/obama_bailout/beats_draft.json`):

- 435 shots: 383 studio, 52 scene. No map, no card, no explainer, no real-picture request placed in a shot.
- 236 of the studio shots are a `word` exhibit (text only). Text-only is 75% of shots; the limit is 15%.
- 85 shots are a bare `count` exhibit. The owner banned bare counters ("picture the number").
- 21 of 52 scenes fall back to a generic `exterior` with no named set.
- Studio blocks have a 43 second median; the target is 5 to 9.

It never invents facts and it flags every row for review, so it is safe. It is not useful as a first draft. The rule table predates the charts, cards, documents, media mocks and map layers, so it has nothing to map numbers, places, documents and quotes onto.

## Gaps that are nobody's failure yet (work landed after Codex ran)

- Golden stills cover T09 and T10 but have no fixture for the 47 chart types, the text cards, documents, media mocks, tags, or Paige's new poses and outfits.
- The validator does not call `mapWarnings`, `chartWarnings`, `tagWarnings`, `textCardWarnings`, `docWarnings` or `mediaWarnings`.
- The menu does not list chart types, card kinds, tags, outfits or poses.

## Things Codex found that are mine to fix

- `Scene.tsx` ignores the mark's own ground line for standing actors: `near_left` and `near_right` are declared at y = 1000 but draw at 900.
- Capitol `center` mark stands on the pool rim; desert `right` stands on a rock.
- Snow does not whiten roofs or ground in some exteriors.
- Shot 48 of `obama_bailout` is a document with no lines and throws when rendered (a beat-sheet problem, not touched).
