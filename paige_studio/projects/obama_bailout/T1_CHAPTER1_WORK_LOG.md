# T1 — Chapter 1 work log

Date: 13 November 2026. Project: `paige_studio/projects/obama_bailout/`.

The owner confirmed that the placeholder chapter number means **finish Chapter 1**. The owner also explicitly allowed two exceptions: insert the missing chapter scroll into the existing opening and tick the shared `paige_studio/HANDOFF_TASKS.md` outside the project folder.

## Result

- Extended `beats.json` from “Before Iowa” to “hit subscribe”, the final words before Chapter 2.
- Appended 93 shots, covering 147.72–581.10 seconds of the existing narration. Added one chapter scroll; the project now has 121 shots.
- The scroll starts at 86.14 seconds and lasts 1.74 seconds, using the engine’s existing accelerated scroll. The existing Iowa locator starts on “Iowa”; its date spotlight now uses `@January`.
- Left the narration paths, narration audio, word timings, levels, top-level terrains and named sets unchanged. No new sound fields, engine changes, downloads, video renders or pushes.
- Used existing cast names and existing set/prop kinds. A neutral window interior avoids incorrectly showing campaign headquarters inside the Oval Office. The “direct hit to the ship” shot is explicitly a metaphor, not a historical ship attack.
- Rebuilt the effects and final mix, then compiled again. Final compiler: **zero errors, zero warnings**. Mix: **−16.1 LUFS**, measured peak **−1.2 dBFS**.

## Checks and their limits

| Check | Final result |
|---|---|
| Whole compiled programme | 581.1 seconds; 121 shots |
| Whole-programme median shot | 4.5 seconds |
| Appended-shot median | 4.36 seconds |
| Longest appended run without studio | 18.14 seconds |
| Longest gag interval reaching the appended section | 88.24 seconds |
| Three consecutive templates in appended section | none |
| Newly authored numeric timing fields | none; `@spoken words` throughout |
| New cast names absent from CAST | none |
| New displayed words absent from final script | none, checked as words; visual and contextual review supplements this |
| Duplicate picture files | none; four pre-existing photographs remain unique |
| New photographs | none |
| Existing picture paths | all exist |
| Layout/pacing/anchor compiler warnings | none |

The original cold open has a 90.32-second interval between gag starts and a 21.26-second opening before the first studio. These precede this continuation; the original shots are preserved apart from the explicitly approved scroll/Iowa adjustment. The task does not change or fact-check the voiced script. The new section meets the stricter 90-second gag and 20-second studio limits.

## What changed, and where

All paths below are relative to the repository root unless stated otherwise.

| Path | Work |
|---|---|
| `paige_studio/projects/obama_bailout/beats.json` | 93 appended shots, Chapter 1 scroll, word-anchored Iowa split, final `until` phrase |
| `paige_studio/HANDOFF_TASKS.md` | only this task’s progress line: `T1 chapter 1 done`; owner-authorized scope exception |
| `paige_studio/projects/obama_bailout/T1_CHAPTER1_WORK_LOG.md` | this single Markdown report |
| `paige_studio/projects/obama_bailout/audio/history_sfx.wav` | regenerated effects, 119 placed; 184 cues silent; peak 0.15 |
| `paige_studio/projects/obama_bailout/audio/history_mix.wav` | regenerated voice/effects mix, 581.1 seconds |
| `paige_studio/out/obama_bailout/history_props.json` | compiled shots, levels, mouth shapes and final mix reference |
| `paige_studio/out/obama_bailout/history_cues.json` | 303 compiled cues |
| `paige_studio/out/obama_bailout/history_sfx_report.json` | sound placements and skipped/silent cues |
| `paige_studio/out/history_format/obama_bailout/ch1/` | final stills and six PIL contact sheets, as requested |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1.py` | initial append authoring helper |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_refine.py` | staging/pacing revision helper |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_layout.py` | text-width/map-placement revision helper |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_scroll.py` | approved scroll insertion helper |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_visual_fixes.py` | corrections identified by looking at the first seven sheets |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_verify.py` | additional pacing, anchor, cast, asset and script-word audit |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_stills.py` | calls the requested Node renderer and stitches sheets with PIL |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_audit.json` | audit results and narration hashes |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_stills_manifest.json` | exact frame-selection times and shot-to-PNG mapping |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_beats_final.log` | complete final compiler output |
| `paige_studio/projects/obama_bailout/scratch/t1_ch1_stills.log` | complete final still-renderer output |

