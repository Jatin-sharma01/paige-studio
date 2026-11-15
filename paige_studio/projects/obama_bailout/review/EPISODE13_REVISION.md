# Episode 13 playback revision

The previous final MP4 and its Shorts remain available. This pass updates the
editable cut and short proofs. The project is still in review for a new voice.

## Voice Studio

The previous saved configuration was profile `a7fd0a04`, speed 1.1 and 64
steps. The earlier four replacement lines used those settings. The current
saved configuration uses speed 1.2 and 64 steps for future generation. Both
the current narration and the earlier configuration have recoverable copies.
Existing chapter files are skipped unless generation is explicitly forced.

Two passages were voiced at both speeds using the same profile and 64 steps.
Whisper large-v3 transcribed the generated WAVs without a text prompt. The
opening passage matched the script. The payroll passage differed only in
Whisper's splitting of “nonfarm” into “non -farm” at both speeds.

| Passage | Speed 1.1 | Speed 1.2 | Gaps over 0.5 seconds |
| --- | ---: | ---: | --- |
| Opening sample | 15.06 s | 13.87 s | 2 → 1 |
| Payroll sample | 18.25 s | 16.86 s | 3 → 0 |

The fresh 75.646-second cold open matches the final script after normalizing
“10” and “90” to the spelled-out numbers. It has five measured gaps over
half a second. Whisper large-v3 measured six in the existing 85.90-second
opening and a longest gap of 2.04 seconds. It also flagged a possible extra
“crowd” near 0:55 in the existing take. Those gaps are word-timestamp estimates. Breath loudness,
emphasis and pronunciation still need a listening pass.

The isolated old and new takes, script comparison, Whisper output, preview
clips and check logs are in `out/obama_bailout/voice_review/`. Run
`python projects/obama_bailout/scratch/voice_review.py` from Paige Studio for
the two-passage comparison. The full audition text is in
`cold_open_reference.txt` in the evidence folder.

For a full voice replacement, prepare chapter inputs from `script.final.md`
so the four editorial wording changes carry forward. Generate into a separate
candidate directory, transcribe without supplying the answer as a prompt,
review the differences and listen to chapter starts, names, numbers and
transitions. Align the accepted voice before rebuilding scenes. A changed
voice invalidates the existing word hash and requires new timing anchors for
editorial blocks, motion cues, music, chapters and Shorts.

## Picture and pacing

- The cold open is unnumbered. Iowa is chapter 1 of 7 and the title stays
  visible for its full 2.37-second shot. The following shot shows the
  registered Iowa City caucus photograph.
- Close-host coverage went from 56 shots and 566.10 seconds to 43 shots and
  395.55 seconds. The cuts replace the strongest clusters with a fundraising
  flow, a campaign message, staged news beats, an archival portrait and
  timed policy graphics. The two-second duplicate donor card was merged.
- The new opening uses warm and cool lighting, room and floor detail, shadows
  under the moving characters and slow camera pushes in the illustrated sets.
- The old master passed a technical decode. That check did not establish
  narration performance or how the edit feels over an entire chapter.

Checker: zero errors, 73 warnings including five remaining close-host clusters.
Sync audit: zero errors and zero warnings. Keep reviewing those clusters when
the new voice is aligned. The pre-revision scenes snapshot is
`out/obama_bailout/final_edit/pre_review_polish.scenes.json`. The project builder
and final-edit helper apply `scratch/review_polish.py` against the current
timing-bound edit.

## Verified deliverables

- `revised_opening_preview.mp4` runs 93 seconds at 960×540 and covers the new
  lighting, camera and numbered Iowa chapter card with the existing narration.
- `cold_open_speed_1.2.wav` is the separate audition. `cold_open_current.wav`
  is the current voice-only reference. The two Whisper reports accompany them.
- Edge verified the two collapse controls, preview resizing, timeline zoom
  and scroll retention, and persistent shot collapse after reloading.
- Type checking and all 22 animation test files passed. Shared changes were
  pushed to `paige` at `a570379`.
