# Episode 13 final edit

## Current state

**Playback follow-up:** [Episode 13 revision](EPISODE13_REVISION.md) tracks the newer editable cut and narration audition. The export verified below is the previous master.

Delivered locally in the Episode 13 `final/` folder. `obama_bailout.mp4`
contains 86,265 frames at 1920×1080 and 30 fps, with 48 kHz AAC.
It runs 47:55.50 and passed a full audio and video decode. Measured output
is -16.0 LUFS and -1.4 dBTP. SHA256 and the exact scene manifest fingerprint
are saved in `out/obama_bailout/final_edit/delivery.json`.

The 85.90-second opening preview uses the same mastered audio and ends at
frame 2,577, before the next chapter. Ten vertical Shorts also passed full
decodes. Their sampled captions and hooks were inspected in
`shorts_contact.jpg` in the same evidence folder.

## Authorization and scope

On November 11 the owner asked to finish Episode 13 autonomously, create an
animated intro, change scenes as needed and deliver a watchable video while
they slept. This reopened production after the earlier studio-only work.
The export runs with `--force` under that instruction. Owner sign-off fields
have not been changed.

The source-only renderer commit is `4e95894` on `paige`, pushed to
`origin/paige`. Episode media and local project data stay outside Git.

## Applied editorial work

- Replaced the cold-open host boards with an original perspective corridor,
  planted walk, matched illustrated meeting room, gold chairs, seated profiles,
  night skyline and a multi-depth crowd.
- Used the genuine Oval Office and Grant Park photographs as historical anchors.
- Added a wide/tight meeting sequence, a calendar time jump, a documented speech
  quote and a sourced correction of the birther claim.
- Retained the earlier three-page Treasury draft and purchase-mechanism passage.
- Replaced the payroll board's long blank lead-in with a full-screen series
  using a specified BLS data vintage. The first point and axis provide context
  while the narration introduces the Bureau of Labor Statistics.
- Added headings to nine statistics boards. Added setup cards to two
  fundraising counters and moved the Reserve Primary Fund setup forward.
- Removed six sub-second standalone text flashes by holding the preceding shot
  through the final spoken syllable or sentence.
- Kept the existing score and 26 speech-aware effects in the final mix.
- Prepared a title, description, real scene-derived chapters, tags and two
  archival-source thumbnail candidates in the episode's `final/` folder.

The cut contains 300 scenes over 2,875.48 seconds. It uses the clothed original
Paige in all 133 presenter shots (121 boards and 12 kinetic cut-ins). The
legacy conversational keys were reauthored as stand, explain or think. Board
geometry, text reveals and the corners' entrance timings are preserved. The
four remaining paper stages contain archival portraits with no actors.
The three new environments carry an illustration label.

## Narration pickups

Voice Studio was available at `127.0.0.1:3900`, using the episode's existing
`a7fd0a04` profile, speed 1.1 and 64 steps.

| Replaced interval | Reason |
| --- | --- |
| 23.69–30.86 | Replaced the unsupported account of aides watching through the glass with a general handover statement. |
| 39.52–44.86 | Described thousands in the park and surrounding streets without treating the whole estimate as the audience on one lawn. |
| 75.26–85.90 | Updated the opening question to match that crowd wording. |
| 1392.24–1402.075 | Replaced payroll figures whose data vintage was unclear with a qualitative sentence tied to the explicitly sourced graph. |

`scratch/finish_voice.py` creates `audio/voice.final.wav`,
`audio/voice.final.words.json` and `audio/voice.final.levels.json`.
The original WAV and word file remain available for rollback. Each take is
fitted into its interval with pitch-preserving tempo adjustment, local level
matching and edge fades. Faster Whisper small.en transcribed the fitted takes.
The final script is `script.final.md`.

## Source decisions

The meeting graphic uses Trump's stated expectation of 10–15 minutes and
approximately 90 minutes actually spent together. The original narration says
ten minutes. Both official sources are saved here for the next editor.

