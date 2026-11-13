# Handoff tasks (for another model, in another chat)

Owner rule, 13 Nov 2026: the expensive model works only on **improving the history engine** (`engine/src/history/`, the Ziro History format). Everything on this list is production work that follows written rules, so it goes to a cheaper model in its own chat. Paste one prompt per chat. Tick a task off here when it is done.

Rules that apply to every task below (they are repeated in each prompt so a prompt can be pasted alone):

- Read `CLAUDE.md` (repo root) and `paige_studio/ZIRO_STYLE_BIBLE.md` first.
- Do not render video. Do not push. Do not touch projects 01 to 10 (delivered). Do not edit anything in `paige_studio/engine/` or `tools/`.
- Never invent facts, quotes or figures. On-screen text comes from the script's own wording.
- No downloads without the owner saying yes each time.
- If the engine cannot draw what a shot needs, do not work around it in code: add a line to "Engine requests" at the bottom of this file and use the nearest existing template.

## Task list

- [x] T1 chapter 1 done
- [x] T1 chapter 2 done

- [ ] **T1. Video 13: beat sheet for the rest of the video on the new voice** (about 47 minutes left; the first 2:28 is done)
- [ ] **T2. Video 13: re-voice paragraphs the owner says are mispronounced**
- [ ] **T3. Video 13: chart wording check at the Iowa poll shot**
- [ ] **T4. Align report: compare against `script.final.md`, not the old `script.md`**
- [ ] **T5. Small tool: diff the voice chunk files against the final script before voicing**

---

## T1. Video 13 beat sheet, chapter by chapter

Do one chapter per chat so the context stays small. Change the chapter number in the prompt.

```text
You are doing production work in the repo MS-paint-Video-Workflow. Work only inside
paige_studio/projects/obama_bailout/. Do not edit paige_studio/engine/ or tools/. Do not render
video, do not push, do not download anything.

Read first, in this order:
1. CLAUDE.md (repo root), section 2 (never invent facts).
2. paige_studio/ZIRO_STYLE_BIBLE.md: sections 2, 4, 12 (beat sheet row and filling rules),
   15 ("Beat sheets", "Scene shots", "Map shots", "Card shots"), and 17 to 17.5.
3. paige_studio/projects/obama_bailout/beats.json: the 27 shots already written are the model
   to copy for style, density and how "@spoken words" anchors are used.
4. paige_studio/projects/obama_bailout/script.final.md (the wording that was voiced).
5. paige_studio/engine/src/history/types.ts (read only: the exact fields each shot may use).

Task: extend beats.json with the shots for CHAPTER <N> of the script, continuing straight after
the last existing shot. Narration files are already set at the top of beats.json
(audio/voice.paced.clean.wav and its .words.json); do not change them. Move the top-level
"until" phrase to the last words of the chapter you finish.

Rules for the shots:
- One shot per sentence or clause, aim for 4 to 6 seconds. Never the same template three shots
  running. Back to the studio at least every 20 seconds. A map shot the first time a place is
  named. A date spotlight when the year jumps. A chapter scroll at the chapter start.
- A gag or visual metaphor at least every 90 seconds ("gag": true).
- Every label, pin, pill, stamp and pose lands on its word with "@words" anchors. No typed times.
- On-screen text uses the script's own words and figures. Nothing invented, nothing rounded.
- No picture file is used twice anywhere in the video. Use only pictures that already exist in
  projects/obama_bailout/assets/. If a shot needs a picture that is not there, use a drawn
  template instead and list the picture under "Pictures wanted" in your report.
- Reuse the sets and terrains already defined at the top of beats.json; add a new set only from
  the item kinds that exist in engine/src/history/Sets.tsx.
- Sound follows the existing mapping; do not add sound fields.

After writing, run from paige_studio/:
    npm run beats -- obama_bailout
Fix every error and warning it prints (words not spoken in the shot, missing files, pacing).
Then run:
    python agents/sound/history_sfx.py obama_bailout
    python agents/sound/history_mix.py obama_bailout
    npm run beats -- obama_bailout
Then make stills (no video): one still per new shot with
    node out/history_format/stills_props.mjs  (see bible section 17 for the arguments)
and stitch them into contact sheets with PIL. Look at every sheet yourself and fix overlapping
labels, text off the frame, and actors standing on top of each other.

Report: number of shots added, median shot length, shots per minute, the checker's final output,
the paths of the contact sheets, "Pictures wanted", and anything the engine could not draw
(also append those to "Engine requests" in paige_studio/HANDOFF_TASKS.md). Tick T1 progress in
that file as "chapter <N> done". Commit locally on branch paige; do not push.
```

