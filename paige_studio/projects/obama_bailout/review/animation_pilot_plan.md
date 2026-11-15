# Video 13: animation pilot and production sprint

Status: proposed for owner plan sign-off, 10 November 2026.

## Decision

Use Episode 13 as the test bed for reusable animation. Complete one 76.21-second sequence before expanding the library or rebuilding the episode. Keep the current narration. Start with the existing 2D stage, character, prop and panel capabilities. New engineering must remove a demonstrated authoring obstacle or produce a visible improvement in this sequence.

Commercial objective: improve viewer understanding and retention while reducing production and revision time per finished minute. No claim of increased revenue until actual channel results support it. Record production cost alongside results; additional animation that costs too much to repeat is not ready for the daily workflow.

## Measured baseline

Current scenes.json SHA-256: `928ba22ca49e243eda71246762cfa123dc4fdfb2fd3c78a7af638e932d8a83f6`.

- 305 scenes, 47:55.48 total scene duration.
- Kinetic text: 33.5% of time. Host close-ups: 20.8%. Host statistics: 19.9%.
- Plain full-frame B-roll: 5.5% of time. Removing photos alone will not address the dominant repetition.
- All 20 character-stage scenes have no explicit character change keys, totaling 220.3 seconds. This does not mean all rendered pixels are static.
- Standard checker: 0 errors, 172 warnings, 234 notes.
- Sync audit: 31 E3 number/timing errors; no E1/E2 errors. These are baseline issues, not introduced by this work.
- Edit audit: FAIL, with 14 picture shots over 8 seconds, 27 loud transitions reported, and the sync errors.
- `npm run animationaudit obama_bailout` now reports duration shares, stage shots without authored actions, and long shots for manual review. It is not a quality score.

## Pilot: the credit freeze reaches ordinary money

Range: 1022.01–1098.22 seconds (17:02.01–18:18.22), existing s121–s128. Use the same start/end boundaries, retain existing IDs, and insert suffix IDs for additional shots. Do not renumber later scenes. The anchors below come from the current aligned narration; re-resolve them if the voice changes.

Visual language: clearly illustrated financial mechanisms in Paige's established drawing style. Generic bankers, saver and payroll representative are roles, not invented historical witnesses. No fake historical documents, fabricated chart paths, comic panic, or implication that a specific worker missed a paycheck. Minimal labels appear when named. The whiteboard explainer exception permits a clean background for mechanisms; real people retain the existing approved portrait treatment.

| Existing area | Time (seconds) | Narration / trigger | Proposed visual action | Existing building blocks |
|---|---|---|---|---|
| s121 | 1022.01–1025.94 | Barclays walks away; Lehman fails | Two labeled institutional representatives; one turns and withdraws an offered agreement. Leave space between them as the deal fails. Labels follow the spoken names. | stage, walking/facing/pose keys, bond prop |
| s122 | 1025.94–1028.83 | collapse froze financial plumbing | Establish a simple diagram of linked institutions; carry the failed deal into a visibly interrupted connection. Use static interrupted geometry and a purposeful cut, not a new animated chart or unimplemented flow-stop feature. | full flow/marks, cuts |
| s123 | 1028.83–1033.20 | banks stopped lending | A banker retracts an offered moneybag while the other waits. The failed exchange makes the meaning legible without another sentence typed across the frame. | stage, offer/open/armsCrossed poses, hold keys |
| s124, first beat | 1033.20–1040.94 | September 16; Reserve Primary Fund | Establish the named fund and a symbolic Lehman commercial-paper certificate. Reveal the subject before its loss, with no loss figure shown early. | stage, bond/ledger props, timed labels |
| s124, loss beat | 1040.94–1046.70 | $785 million written off | A short ledger-style loss visual appears on the spoken figure. A symbolic certificate is marked worthless on that word; no fake scanned document. | full receipt or stats, marks, timed reveal |
| s124, price beat | 1046.70–1051.25 | broke the buck; below $1 | A simple comparison to the $1 threshold, with "below $1" revealed at the phrase. No invented exact final price and no unsourced time series. | existing stats/text/marks |
| s125 | 1051.25–1058.81 | payroll cash; liquid savings | Two clear roles become visible: a payroll representative holding a ledger and a saver holding money. Frame the named role as it is spoken. They are explaining exposure, not suffering invented events. | stage, existing looks and props, timed labels |
| s126, withdrawals | 1058.81–1067.66 | 48 hours; investors pulled over $100 billion | Investors move away from the fund with moneybags. "Over $100 billion" appears at 1062.94, never as a precise total or count of people. Two compositions show the same action progressing. | multi-character stage, x/hold keys, text |
| s126, intervention | 1067.66–1076.20 | Federal Reserve intervened to save AIG | Establish the Federal Reserve and AIG relationship. Keep the $85 billion figure off screen until it is spoken later. | full flow, timed nodes/labels |
| s127/s128, exposure | 1076.20–1084.18 | credit default swaps; collateral | Symbolic mortgage-bond obligations accumulate beside AIG; distinguish insured obligations from collateral. Do not draw an exact coverage ratio or suggest zero collateral. Keep "trillions" qualitative, as narrated. | stage bond props/objects, existing text and marks |
| s128, rescue | 1084.18–1093.26 | emergency $85 billion credit line | Show the credit line connecting the Fed to AIG, with $85 billion revealed at 1086.50. Leave the label readable through the end of the explanation. | full flow, word-anchored amount |
| s128, bridge | 1093.26–1098.22 | Ben Bernanke; economic historian | Return to Paige for the transition into the existing Bernanke portrait shot. Do not reuse the portrait before its existing appearance. | host close-talk with purposeful pose |