- [White House meeting remarks, November 10, 2016](https://obamawhitehouse.archives.gov/the-press-office/2016/11/10/remarks-president-obama-and-president-elect-trump-after-meeting).
- [White House press briefing, November 10, 2016](https://obamawhitehouse.archives.gov/the-press-office/2016/11/10/press-briefing-press-secretary-josh-earnest-11102016/).

The payroll series uses the February 6, 2009 benchmark table. Seasonally adjusted
monthly losses are 380,000 for October, 597,000 for November and 577,000 for
December 2008. The data vintage is displayed in the source footer. Later
benchmark revisions can give different figures. [BLS Employment Situation, Table B](https://www.bls.gov/news.release/archives/empsit_02062009.htm).

The correction card's Honolulu birthplace comes from the state health
department's statement. [Hawaii Department of Health, April 27, 2011](https://health.hawaii.gov/vitalrecords/files/2013/05/News_Release_Birth_Certificate_042711.pdf).

The later election-night passage retains the existing 240,000 figure. Contemporary
reporting describes it as the city estimate across Grant Park and nearby areas.
The introduction's new wording avoids narrowing it to the official rally lawn.
[ABC7 contemporary reporting](https://abc7chicago.com/archive/6489707/),
[WBEZ contemporary reporting](https://www.wbez.org/2008/11/05/nearly-a-quarter-of-a-million-fill-grant-park-for-obama-victory-rally).

## Checks and evidence

- `npm run typecheck` passed.
- `npm run animationtest` passed all 22 test files.
- `npm run check -- obama_bailout` reports zero errors and 68 warnings.
- `npm run syncaudit -- obama_bailout` reports zero errors and zero warnings.
- A 94-second opening clip was rendered with narration and music. A 34-second
  clip of the Iowa chapter verified the clothed host in the actual board layouts.
- Full-resolution frames from the actual export chunks were inspected. The
  first pass exposed head cropping in single-character close-ups, which was
  corrected by reducing the scene's actor scale.
- The two title/thumbnail proofs and chapter checks passed. At phone size the
  single-image signing crop keeps the subject clearer than the document layout,
  so it supplies the recommended thumbnail.

The remaining checker warnings include 36 open asset requests that are unused
in this cut, numeric context not spoken verbatim, legacy typed-text differences
and two repeated archival pictures. The same Grant Park photograph returns in
the election chapter. The Capitol appears in both the bailout and stimulus
passages. These callbacks are retained for their event/location context. There
are no numbered placeholder image references in the active manifest. This run
verified the changed claims and reused the episode's prior research for the
rest of the script.

Exact logs and image proofs are in `out/obama_bailout/final_edit/`.

## Resume and rollback

1. Read this file and inspect `scenes.json`, the render log and the current Git
   diff before changing anything.
2. The immutable starting snapshots are
   `out/obama_bailout/final_edit/baseline.scenes.json`,
   `baseline.edits.json`, `baseline.plan_scenes.py` and `baseline.script.md`.
3. To revise the final pickups, edit the local takes or `scratch/finish_voice.py`, run
   it, and then run `scratch/finish_edit.py`. The latter rewrites the editorial spec
   with the exact current word-file SHA256.
4. `scratch/finish_edit.py` starts from the snapshots and prepares a checked
   candidate before writing the spec and manifest. Incorporate later manual
   changes before rerunning the helper.
5. `plan_scenes.py` is anchored to the original voice for sentence indexing.
   It switches to the final voice and matching editorial spec after materializing
   the original scenes. The full builder was not rerun during this export
   because it can rewrite working assets and notes.
6. Run checker, sync audit and a short preview before exporting a revised cut.
   Completed unchanged full-resolution chunks are reused on a repeat export.
7. For the original cut, restore the baseline manifest and editorial spec
   together. Keep the baseline original word file and WAV. Restore the baseline
   planning script too if continuing from that version.
8. The renderer can be reverted with `git revert 4e95894`. A source revert does
   not remove the local episode's new setting references. Restore or adapt the
   local manifest before rendering against the older source.


## Audio mastering and delivery

The scene mix was measured at approximately -20.8 LUFS. The master uses a
measured two-pass loudness adjustment targeting -16 LUFS and -1.5 dBTP,
with a short final fade after the last word. The master retains the mix
balance and original picture packets. Export duration is 2,875.50 seconds
at 30 fps. The audio track is AAC at 48 kHz.

1. Generate the uncompressed mix with
   `python agents/sound/sound.py obama_bailout mix out/obama_bailout/final_edit/delivery.mix.wav`.
2. The analysis pass uses
   `loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json`. Copy the measured input
   parameters and target offset from `master_analysis.log`.
3. Encode `delivery.m4a` with the same targets, measured parameters,
   `linear=false`, `atrim=duration=2875.5`,
   `afade=t=out:st=2874.9:d=0.6`, 48 kHz AAC and 192 kb/s.
4. `scratch/final_delivery.py` remuxes the completed video with this audio,
   decodes the entire result and replaces the local delivery with the
   verified master. It also updates the cold-open clip from the same source.
5. The Shorts plan uses ten sentence-complete excerpts from the final
   narration. The renderer cuts them from the mastered long video and
   adds captions, hooks and the standard end card. The upload sheet will
   need the long video's related-video link after it goes live.

The first completed export was used as a visual check. It exposed the legacy
host in the main chapters. The second export uses the original host throughout.
Three cached ranges were carried forward after comparing exact scene data and
checking that no presenter was visible in their transition windows.