Authoring/revision helpers are a record of sequential edits, not an idempotent rebuild pipeline. Do not rerun them over the completed beat sheet. `t1_ch1_verify.py` and `t1_ch1_stills.py` are repeatable. Generated audio, compiled props and render outputs follow the repository’s ignore rules; they are on disk rather than committed media.

## Instructions and source files read

Read `CLAUDE.md` first, including section 2. Then read the requested bible sections 2, 4, 12, 15, 17–17.5 and the 13 November additions covering props in hands, layout checks, moving props, cross-sections, world overview, wardrobe packs and the sea set. Read the original beat sheet, `script.final.md`, `types.ts`, `Scene.tsx`, `Card.tsx`, `Cast.tsx`, `Sets.tsx`, `props.tsx`, map/text rendering, compiler/layout checks, still renderer and sound scripts. Also read the handoff rules/report format, CODEMAP, README and production rules.

Historical wording, figures and quotations come from `script.final.md`, not from model memory or web research. The aligned transcript supplies exact anchors, including its split hyphen tokens. Full shot details remain in `beats.json`; the table below identifies every appended shot.

## Visual QA

The initial render produced 97 stills and seven contact sheets. All seven were viewed. Corrections made from that review:

- Trinity’s long map label crossed the left edge: moved the label to the right of its pin.
- Philadelphia and Denver appeared too late to finish typing: held each map through the next clause of the same sentence.
- Shortened or re-anchored late captions: “dry”, “Obama refused”, “Wright’s words”, “anger”, “the issue”, “severing”, “they get bitter”, “guns”, “ten points”, and “mocked as imperial”.
- Removed overlapping money counters; `$25` and the separate “fifty dollars” pill now occupy different positions.
- Kept scene actors spaced apart and labels above their heads.

Final review: all six regenerated sheets were viewed. A last incomplete “or religion” document line was removed, shot 96 was refreshed, and sheet 05 was viewed again. No overlapping labels, text off-frame, or overlapping actors remained in the inspected stills. This is still-frame QA, not playback or an owner sign-off.

## Pictures wanted / not done / unsure

Drawn templates were used rather than inventing pictures or unsupported likenesses. Pictures wanted for future optional improvement:

1. Jeremiah Wright sermon/broadcast material matching the March 2008 passage.
2. Obama delivering the 18 March 2008 race speech. The existing file named `national_constitution_center_obama_speech` is indexed as a **2019 exterior**, not the speech.
3. Wright at the National Press Club on 28 April 2008.
4. The 16 April 2008 Obama–Clinton debate.

Existing Clinton and Denver photos are indexed under CC licences requiring credit; the photo template has no credit field and the requested on-screen text is script-only. This continuation therefore uses drawn/script-text treatments. No image file is used twice. No new engine feature was necessary; no engine request was filed. The original cold-open exceptions above remain outside this chapter continuation.

## Command record

Commands ran from `paige_studio/`, except repository reads, Git commands, the initial authoring helper and the mistakenly located first npm invocation. Repeated checks below are summarized by their final output; failed attempts are documented afterward.

`python projects/obama_bailout/scratch/t1_ch1.py` → `Appended 92 shots; total 119; until hit subscribe.`

`python projects/obama_bailout/scratch/t1_ch1_refine.py` → `Refined appended shots: 95`.

`python projects/obama_bailout/scratch/t1_ch1_layout.py` → `Fitted text and map labels; kept opening rows unchanged.`

`python projects/obama_bailout/scratch/t1_ch1_scroll.py` → `Added Chapter 1 scroll and preserved Iowa pin on its first spoken word.`

`python projects/obama_bailout/scratch/t1_ch1_visual_fixes.py` → `Fixed clipped Trinity label, late lettering, and short holds for Philadelphia and Denver.`

The required final sequence was run after the visual fixes:

```text
npm run beats -- obama_bailout
python agents/sound/history_sfx.py obama_bailout
python agents/sound/history_mix.py obama_bailout
npm run beats -- obama_bailout
```

