# Task list for Codex (checked by Claude)

Owner rule, 13 Nov 2026: Claude's limit is kept for engine design and for checking work. Everything that follows written rules goes to **Codex**, one task per chat. This file is the single list: what to do, the prompt to paste, and what Claude checks before a task counts as done.

**Engine first (owner, 13 Nov 2026):** T1 is paused. The current work, with Codex tasks K1 to K6, is in `ENGINE_BUILD_PLAN.md`.

## How the loop works

1. **Owner** opens a new Codex chat in this repo and pastes the task's prompt (the grey box).
2. **Codex** does the task, commits locally on branch `paige`, and ends with the report in the format below.
3. **Owner** pastes that report to Claude (or just says "check T4").
4. **Claude** checks the commit against the task's "Accept when" list: reads the diff, runs the checks, looks at the stills. The verdict is one of:
   - **PASS**: Claude ticks the box here.
   - **FIX**: Claude writes a short follow-up prompt naming the exact file, shot or line and what is wrong. The owner pastes it into the same Codex chat.
   - **TAKE OVER**: after two failed fixes, or when the problem is how something looks, Claude does it and notes why under "Lessons" so the next prompt is better.
5. New work found on the way goes to the bottom of the task list, not into the current task.

Codex is not used for design (how a drawing, a set or a character looks) or for facts (it must never write a figure, date or quote that is not already in the script or the research pack).

## Rules for every task

- Read `CLAUDE.md` (repo root) first. For history-format work also read `paige_studio/ZIRO_STYLE_BIBLE.md`.
- Do not render video. Do not push. Do not download anything. Do not touch delivered projects (Videos 01 to 10) or `tools/`.
- Do not edit `paige_studio/engine/` unless the task says so by file name.
- Never invent facts, quotes or figures. On-screen text comes from the script's own wording.
- Touch only the files the task names. Do not reformat, rename or "tidy" anything else.
- If the engine cannot draw what a shot needs, do not work around it in code: add a line under "Engine requests" at the bottom of this file and use the nearest existing template.
- Commit locally on branch `paige` with a plain one-line message. One task, one commit.

## Report format

End every task with exactly this, filled in:

```text
TASK: T<n>
COMMIT: <hash>
FILES CHANGED: <list>
COMMANDS RUN: <each command, and the last 10 lines it printed>
STILLS: <paths of contact sheets, or "none">
NOT DONE / UNSURE: <anything skipped, guessed or failing; "nothing" if none>
ENGINE REQUESTS: <lines added to HANDOFF_TASKS.md, or "none">
```

## Task list

- [x] T1 chapter 1 done
- [x] T1 chapter 2 done

Production (Video 13, project `obama_bailout`):