## T2. Re-voice mispronounced paragraphs

Only after the owner has listened and named the words. Words flagged by the transcription (may be fine by ear): 12:45 "chanting", 13:46 "Couric", 15:25 "Gayle", 15:41 "ma'am", 18:43 "insuring".

```text
Repo MS-paint-Video-Workflow, project obama_bailout. Do not render video, do not push, do not
edit paige_studio/engine/. Read paige_studio/ZIRO_STYLE_BIBLE.md section 17.5 first: it gives
the exact voicing method. Voice Studio must be running on http://127.0.0.1:3900 (ask the owner
to start it if the script says it is not alive).

The owner says these words are mispronounced in audio/voice.paced.clean.wav: <LIST WITH TIMES>.

For each one: find its chapter in "01_ACTIVE_PRODUCTION/13 - Obama to Trump Part 1 - The
Bailout/voiceover_chunks/", re-voice that whole chapter with
    python agents/voice/paced.py obama_bailout <chapter> --unit paragraph
(if the word is still wrong, respell only that word phonetically in the chunk file, keep a note
of the respelling at the top of your report, and voice again). Then, from paige_studio/:
    python agents/voice/paced_join.py obama_bailout
    python agents/voice/clean.py obama_bailout --in audio/voice.paced.wav
    python agents/align/align.py obama_bailout --audio audio/voice.paced.clean.wav --no-tighten
    npm run beats -- obama_bailout
    python agents/sound/history_sfx.py obama_bailout
    python agents/sound/history_mix.py obama_bailout
    npm run beats -- obama_bailout
Never cut or shorten a pause. Re-voicing changes every later timing, so the beat sheet must
compile again with no errors; fix any "@words" anchor that no longer matches. Report the new
total length, the noise floor before and after, and the checker output. Commit locally.
```

## T3. Chart wording at the Iowa poll shot

```text
Repo MS-paint-Video-Workflow, file paige_studio/projects/obama_bailout/beats.json. Do not edit
the engine, do not render, do not push. Find the chart shot with the pills "John Edwards",
"Hillary Clinton" and "level, roughly 30% each". Open script.final.md and the research pack in
"01_ACTIVE_PRODUCTION/13 - Obama to Trump Part 1 - The Bailout/" and find the recorded Iowa
caucus figures and their source. If the sourced figures exist, put the exact figures on the
bars and pills. If the script only says "roughly thirty percent each", keep the bars equal and
keep the pill as it is. Never invent a figure. Run `npm run beats -- obama_bailout`, make one
still of the shot, check nothing overlaps, and report what you found and changed.
```

## T4. Align report against the final script

```text
Repo MS-paint-Video-Workflow. Read paige_studio/agents/align/align.py. Its report compares the
transcription with projects/<name>/script.md. Add an option `--script <file>` (default: use
script.final.md when it exists, else script.md) and print which file was used. Change nothing
else in its behaviour. Test with
    python agents/align/align.py obama_bailout --audio audio/voice.paced.clean.wav --no-tighten
and confirm the word timings file is identical to before (compare hashes) and only the report
changes. Add one line to paige_studio/CODEMAP.md. Commit locally, do not push.
```

## T5. Chunk-versus-script check before voicing

```text
Repo MS-paint-Video-Workflow. Background: Video 13 was voiced from chunk text files that still
held four lines the final script had replaced (ZIRO_STYLE_BIBLE.md section 17.5). Write
paige_studio/agents/voice/check_chunks.py:
    python agents/voice/check_chunks.py <project>
It reads the chunk files that voice.py would voice (reuse voice.py's config() and chapters()),
reads the project's script.final.md (or script.md), strips markdown headings and notes,
normalises spaces and quotes, and prints every sentence that is in the chunks but not in the
script and every script sentence missing from the chunks, with the chunk file name. Exit code 1
if any differ. Make paced.py and voice.py refuse to voice when it fails unless --force is
given. Test on obama_bailout (expect no differences now). Add a row to
paige_studio/CODEMAP.md and one line to ZIRO_STYLE_BIBLE.md section 17.5. Commit locally.
```

---

## Engine requests

Things a production task needed that the engine cannot draw yet. One line each: date, video, timecode, what was needed. The engine chat works through this list.

- (none yet)