The effects command printed these three lines:

```text
obama_bailout: 119 effects placed, 184 cues left silent, peak 0.15
  page x1, pop x118
  wrote projects\obama_bailout\audio\history_sfx.wav
```

The mix command printed these two lines:

```text
obama_bailout: -18.7 LUFS -> -16.1 LUFS (target -16.0), peak -1.2 dBFS, effects included
  wrote projects\obama_bailout\audio\history_mix.wav
```

Final compiler’s last ten lines:

```text
  #118   560.24s   4.52s  card
  #119   564.76s   7.88s  studio
  #120   572.64s   5.46s  scene
  #121   578.10s   3.00s  studio
Using the final mix audio/history_mix.wav (rebuild effects and mix if timing changed).

Wrote out\obama_bailout\history_props.json and history_cues.json (303 cues). Nothing was rendered.
Effects track: audio/history_sfx.wav (rebuild it if cue times changed).
Clip (only when the owner asks):
  npx remotion render engine/previews/history_episode.tsx HistoryEpisode out\obama_bailout\history_clip.mp4 --public-dir=projects\obama_bailout --props=out\obama_bailout\history_props.json --scale=0.5
```

The video-render command above is the CLI’s printed suggestion. **It was not run.**

`python projects/obama_bailout/scratch/t1_ch1_verify.py` exits 0 and writes `scratch/t1_ch1_audit.json`; its final lines contain narration paths/hashes and `"errors": []`.

`python projects/obama_bailout/scratch/t1_ch1_stills.py` invokes:

```text
node out/history_format/stills_props.mjs engine/previews/history_episode.tsx HistoryEpisode projects/obama_bailout out/obama_bailout/history_props.json <absolute ch1 output directory> <word-derived times from t1_ch1_stills_manifest.json>
```

The exact argument list is reconstructible from the manifest and helper. Times are calculated from compiled word-anchored shot ends, never hand-authored beat timings. Final still count: 95, comprising 93 appended shots, the new scroll and the adjusted Iowa locator. Final contact sheets: `contact_01.jpg` through `contact_06.jpg`; the earlier `contact_07.jpg` is superseded and removed during final sheet cleanup.

## Resolved execution problems

1. The first `npm run beats` was accidentally issued at repository root and returned `ENOENT` for `package.json`. Reran from `paige_studio/`.
2. The initial refinement helper searched for a JSON key order that differed from the serializer. Fixed the prefix lookup; no partial file write occurred.
3. The additional audit initially treated document `look: paper` as a cast name and checked numeric times in the old shots. Limited timing checks to the appended rows and exempted document appearance values. The original cold-open limits are reported separately rather than hidden.
4. Fixed a stray parenthesis in the new still wrapper before it could run.
5. Webpack rejected the sandbox TEMP path because it contains `!`. Overrode TEMP/TMP for this subprocess only.
6. My first replacement TEMP location was inside the renderer’s public directory, causing recursive temporary copies and `ENOSPC`. Removed only the verified generated `scratch/t1_ch1_temp` tree using PowerShell `Remove-Item -LiteralPath -Recurse -Force`; source assets were untouched. Moved TEMP outside the public directory, under the requested output folder.
7. The sandbox then denied Remotion’s localhost browser connection (`EACCES`). The approved elevated retry rendered still images successfully. No engine or shared renderer edits were made.
8. The first isolated Git staging attempt was denied writes to `.git/objects`. The local-commit operation was retried with the required repository permissions.
9. A final inline Python edit was rejected by PowerShell quoting before writing anything; the caption was corrected with `apply_patch` instead.

## Commit isolation

The repository was already on `paige` with many unrelated staged/unstaged edits. This task uses an isolated temporary Git index to commit its own files and only the added progress line in HANDOFF_TASKS.md. Existing staged changes are preserved, including the larger pre-existing rewrite of that handoff file. No push.

The local commit hash is supplied in the final task report and can be read with `git log -1 --oneline` on `paige`; it cannot be embedded into the same commit’s tracked contents without changing that hash.

## Appended shot inventory

Times are compiled from word anchors. Full shot slots remain in `beats.json`.