- [ ] **T1. Beat sheet for the rest of the video**, one chapter per chat (the first 2:28 is done)
- [ ] **T2. Re-voice paragraphs the owner says are mispronounced** (waits for the owner's list)
- [ ] **T3. Chart wording check at the Iowa poll shot**

Tools:

- [ ] **T4. Align report compares against `script.final.md`**
- [ ] **T5. Check the voice chunk files against the final script before voicing**
- [ ] **T6. Layout check covers map labels and pins**
- [ ] **T7. Music bed for the history format** (owner judges it by ear)
- [ ] **T8. Link check for the markdown files**

Stays with Claude (design, or needs the owner's yes):

- M13 siege close-up map shot (a terrain download per place; waits for an episode with a siege).
- Any new drawn thing: props, sets, costumes, templates. Codex files an engine request instead.
- Anything under "Engine requests" below.

---

## T1. Video 13 beat sheet, chapter by chapter

Do one chapter per chat so the context stays small. Change the chapter number in the prompt.

```text
Read paige_studio/HANDOFF_TASKS.md: "Rules for every task" and "Report format". Then do T1 for
CHAPTER <N>. Work only inside paige_studio/projects/obama_bailout/.

Read first, in this order:
1. CLAUDE.md (repo root), section 2 (never invent facts).
2. paige_studio/ZIRO_STYLE_BIBLE.md: sections 2, 4, 12 (beat sheet row and filling rules),
   15 ("Beat sheets", "Scene shots", "Map shots", "Card shots"), 17 to 17.5, and every
   paragraph after 17.5 dated 13 Nov 2026 (props in hands, layout check, more props, C09
   cross-section, M08 world overview, era wardrobe packs, the sea set).
3. paige_studio/projects/obama_bailout/beats.json: the shots already written are the model to
   copy for style, density and how "@spoken words" anchors are used.
4. paige_studio/projects/obama_bailout/script.final.md (the wording that was voiced).
5. paige_studio/engine/src/history/types.ts (read only: the exact fields each shot may use).

Task: extend beats.json with the shots for CHAPTER <N> of the script, continuing straight after
the last existing shot. Narration files are already set at the top of beats.json; do not change
them. Move the top-level "until" phrase to the last words of the chapter you finish.

Rules for the shots:
- One shot per sentence or clause, aim for 4 to 6 seconds. Never the same template three shots
  running. Back to the studio at least every 20 seconds. A map shot the first time a place is
  named. A date spotlight when the year jumps. A chapter scroll at the chapter start.
- A gag or visual metaphor at least every 90 seconds ("gag": true).
- Every label, pin, pill, stamp and pose lands on its word with "@words" anchors. No typed times.
- On-screen text uses the script's own words and figures. Nothing invented, nothing rounded.
- No picture file is used twice anywhere in the video. Use only pictures that already exist in
  projects/obama_bailout/assets/. If a shot needs a picture that is not there, use a drawn
  template instead and list the picture under NOT DONE / UNSURE as "Pictures wanted".
- Reuse the sets and terrains already defined at the top of beats.json; add a new set only from
  the item kinds that exist in engine/src/history/Sets.tsx. Cast names only from CAST in
  engine/src/history/Cast.tsx; real people only by the names already there.
- Sound follows the existing mapping; do not add sound fields.

After writing, run from paige_studio/:
    npm run beats -- obama_bailout
Fix every error and warning it prints (words not spoken in the shot, missing files, pacing,
layout). Then run:
    python agents/sound/history_sfx.py obama_bailout
    python agents/sound/history_mix.py obama_bailout
    npm run beats -- obama_bailout
Then make stills (no video): one still per new shot with
    node out/history_format/stills_props.mjs  (see bible section 17 for the arguments)
and stitch them into contact sheets with PIL under out/history_format/obama_bailout/ch<N>/.
Look at every sheet yourself and fix overlapping labels, text off the frame, and actors
standing on top of each other. Tick progress in HANDOFF_TASKS.md as "T1 chapter <N> done".
```

**Accept when:** `npm run beats -- obama_bailout` ends with no errors and no unexplained warnings; median shot 4 to 6 s; no template three times running; a studio shot at least every 20 s; every on-screen word is in `script.final.md` (Claude spot-checks ten shots against the script); no picture file appears twice; no typed times; nothing outside the project folder changed; the contact sheets show no overlap, nothing off the frame, and the shot shows what the voice is saying at that moment.

## T2. Re-voice mispronounced paragraphs

Only after the owner has listened and named the words. Words flagged by the transcription (may be fine by ear): 12:45 "chanting", 13:46 "Couric", 15:25 "Gayle", 15:41 "ma'am", 18:43 "insuring".

```text
Read paige_studio/HANDOFF_TASKS.md: "Rules for every task" and "Report format". Then do T2 in
project obama_bailout. Read paige_studio/ZIRO_STYLE_BIBLE.md section 17.5 first: it gives the
exact voicing method. Voice Studio must be running on http://127.0.0.1:3900 (stop and ask the
owner to start it if it is not alive).

The owner says these words are mispronounced in audio/voice.clean.wav: <LIST WITH TIMES>.

For each one: find its chapter in "01_ACTIVE_PRODUCTION/13 - Obama to Trump Part 1 - The
Bailout/voiceover_chunks/", re-voice that whole chapter with
    python agents/voice/voice.py obama_bailout gen <chapter> --force
(if the word is still wrong, respell only that word phonetically in the chunk file, note the
respelling under NOT DONE / UNSURE, and voice again). Then, from paige_studio/:
    python agents/voice/voice.py obama_bailout join
    python agents/voice/clean.py obama_bailout --in audio/voice.wav
    python agents/align/align.py obama_bailout --audio audio/voice.clean.wav --no-tighten
    npm run beats -- obama_bailout
    python agents/sound/history_sfx.py obama_bailout
    python agents/sound/history_mix.py obama_bailout
    npm run beats -- obama_bailout
Never cut or shorten a pause. Never change the voice speed. Re-voicing changes every later
timing, so the beat sheet must compile again with no errors; fix any "@words" anchor that no
longer matches. Report the new total length and the noise floor before and after.
```

**Accept when:** only the named chapters were re-voiced; speed and profile unchanged; the align report shows zero script differences in those chapters; pauses are the set lengths; the beat sheet compiles clean; the owner confirms by ear.

## T3. Chart wording at the Iowa poll shot

```text
Read paige_studio/HANDOFF_TASKS.md: "Rules for every task" and "Report format". Then do T3.
File: paige_studio/projects/obama_bailout/beats.json. Find the chart shot with the pills "John
Edwards", "Hillary Clinton" and "level, roughly 30% each". Open script.final.md and the research
pack in "01_ACTIVE_PRODUCTION/13 - Obama to Trump Part 1 - The Bailout/" and find the recorded
Iowa caucus figures and their source. If sourced figures exist there, put the exact figures on
the bars and pills. If the script only says "roughly thirty percent each", keep the bars equal
and keep the pill as it is. Never take a figure from memory or the web. Run
`npm run beats -- obama_bailout`, make one still of the shot, check nothing overlaps, and report
what you found (quote the source line and its file) and what you changed.
```

**Accept when:** the report quotes the source line and file for any figure used; the figure on screen matches it exactly; or the shot is unchanged with the reason given.

## T4. Align report against the final script

```text
Read paige_studio/HANDOFF_TASKS.md: "Rules for every task" and "Report format". Then do T4.
Read paige_studio/agents/align/align.py. Its report compares the transcription with
projects/<name>/script.md. Add an option `--script <file>` (default: script.final.md when it
exists, else script.md) and print which file was used. Change nothing else in its behaviour.
Before changing anything, copy the current word timings file and note its SHA-256. Test with
    python agents/align/align.py obama_bailout --audio audio/voice.clean.wav --no-tighten
and confirm the word timings file has the same hash as before and only the report changes. Add
one line to paige_studio/CODEMAP.md.
```

**Accept when:** the diff touches only `align.py` and one line of `CODEMAP.md`; both hashes are in the report and match; the report names the script file used; running without `--script` on a project that has no `script.final.md` still works.

## T5. Chunk-versus-script check before voicing

```text
Read paige_studio/HANDOFF_TASKS.md: "Rules for every task" and "Report format". Then do T5.
Background: Video 13 was voiced from chunk text files that still held four lines the final
script had replaced (ZIRO_STYLE_BIBLE.md section 17.5). Write
paige_studio/agents/voice/check_chunks.py:
    python agents/voice/check_chunks.py <project>
It reads the chunk files that voice.py would voice (reuse voice.py's config() and chapters()),
reads the project's script.final.md (or script.md), strips markdown headings and notes,
normalises spaces and quotes, and prints every sentence that is in the chunks but not in the
script and every script sentence missing from the chunks, with the chunk file name. Exit code 1
if any differ. Make voice.py refuse to voice when it fails unless --force is
given. Test on obama_bailout (expect no differences now), then prove it catches a change: edit
one word in a copy of a chunk file in a temp folder, show the failing output, and leave the
real files untouched. Add a row to paige_studio/CODEMAP.md and one line to ZIRO_STYLE_BIBLE.md
section 17.5.
```

**Accept when:** clean run on `obama_bailout` exits 0; the planted change is reported with the file name and exits 1; `voice.py` stops without `--force`; no chunk or script file in the repo changed.

## T6. Layout check covers map labels and pins

The one task here that edits the engine, and only this file: `engine/src/history/layout.ts` (plus `beats.ts` if a helper must be exported). It is a check, not a drawing.

```text
Read paige_studio/HANDOFF_TASKS.md: "Rules for every task" and "Report format". Then do T6.
Read paige_studio/engine/src/history/layout.ts (the layout check that `npm run beats` runs) and
engine/src/history/Map.tsx (how a map shot projects longitude and latitude to the screen:
viewAt, projector, view.stretch, and where pin labels and labels are drawn and at what size).
The bible paragraph "Layout check" says map labels are not checked. Add them:
- For each map shot, project every pin label, label, "say" event and stamp to screen pixels at
  the start view and at the end view of the push, using the same maths as Map.tsx (move the
  projection helpers into a small file both can import if needed; do not change what Map.tsx
  draws).
- Warn, in the same style as the existing warnings (shot number and the text), when a label is
  off the frame, when two labels overlap while both are on screen, when a label covers the date
  tag, and when a label sits under Paige's head-and-shoulders corner (host: true; measure her
  box from Map.tsx).
- Text width uses the existing estimate from the letter count.
Add tests beside the existing history tests (engine/previews/history_*.test.ts shows the
style): one clean map shot with no warnings, and one planted case for each of the four
warnings. Run the tests, `npx tsc --noEmit -p .`, and `npm run beats -- obama_bailout`; list
any new warnings it prints for the existing Video 13 shots but do not edit beats.json. Update
the "Layout check" paragraph in ZIRO_STYLE_BIBLE.md in one sentence.
```

**Accept when:** stills of `engine/previews/history_maps.tsx` are pixel-identical before and after (Claude compares four frames); five tests pass; type-check clean; each warning on real Video 13 shots is a true problem when Claude looks at the still (false alarms mean FIX).

## T7. Music bed for the history format

```text
Read paige_studio/HANDOFF_TASKS.md: "Rules for every task" and "Report format". Then do T7.
Read paige_studio/agents/sound/sound.py (make_music: synth music, one mood per chapter, ducked
under the voice, written from scenes.json), agents/sound/history_sfx.py and
agents/sound/history_mix.py (the history format's effects track and final mix to -16 LUFS,
driven by beats.json and its cue list), and ZIRO_STYLE_BIBLE.md section 15 rows "Sound
effects", "Final mix" and "Music bed".
Task: give the history format a music bed without changing the long-video path.
- New file agents/sound/history_music.py: `python agents/sound/history_music.py <project>
  [--under 26] [--moods calm,tense,...]`. It takes chapter start times from the chapter shots
  in the compiled beat props (the same file history_sfx.py reads), reuses sound.py's music
  generator functions by import (do not copy them), and writes audio/music.history.wav the
  length of the narration: one mood per chapter, 26 dB under the voice while she speaks,
  rising 4 dB in pauses longer than 0.6 s, a 1.5 s fade at each chapter change and at the end.
- history_mix.py: add `--music` to mix that file in before loudness normalisation. Without the
  flag its output must be byte-identical to before (prove with a hash).
- No new sound effects, no bumps, no game blips (rules/MISTAKES.md and the owner's removed
  sounds). No video render. Write a 60 s excerpt of the mix from 0:00 to
  out/history_format/obama_bailout/music_excerpt.wav for the owner to hear.
Add a row to CODEMAP.md and replace "not built for this format" in the bible's "Music bed" row
with "built; owner has not judged it by ear yet".
```

**Accept when:** the hash proves the no-flag mix is unchanged; the mixed file measures -16 LUFS within 0.5; music sits at least 24 dB under the voice in speech (Claude measures three spots); no clipping; `sound.py` is unchanged; then the **owner listens** to the excerpt, and that is the real sign-off.

## T8. Link check for the markdown files

```text
Read paige_studio/HANDOFF_TASKS.md: "Rules for every task" and "Report format". Then do T8.
On 13 Nov 2026, 38 markdown files moved from paige_studio/ into paige_studio/docs/ and
paige_studio/docs/log/. Write paige_studio/cli/checkLinks.ts and an npm script
"doclinks": it reads every git-tracked .md file under paige_studio/ except projects/ and
node_modules/, finds markdown links and backticked paths that end in .md, resolves each one
(relative to the file, and if that fails relative to paige_studio/), and prints file, line and
target for each one that does not exist. Exit code 1 if any are broken. Then fix the broken
links it finds in CODEMAP.md, README.md, rules/, agents/ and review/README.md by pointing them
at the file's new place. Do not edit the text of anything inside docs/log/ (those are dated
records; list their broken links in the report instead). Do not move, rename or delete any
file.
```

**Accept when:** `npm run doclinks` exits 0 outside `docs/log/`; the diff changes only link targets, never wording; no file moved or deleted.

---

## Lessons (what a prompt needed after a FIX or TAKE OVER)

- (none yet)

## Engine requests

Things a production task needed that the engine cannot draw yet. One line each: date, video, timecode, what was needed. Claude works through this list.

- (none yet)
