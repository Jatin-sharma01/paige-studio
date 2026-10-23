# Ep 04 production postmortem

2026-10-23 · ajit · Live, editable version: https://claude.ai/artifact/BxaCSDaniva6C3UBgrgKSG

Ep 04 took **27 h 43 min** of clock time, from the rule-book message (22 Oct, 22:55) to the ducked music in Resolve (24 Oct, 02:38). Take out the night's sleep and it was **about 19 h 20 min of working time**, and roughly a third of that was not production: about **4 h 45 min of stalls** and about **4 h 30 min of trying looks and undoing them** after the first full preview. All times are the owner's PC clock (IST), the same clock as the git log.

The making steps were fast once their method was right: storyboard 21 min, build of all 402 scenes 20 min, voice 35 min (paragraph mode), render 40 min, Resolve import under 1 min. The time went on deciding the look by building it, and on sessions that stopped or ran twice.

| Measure | Ep 04 |
| --- | --- |
| Clock time, first message to finished timeline | 27 h 43 min |
| Working time (minus the overnight gap 04:06 to 12:30) | about 19 h 20 min |
| Stalls (offline PC, parked sessions, usage limit, waiting on downloads) | about 4 h 45 min |
| Look changes after the first full preview | about 4 h 30 min, 15 changes, 6 of them reversed |
| Commits to main | 53 |
| Final output | 402 shots, 41:59.9, 1.1 GB, voice plus 8 ducked music beds in Resolve |

The three biggest savings for Ep 05: **lock the look before the build** (one sample reel of every scene type, approved once), **run one session per stage directly on the PC** (no cloud-to-PC relays, never two sessions in one folder), and **start the asset download agent at storyboard time** instead of after the build.

## Timeline

"Took" is clock time for the step; "of which lost" is time nothing useful happened (stalls, waits, work later undone).