| Shot | Start (s) | Length (s) | Template | First spoken words | Gag |
|---|---:|---:|---|---|---|
| 17 | 86.14 | 1.74 | chapter | The dream began |  |
| 18 | 87.88 | 4.54 | map | Iowa on the freezing |  |
| 29 | 147.72 | 6.24 | studio | Before Iowa |  |
| 30 | 153.96 | 3.20 | card | Many assumed |  |
| 31 | 157.16 | 4.36 | studio | The Iowa result |  |
| 32 | 161.52 | 4.10 | map | Three weeks later |  |
| 33 | 165.62 | 5.26 | studio | handing Obama |  |
| 34 | 170.88 | 3.24 | scene | Money poured |  |
| 35 | 174.12 | 5.62 | studio | The campaign raised |  |
| 36 | 179.74 | 4.64 | studio | mostly through online | yes |
| 37 | 184.38 | 5.04 | scene | That broke | yes |
| 38 | 189.42 | 5.87 | scene | The crowds |  |
| 39 | 195.29 | 1.96 | studio | His message was simple |  |
| 40 | 197.25 | 3.21 | studio | He told voters |  |
| 41 | 200.46 | 5.80 | card | were an illusion |  |
| 42 | 206.26 | 6.33 | studio | Then in March |  |
| 43 | 212.59 | 6.75 | map | ABC News broadcast |  |
| 44 | 219.34 | 3.30 | studio | Obama had belonged |  |
| 45 | 222.64 | 6.44 | studio | Its pastor |  |
| 46 | 229.08 | 2.82 | card | He had baptized |  |
| 47 | 231.90 | 3.26 | studio | The title of Obama's book |  |
| 48 | 235.16 | 4.42 | card | came directly |  |
| 49 | 239.58 | 5.20 | card | In the broadcast clips |  |
| 50 | 244.78 | 3.84 | studio | He told his congregation |  |
| 51 | 248.62 | 4.93 | card | had manufactured |  |
| 52 | 253.55 | 5.26 | studio | He said American |  |
| 53 | 258.81 | 4.08 | card | Then he shouted |  |
| 54 | 262.89 | 4.23 | studio | God damn America |  |
| 55 | 267.12 | 5.50 | scene | Inside campaign headquarters |  |
| 56 | 272.62 | 4.68 | scene | David Plouffe called | yes |
| 57 | 277.30 | 5.36 | map | In Pennsylvania |  |
| 58 | 282.66 | 2.88 | studio | dropping Obama |  |
| 59 | 285.54 | 7.86 | scene | For four years |  |
| 60 | 293.40 | 5.78 | card | Now millions |  |
| 61 | 299.18 | 3.38 | studio | Advisers urged |  |
| 62 | 302.56 | 2.76 | studio | fire the pastor |  |
| 63 | 305.32 | 1.50 | card | Obama refused |  |
| 64 | 306.82 | 4.36 | studio | He decided to answer |  |
| 65 | 311.18 | 8.14 | map | He checked into |  |
| 66 | 319.32 | 9.52 | map | On the morning of March |  |
| 67 | 328.84 | 6.84 | studio | Flanked by American flags |  |
| 68 | 335.68 | 2.98 | card | He didn't pretend |  |
| 69 | 338.66 | 6.34 | studio | But he refused |  |
| 70 | 345.00 | 3.54 | scene | Then he did something | yes |
| 71 | 348.54 | 3.32 | card | he validated |  |
| 72 | 351.86 | 3.26 | studio | He described the anger |  |
| 73 | 355.12 | 2.26 | card | rooted in centuries |  |
| 74 | 357.38 | 4.22 | studio | Jim Crow laws |  |
| 75 | 361.60 | 3.78 | scene | But then he turned |  |
| 76 | 365.38 | 5.38 | studio | He pointed out |  |
| 77 | 370.76 | 4.56 | scene | and their pensions vanish | yes |
| 78 | 375.32 | 4.74 | studio | When those families |  |
| 79 | 380.06 | 5.08 | card | their children didn't |  |
| 80 | 385.14 | 3.32 | studio | The speech steadied |  |
| 81 | 388.46 | 3.08 | studio | Editorial boards |  |
| 82 | 391.54 | 4.30 | card | Yet weeks later |  |
| 83 | 395.84 | 6.98 | map | On April 28 |  |
| 84 | 402.82 | 3.30 | studio | Wright mocked |  |
| 85 | 406.12 | 4.12 | card | and accused the Obama |  |
| 86 | 410.24 | 2.60 | card | The performance forced |  |
| 87 | 412.84 | 5.50 | map | The next morning |  |
| 88 | 418.34 | 3.04 | studio | publicly severing |  |
| 89 | 421.38 | 4.12 | card | and expressing outrage |  |
| 90 | 425.50 | 3.38 | card | Days later |  |
| 91 | 428.88 | 4.84 | map | At a private fundraiser |  |
| 92 | 433.72 | 5.06 | studio | why working | yes |
| 93 | 438.78 | 6.44 | studio | Mayhill Fowler |  |
| 94 | 445.22 | 6.34 | card | Obama said |  |
| 95 | 451.56 | 3.54 | card | He added |  |
| 96 | 455.10 | 1.94 | studio | they cling |  |
| 97 | 457.04 | 3.20 | studio | or antipathy |  |
| 98 | 460.24 | 3.98 | card | or anti -immigrant |  |
| 99 | 464.22 | 3.22 | card | as a way |  |
| 100 | 467.44 | 4.49 | studio | The tape leaked |  |
| 101 | 471.93 | 5.82 | studio | Hillary Clinton seized |  |
| 102 | 477.75 | 3.55 | card | John McCain attacked |  |
| 103 | 481.30 | 2.90 | studio | On April 16 |  |
| 104 | 484.20 | 6.60 | map | Obama and Clinton met |  |
| 105 | 490.80 | 3.38 | studio | Moderated by |  |
| 106 | 494.18 | 6.10 | studio | the first forty-five |  |
| 107 | 500.28 | 6.70 | card | Stephanopoulos pressed |  |
| 108 | 506.98 | 3.76 | studio | and his failure | yes |
| 109 | 510.74 | 3.86 | card | Gibson pressed |  |
| 110 | 514.60 | 7.96 | studio | The debate drew |  |
| 111 | 522.56 | 5.78 | scene | but it proved | yes |
| 112 | 528.34 | 4.22 | card | Obama lost |  |
| 113 | 532.56 | 8.14 | scene | On June 3 |  |
| 114 | 540.70 | 2.98 | studio | On August 28 |  |
| 115 | 543.68 | 7.82 | map | eighty-four thousand |  |
| 116 | 551.50 | 6.44 | scene | The stage featured | yes |
| 117 | 557.94 | 2.30 | studio | But the crowd |  |
| 118 | 560.24 | 4.52 | card | The campaign had survived |  |
| 119 | 564.76 | 7.88 | studio | But as the summer ended |  |
| 120 | 572.64 | 5.46 | scene | If you want more |  |
| 121 | 578.10 | 3.00 | studio | take a second |  |

## Final still-command output

The full 95-still render ended with these lines (last 10 of the wrapper output):

```text
still 572.54
still 578.0
still 581.0
out\history_format\obama_bailout\ch1\contact_01.jpg
out\history_format\obama_bailout\ch1\contact_02.jpg
out\history_format\obama_bailout\ch1\contact_03.jpg
out\history_format\obama_bailout\ch1\contact_04.jpg
out\history_format\obama_bailout\ch1\contact_05.jpg
out\history_format\obama_bailout\ch1\contact_06.jpg
95 stills; 6 sheets.
```

A final caption-only refresh used `python projects/obama_bailout/scratch/t1_ch1_stills.py --only=96`; Node printed `still 456.94`, and PIL rewrote the six sheets. The final compile and additional audit both exited 0. `git diff --check` printed nothing.

Final helper: `scratch/t1_ch1_finish.py` builds this inventory, ticks progress, and commits with a separate temporary index. `scratch/t1_ch1_stills_patch.log` records the one-frame refresh. Read-only shell inspection used `Get-Content`, `rg`, `Get-ChildItem`, `git status/diff/show/log/branch/check-ignore`, and Python JSON inspection.

Progress: [x] T1 chapter 1 done. Claude/owner review remains the independent acceptance step.