Narration already cites S10 in the episode source list. That entry names broad primary sources rather than pinpoint passages. Before presenting the changed sequence, verify the displayed claims against the underlying records and retain source URLs/page references in the review evidence. The script itself remains unchanged; flag any substantive factual problem rather than silently rewriting recorded narration.

## Reusable work justified by this pilot

1. Word-anchored action recipes for approach, offer, refuse, withdraw and depart, emitted into the existing stage schema. Each recipe needs clear initial/end state and bounded timing. Reuse existing looks first.
2. Reliable propagation of supported stage camera settings from authored plan to builder. Prefer deliberate framing changes; no generic whole-frame camera creep.
3. A project-level way to author connected beats without changing unrelated IDs, timing or scenes. It must survive a normal project rebuild.
4. Correct synchronization of figures in the pilot: s124 currently displays 785 roughly 7.5 seconds early; s126 currently displays 85 during the withdrawals passage, before the rescue amount is narrated.
5. An approved short sequence to use as a visual reference, with its authoring time recorded.

This plan requests no new scene type, breaking schema, external music download, new 3D renderer or tile download. If implementation proves to need one, return with that concrete design separately.

## Acceptance before expansion

- Read the mechanism from the pictures: failed lending, fund loss, withdrawals, insurer exposure, emergency credit.
- Actions begin on the corresponding words. No unrelated host gestures used to inflate the motion count.
- The pilot introduces no checker errors and no E1/E2/E3 sync issues in its changed scenes. Keep unrelated baseline issues identified separately.
- Run check, syncaudit, editaudit and animationaudit after rebuilding. Do not declare the whole episode clean while baseline failures remain.
- Render only short clips. Inspect the beginning, action, and settled state of each changed shot; listen to the preview for alignment and clarity.
- Preserve narration and total runtime; compare scenes outside the pilot before/after rebuilding for accidental changes.
- Owner reviews the pilot for visual quality before extending it to a chapter.

## Focused sprint, in order

These are work packages, not promised day estimates. Measure the first package before scheduling the rest.

1. Approve this pilot treatment, then implement and preview it. Record time spent on reusable code, episode authoring, asset work, checking and revisions separately.
2. Apply approved action recipes to one full chapter. Fix timing and excess repetition in that chapter; establish minutes of work per finished minute.
3. Improve music planning/review using the existing permitted synthesis path and speech-first mixing. Design any cue schema change for approval before changing it.
4. Add chapter navigation and direct jumps to flagged scenes to reduce review time. A full multitrack editor comes only if measured review needs justify it.
5. Port the approved flat satellite-map approach with a vector fallback; settle compatibility and tile scope before downloads. Keep the existing globe.
6. Carry proven improvements into Episode 14, then the episode template. Build new characters/settings only for recurring story needs demonstrated by these episodes.

Track per release: topic/title promise, first-30-second retention, average view duration, dips at reviewed sequences, production hours, revision hours and actual revenue once available. Compare similar episodes and traffic sources; a single video's performance cannot establish that animation caused the result. Scaling decisions should consider revenue per production hour as well as views.

Maintain a publication buffer while research, writing, voice, animation and review overlap across episodes. Engine experiments should not make each daily episode depend on unfinished features.

## Approval boundary

`rules/RULES.md`, section 1: "Never start animating before the plan is approved." Owner approval of this treatment authorizes the pilot build. Preview and final export remain separate checkpoints. No full render or push is requested.