| # | Step | Clock (IST) | Took | Of which lost | What came out |
| --- | --- | --- | --- | --- | --- |
| 1 | Ep 04 to 10 lineup and long-form rule book | 22 Oct 22:55 to 23:03 | 8 min | none | Rule book doc with 10 decisions |
| 2 | Voice speed test and Voice Studio connection | 00:18 to 00:51 | 33 min | about 10 min (MCP added for the wrong folder) | Speed 0.85, about 155 wpm; align fixes (PR #14) |
| 3 | Music tests on Ep 03's cold hook (ACE-Step, v1 to v6) | 00:52 to 01:40 | 48 min | none, it set the music recipe | v6 recipe, "music always as separate WAVs" rule |
| 4 | Answer the 10 decisions, merge rule book | 01:42 to 01:55 | 13 min | PR merge waits | PR #15 merged |
| 5 | Research pack, fact-check, Gemini cross-check | 01:46 to 02:41 | 55 min | about 10 min (move to the PC mid-step) | research.md, 6 errors caught (PR #16, #17) |
| 6 | Script | 02:41 to 04:06 | 1 h 25 min | 68 min (PC went offline, draft lost) | 6,700 words, 50 sources, written in the cloud in 16 min |
| | Overnight gap | 04:06 to 12:30 | 8 h 24 min | not counted | |
| 7 | Voice-over, check and line timings | 12:36 to 14:20 | 1 h 44 min | about 70 min (session parked, second thread started) | voice.tight.wav 41:59.9, lines.csv with 608 lines |
| 8 | Storyboard and first asset round | 14:46 to 15:26 | 40 min | none | 402 scenes on exact timings; 45 of 84 assets |
| 9 | Animatic notes, then waiting on the download agent | 15:41 to 18:42 | 3 h | about 2 h (session offline, owner away) | Real blurred backgrounds, bigger cast, ASSETS_NEEDED.txt |
| 10 | Build all 402 scenes | 18:42 to 19:02 | 20 min | then 74 min waiting on the download agent | 0 checker errors; preview at 20:16 |
| 11 | Look changes after the preview | 20:26 to 00:56 | 4 h 30 min | 60 min usage limit, plus 3 changes undone | Globe maps, paper prints, smooth zoom, line-stickman cast, cuts |
| 12 | Per-shot render on the PC | 01:03 to 01:43 | 40 min | about 2 min (stopped to switch on the GPU) | 402 MP4 clips and shots.edl |
| 13 | Resolve import, sound effects, music, ducking | 01:49 to 02:38 | 49 min | 20 min (sound effects added, then reverted) | Timeline "Ep04 shots", voice plus 8 ducked music beds |

## Step by step: changes and reversals

Most steps went right first time. The changes piled up in three places: the voice method, the look after the preview, and the audio at the end.

### 1 to 4. Rule book, voice speed, music recipe

- The target moved from "150 wpm" to the measured pace: speed 0.85 gave 155 wpm raw and about 158 after the pause trim, so scripts were sized to 6,600 to 7,300 words.
- Voice Studio's MCP was first added only for the home folder; two commands made it work everywhere.
- Music: v1 to v3, then Vox research, then v4 and v5, then the louder v6. v6 became the recipe. New rule: music is always delivered as separate WAVs.
- The disclaimer card was dropped; it goes in the YouTube description.

### 5. Research

- Research pack, then a full fact-check (6 errors caught, for example Hamilton's "did not *intend* to fire"), then the owner's Gemini review, checked line by line (it named the wrong recipient for Washington's "two hours" letter).
- Midway the owner asked for all work on the PC, so the session switched from cloud to PC.

### 6. Script

- Started on the PC at 02:41. The PC went offline at 03:07 and the draft was never saved. Rewritten in the cloud in 16 minutes after the owner messaged at 03:48.

### 7. Voice-over

- Whole-chapter takes had about 30 doubled words ("the the", "crashes. crashes."), a garbled line in ch 5 ("a Nashtok market") and 3 skipped words.
- **Reversed:** re-voicing whole chapters made it worse, and splicing single sentences was started and then dropped. Voicing **paragraph by paragraph** (184 paragraphs), each read back by Whisper, came out clean first time on every paragraph. That is now the method.
- Pauses over 0.9 s cut to 0.6 s, saving 41 s. Final 41:59.9 at 158 wpm. Files moved into `final_voiceover/`.
- New rule: push straight to main, no PRs.

### 8 to 10. Storyboard, animatic, build

- First plan had too much host (48% against a 30 to 45% target) and was rebalanced toward B-roll.
- archival-footage.com checked and dropped (paid, quote-only).
- Plain backgrounds changed to real pictures, blurred behind the host. Characters 20% bigger, then 1.5 times.
- Flicker on big scans: first fix was 2560 px copies (not enough, see step 11).
- Transitions: hard cuts changed to fades and sideways pushes (later all undone).
- Founders got coat colours (later replaced by the line-stickman cast).
- 39 missing assets written into `ASSETS_NEEDED.txt` for the owner's download agent; the Library of Congress blocks automatic downloads.
- Two downloads held back for licence (NY Fed plaque photo, museum bond scan); the plaque was later replaced by a LOC photo.

### 11. Look changes after the preview (the big one)

| Time | Owner asked | What was done | Outcome |
| --- | --- | --- | --- |
| 20:26 | Portraits are cropped and look bad | Whole picture over a blurred copy of itself | Kept, then upgraded to paper prints |
| 20:26 | Real map in shot 2 | 1812 Eddy map, then 22 scenes on the 1796 Bradley map | **Reversed** by the globe |
| 20:36 | Real-world maps? | Trial: NASA satellite, 1790 borders, talking close-ups | **Rejected** ("I don't like it") |
| 21:01 | Animated maps | Test A vector map with 1790 borders, test B 3D globe | Globe chosen, without the whole-globe opening |
| 21:23 | Globe, place to place | 30 globe shots rendered (22 min) | Kept, now house style |
| 21:57 | Yellowish tint | Parchment theme's sepia filter switched off | Kept |
| 22:08 | White backgrounds; documents don't zoom | Done | White **reverted** 35 min later; no-zoom documents kept |
| 22:12 | Add a stage for the characters | Theatre stage built during the usage limit | **Rejected** at 23:14 |
| 23:14 | Transitions in Resolve; zooms janky | Plan to move zooms into Resolve | **Rejected**: zooms stay in Noesis |
| 23:27 | Zoom and flicker, backgrounds, Ziro PDF, Higgsfield | Plan doc; pictures sized to their slot, slow push, paper grain, paper-print portraits | Paper prints kept; no AI backgrounds |
| 00:00 | Bounce while zooming, shake, cast looks AI | Sub-pixel transforms, no idle sway, line-stickman cast told apart by hat, hair and scarf | Kept |
| 00:12 | Paper colour bad; feet floating | Real CC0 paper scan at 5%, grey backdrop, feet on the bottom edge | Kept |
| 00:38 | Player crops; hands look bad; s010 still janky | Player keeps 16:9; arms ease over 0.7 s; s010 judder explained (24 fps on 60 Hz) | Kept as is, no fps change |
| 00:47 | No slide between identical shots | Same set-up cuts, others fade; dissolve inside the screen box | Fades **replaced** 15 min later |
| 01:03 | Transitions in Resolve; render per shot | All plain cuts, one clip per scene | Kept |

### 12. Render

- Started on the CPU at 01:07; the owner asked to test first, and switching the drawing to the RTX 5070 Ti (ANGLE) made it about 1.8 times faster. 402 clips in 40 min total.
- The clips landed in the Claude app's worktree folder (`.claude\worktrees\objective-pasteur-9a8eda`), which looked like duplicated files.

### 13. Resolve and audio

- Resolve import from the EDL worked first time: 402 clips, no gaps, none offline, within 2 frames of the voice.
- **Reversed:** 276 sound effects made in code (whooshes, paper, pins, chapter hits) were placed, and removed on request 12 min later.
- Music: a misunderstanding ("we don't want AI music") cost a round; then ACE-Step was confirmed OK and made 8 chapter beds in 8 min.
- Resolve's script API can't set clip volume, so the ducking (-16 dB, plus a compressor keyed on the voice) was baked into new WAVs.

## Stalls

About 4 h 45 min went to stalls. Half came from PC sessions that went quiet, and the worst of them also produced duplicate work on the same files.

| When (IST) | Stall | Lost | Cause | Fix for Ep 05 |
| --- | --- | --- | --- | --- |
| 23 Oct 13:05 to 14:14 | Voice session parked mid-job; app restarted, `claude remote-control` tried, a second thread started | about 70 min, plus a full second voicing | The PC session ended its turn while TTS ran in the background, so it was parked; the old thread then woke up and started splicing the same audio files | Long jobs run in the foreground with a timeout; never start a second session in a folder before the first is stopped |
| 23 Oct 19:02 to 20:16 | Build finished, waiting for the download agent to stop writing the asset log | 74 min | Downloads started after the storyboard approval, not with the storyboard | Start the download agent the moment the asset list exists |
| 23 Oct 03:07 to 03:50 (and from 02:41) | Script lost when the PC went offline | 68 min | Work on the PC was not committed as it went | Long writing runs in the cloud; commit each chapter |
| 23 Oct 22:12 to 23:12 | Usage limit hit; the rejected stage was built during it | 60 min | Long single thread with many image reads | Smaller stage threads; contact sheets instead of single stills |
| 23 Oct 12:38 to 12:52 | PC session didn't pick up the job | 14 min | Remote Control session slow to wake | Start the PC session directly in the thread |
| 22 to 23 Oct | PR merge waits (#14 to #17) and web-page approvals (Founders Online, archival-footage.com, GitHub pages) | small each, about 20 min in all | PRs needed a merge; each new site needed an OK | Fixed: push to main. Approve common sites once (founders.archives.gov, loc.gov, wikimedia, archive.org) |
| 23 Oct 20:48 | "Revert the sound effects" message missed until the coordinator flagged it | 6 min | Two owner messages crossed while music was running | Read every new message before reporting |

**Duplicate threads on the same files.** "Episodes 4–10 and rule book" and "Ep 04 voice test" both worked in `audio\` for Ep 04 between 14:14 and 14:17. The old one had voiced all 8 chapters and run the leak check; the new one re-voiced all 184 paragraphs. Half-spliced chapter files are still in `audio\`. Only the paragraph run is used.

**Worktree copy.** The storyboard thread worked in `.claude\worktrees\objective-pasteur-9a8eda`, so the 1.1 GB of shots live only there, and the main folder fell 2 commits behind until it was fast-forwarded.

## Where tokens went

No token counts were logged per step on Ep 04, so this ranking is an estimate from what each step did, biggest first. Rendering, TTS and Whisper cost no tokens; reading, re-reading and rebuilding do.

1. **Deciding the look by building it.** 15 look changes after the preview, each one an engine edit, a re-render and a look at stills or clips. Images are the most expensive thing an agent reads, and the 402-still check was done twice. *Save:* approve the look on one short sample reel before the build, and check with one contact sheet per chapter (8 images, not 402).
2. **One very long thread.** "Ep 04 storyboard and assets" ran 12 hours with 110 replies, and every turn carries that whole history, so late turns cost several times early ones. It also hit the usage limit. *Save:* one thread per stage, each starting from a short handoff file (what's locked, where the files are).
3. **Doing work twice.** The voice was generated twice (whole chapters, then 184 paragraphs), facts were checked three times (pack, fact-check, Gemini), and the stage, the white background, the period-map pass, the satellite trial, the fades and the sound effects were all built and then dropped. *Save:* paragraph TTS from the start; one combined research and fact-check pass; small tests before rollouts.
4. **Cloud-to-PC relays.** On day 1 the cloud thread wrote long instructions for a PC session (about 15 handoffs), so each step was described twice and read twice. The storyboard thread ran on the PC directly and wasted none of this. *Save:* start every PC stage as a session on the PC.
5. **Status chatter.** Questions like "is it pushed?", "how long?" and "is it my GPU?" each woke the biggest thread. Cheap one by one, but each turn re-reads the long history. *Save:* the checklist card shows progress; a fixed status line in each reply (pushed, synced, what's running) answers most of these.

**Measure it next time.** Noesis Studio already has a token counter (PR #13). Logging it at the end of each stage on Ep 05 turns this ranking into real numbers.

## Faster pipeline for Ep 05 onward

With the look locked and one session per stage, Ep 05 should take **about 5 to 6 hours of working time instead of about 19**, most of it unattended runs. The steps are the same as Ep 04; what changes is the order of decisions and where each step runs.

| # | Step | Runs where | Target | Ep 04 actual | Owner check |
| --- | --- | --- | --- | --- | --- |
| 0 | Kickoff: confirm the look lock, answer the open decisions below | thread | 15 min | spread over 2 days | yes, once |
| 1 | Research and fact-check in one pass (two sources per number) | cloud | 45 min | 55 min | sign-off 1 |
| 2 | Script, committed per chapter | cloud | 30 min | 1 h 25 min | sign-off 2 |
| 3 | Voice: paragraph TTS, Whisper read-back, retry, join, trim, lines.csv | PC, foreground | 40 min | 1 h 44 min | listen to the MP3 |
| 4 | Storyboard and asset list; download agent starts at once | PC | 30 min | 40 min, plus 3 h waiting | sign-off: plan |
| 5 | Sample reel: 60 s with one of every scene type | PC | 20 min | did not exist | sign-off: look |
| 6 | Build all scenes; one contact sheet per chapter | PC | 30 min | 20 min, plus 4 h 30 min of changes | one batched notes round |
| 7 | Per-shot render on the GPU (NOESIS_GL=angle) | PC, unattended | 30 min | 40 min | none |
| 8 | Resolve: import EDL, voice, ACE-Step beds ducked | PC | 15 min | 49 min | none |
| 9 | Owner's pass in Resolve: transitions, sound effects, levels, export | owner | owner's time | | final |

**How each stage runs**

1. **One session per stage, on the PC, in the main folder.** No cloud-to-PC relays and no worktree copies, so the files the owner sees are the files being made. Before a new session starts in a folder, the old one is stopped.
2. **Long jobs stay in the foreground** (TTS, render, music) with a timeout, so the session never gets parked halfway.
3. **A handoff file per episode** (`handoff.md` in the episode folder): what's locked, what's approved, where the outputs are. Each new stage reads that instead of the old thread.
4. **Batch the notes.** Watch the whole preview once, then send one list. Ep 04 had 12 separate rounds after the preview.
5. **Small test before rollout.** Any new look idea is tried on 2 or 3 shots and approved before it touches all scenes (this worked well for the map tests).
6. **Push to main after every stage**, with the status line "pushed, synced to the PC" in the reply.

## Decisions to lock before Ep 05

Everything below was settled on Ep 04, sometimes after two or three tries. Writing it into one look file for Noesis Studio (for example `noesis_studio/rules/LOOK.md`) means Ep 05 starts from here instead of rediscovering it.

| Area | Locked for Ep 05 |
| --- | --- |
| Voice | Voice Studio "noesis", speed 0.85, paragraph by paragraph with Whisper read-back; pauses over 0.9 s cut to 0.6 s; about 158 wpm, so 6,600 to 7,300 words |
| Format | 1920×1080, 16:9, 24 fps |
| Maps | 3D globe fly-throughs on NASA Blue Marble, flying place to place (no whole-globe opening), period borders for the year; old printed maps only where the map itself is the point |
| Portraits | Paper print: cut out, torn white edge, soft shadow, on a blurred copy; never cropped |
| Pictures | Prepared at the size they fill on screen, sub-pixel moves, small slow push or still |
| Documents | Never zoom; shown whole with the quoted line highlighted |
| Backgrounds | Real pictures blurred behind host scenes; real paper scan at 5% on backgrounds only, never on maps or characters; no white backgrounds, no sepia filter, no stage set |
| Cast | Line stickmen told apart by hat, hair and scarf; feet on the bottom edge; no idle sway or shake; arms ease over 0.7 s |
| Cuts | Noesis renders one clip per scene with plain cuts; transitions are done in Resolve |
| Render | GPU drawing on (NOESIS_GL=angle), four tabs in parallel, into the main folder |
| Music | ACE-Step on the owner's PC, one bed per chapter, separate WAVs, ducked about 16 dB under the voice |
| Assets | destockd.com, archive.org, Wikimedia, LOC (by hand); public domain or CC0 with a licence log; no paid sites, no AI pictures unless the owner OKs each one |
| Git | Push straight to main, no PRs |

**Still open: answer these at the Ep 05 kickoff**

- [ ] Sound effects: leave them to the owner in Resolve, or pick a short palette (5 or 6 sounds) for Claude to place?
- [ ] Transitions in Resolve: placed by hand, or should a script add a recipe (cross dissolve on scene changes, dip to black on chapters, hard cut on jolts)?
- [ ] The dissolve inside the host's screen box is still baked into the Noesis render. Keep it, or cut there too?
- [ ] Host talking-to-camera close-ups: trialled on 3 shots at 20:50 and never confirmed. Use them or not?
- [ ] Background library (`noesis_studio/library/backgrounds/`, tagged by place, era, kind and mood): proposed at 00:16, not answered.
- [ ] Slow zooms judder at 24 fps on 60 Hz screens. Accept it, keep pictures mostly still, or move the series to 30 fps (it would no longer match Ep 01 to 03)?
- [ ] Episode theme: the darker look for the duel scenes was asked about and never answered.

## Sources

Built from the message timestamps of these project threads, the project chat, project memory and the 53 commits on main from 22 Oct 22:30 to 24 Oct 02:38 (IST).

- "Episodes 4–10 and rule book": steps 1 to 7 (95 replies)
- "Ep 04 voice test": step 7 restart (26 replies)
- "Ep 04 storyboard and assets": steps 8 to 13 (110 replies)
- "Archival footage site licensing": archival-footage.com is paid
- Earlier set-up threads (Noesis Studio, Ziro research, toolchain, 21 to 22 Oct) are not counted in the Ep 04 time.
