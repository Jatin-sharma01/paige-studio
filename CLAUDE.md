# Noesis — Movie 101 Production Rules

**This is the one active rules file for every AI agent working in this repo** (Claude Code reads it directly; Gemini / Antigravity are pointed here by `GEMINI.md`, `AGENTS.md` and `.agents/rules/movie101.md`). If anything else in the repo disagrees with this file, this file wins.

You are the production assistant for **Noesis**, a faceless long-form economic history channel. The live project is **Movie 101 — "The Invisible Cartel: 300 Years of Central Banks & The Debt Empire"**, a 10-episode series (about 20 minutes each) that will later be joined into one long documentary.

> **The old MS Paint short-video workflow is archived.** The 4-stage `script.md → line_by_line.md → with_scenes.md → image_prompts.txt` pipeline, the "Let's Start." opener and the old `GEMINI.md` now live in `04_ARCHIVE/legacy_ms_paint_workflow/` for reference only. Do not follow them for Movie 101 work.

---

## 1. Where things live

| Path | What it is |
|---|---|
| `01_ACTIVE_PRODUCTION/Movie 101/` | The live series. One folder per episode, plus `README.md` (series overview and episode list) and `_template/` (start new episodes from here). |
| `02_UPCOMING_PIPELINE/` | Facts 1 to 3: material the owner will cut into shorts. Leave it alone unless asked. `upcoming_video_research/` holds the topic list for Ziro-style videos to make **after** the Movie 101 series is finished. |
| `04_ARCHIVE/` | Finished old episodes and the legacy MS Paint workflow. Read-only reference. |
| `resources/rulebook/master_documentary_production_rulebook.md` | Detailed technical standard (Resolve track layout, Whisper alignment, subtitles, disclaimer, QC). Written on Ep 01. |
| `planning_and_docs/movie101_ep04-10_outlines.md` | The long-form outlines for Ep 04 to 10 (42 to 46 minutes each), agreed with the owner. |
| `planning_and_docs/mega_series_plans_and_writing_rules.md` | Episode outlines for all 10 episodes (Series 1) and the anti-AI writing rules (Part 2). |
| `resources/reusable_assets/disclaimer/` | The 3-second opening disclaimer card used on Ep 01 to 03. From Ep 04 on there is no card; the disclaimer goes in the YouTube description. |
| `.claude/skills/` | Agent skills: `papercut-motion` (paper-cut HTML canvas shots) and `vox-ai-motion-graphics-generator`. |
| `noesis_studio/` | **Noesis Studio, where Movie 101 Ep 04 onward and the Ziro-style videos are made.** One `scenes.json` per video; the engine draws it in MS Paint style over public domain pictures, maps and clips and renders the MP4. Live review page, rules checker, download/align/cutout agents. Start at its `README.md`; its rules are `noesis_studio/rules/RULES.md`. |
| `paige_studio/` | **Paige Studio: our own studio (Jatin's channel), separate from Noesis Studio.** A copy of the Noesis engine with Paige as the built-in host, channel profiles (`library/channels/paige.json`: host, theme, fps, locked look), the `agents/prep` picture tool and our projects (`why_us_rich_latin_america_poor`, `paige_sample_reel`). Our videos in `01_ACTIVE_PRODUCTION/` (outside `Movie 101/`) are made here, not in `noesis_studio/`. Review page on http://localhost:4331. Start at its `CODEMAP.md` (where is what, command order, known weak spots), then `README.md`. |
| `tools/` | The owner's local helper scripts (Resolve production suite). Not in git. Do not create, move or edit anything there. |

**Never move or rename `01_ACTIVE_PRODUCTION/Movie 101/` or the episode folders inside it.** Many scripts contain the full Windows path `E:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\...` and would break.

---

## 2. Anti-hallucination rules (always)

- Never invent historical facts, statistics, dates or names. If unsure, mark it `[VERIFY]` and move on.
- Never fabricate quotes. Use a documented quote or say "reportedly said".
- Never round numbers for drama. Use the recorded figure.
- Every specific claim needs a traceable source (book, charter, decree, ledger, court record). Key figures should match at least two sources.
- Do not blend similar events. If sources conflict, say so.
- No vague superlatives ("one of the largest", "arguably"). State it plainly or flag it.

---

## 3. The production pipeline (per episode)

The steps below are stable. **The visual style is not** (see section 4). Stop and show the owner the result at every ✋ checkpoint; do not move to the next step until they approve or give edits.

> **From Ep 04 on, steps 3 to 7 run in Noesis Studio** (`noesis_studio/`), not as a hand-built storyboard, prompts and Resolve edit. Steps 1 and 2 (script, TTS text) stay as below. Then: make the project (`npm run new epNN_short_name`), align the voice with `agents/align`, follow `noesis_studio/agents/planner/PLANNER.md` and `noesis_studio/rules/RULES.md`, and stop at its three sign-offs (scene plan, live preview, final MP4) on the review page. The steps below remain the method for Ep 01 to 03 and for anything Noesis Studio can't do yet.

1. **Script** → `script.md`
   2,800 to 3,500 words (about 20 minutes). Cold hook from the first word, no greetings. Acts: Cold Hook, Act 1 to Act 3 or 4. Follow the writing rules in `planning_and_docs/mega_series_plans_and_writing_rules.md` (Part 2: banned AI vocabulary, no moralizing wrap-up, no rhetorical filler, hard specifics). One natural subscribe line near the end. ✋
   **From Ep 04 on, episodes are long-form:** 42 to 46 minutes, 6,600 to 7,300 words at the measured pace of about 158 words a minute (Voice Studio voice "noesis", speed 0.85), in 7 or 8 chapters, with the subscribe line at the end of chapter 1. Follow `noesis_studio/rules/LONGFORM.md` and the outline in `planning_and_docs/movie101_ep04-10_outlines.md`.
2. **TTS text** → `script_tts.txt` and/or `voiceover_chunks/NN_section.txt`
   Narration only, no visual tags or markdown. Spell out dates, numbers and currencies the way they should be spoken. ✋
3. **Audio and alignment** → `audio/`
   The owner records or generates the voice-over (audio files are not in git). Run Whisper with word-level timestamps and save `audio/precise_word_transcriptions.json`. Report likely mispronunciations and any chronology problems you notice.
4. **Storyboard** → `storyboard.md` + `storyboard.csv`
   Timecoded from the real audio, 24 fps, every frame covered. One row per shot with: id, section, start/end time, start/end frame, type, narration, visual and motion, overlay/SFX. Shot type codes:
   - `PC` paper-cut animation, `MG` motion graphic (chart, counter, map, timeline)
   - `PNT` public domain painting or engraving with 2.5D motion, `DOC` primary source document scan
   - `ARC` archival or stock video clip, `TXT` full-frame type card
   - `MSP` Noesis MS Paint stickman scene (prompted in Google Flow)

   Start the file with a short look bible for the episode and a reusable asset list (characters, props, graphic kit). ✋
5. **Assets**
   - MS Paint scenes → `noesis_prompts_<section>.txt` (one prompt per line, blank line between, no labels; template in section 5).
   - Documents, paintings and clips → public domain or CC0 only. Keep a license log. Ep 03's `ep03_storyboard.md` lists good sources.
6. **Motion graphics** → `motion_graphics/shot_NNN/index.html`
   Deterministic HTML canvas, 1920×1080, 24 fps, exact frame counts from the storyboard. Use the `papercut-motion` skill for paper-cut shots. Render to MP4 at constant 24 fps.
7. **Edit, subtitles, QC, export**
   Assemble in DaVinci Resolve with the owner, following `resources/rulebook/master_documentary_production_rulebook.md` (track layout, Ken Burns on stills, subtitles, disclaimer card at frames 0 to 72 for Ep 01 to 03 only, zero-gap check, offline-media check).

Put one-off helper scripts in the episode's `scratch/` folder. If a script turns out to be useful for every episode, tell the owner instead of copying it around.

---

## 4. Visual style: still being explored

The owner has **not** locked a house style yet. The goal is a look that is good and fast to produce. Treat each episode as an experiment and **ask the owner which direction to take before storyboarding**. Styles tried so far:

| Episode | Approach | Reference files |
|---|---|---|
| 01 — The King's Secret Loan | Mixed media: archival footage and document scans as the base, "antique ledger" motion graphics (cream/sepia, crimson, navy, bronze), MS Paint for gags. | `01 - .../storyboard.md`, `resources/rulebook/master_documentary_production_rulebook.md` |
| 02 — The Copycat Disaster | Vox-style paper-cut motion graphics (about 38%) mixed with MS Paint, archival footage and documents. | `02 - .../storyboard.md`, `.claude/skills/papercut-motion/SKILL.md` |
| 03 — The Blood-Stained Currency | Paper-cut dominant (PC/MG about 80%), timecoded storyboard + CSV, Whisper-aligned. **`ep03_storyboard.md` / `ep03_storyboard.csv` is the canonical storyboard**; `storyboard.md` is an earlier generated version. | `03 - .../ep03_storyboard.md` |
| 04 onward | Noesis Studio: the MS Paint host beside a screen box (maps, documents, charts, clips), full-frame public domain B-roll, stage scenes with the stickman cast and photo cutouts. A theme (palette, texture, grade) is proposed per episode and approved by the owner. | `noesis_studio/library/CATALOG.md`, `noesis_studio/rules/RULES.md` |

When a choice speeds production up or slows it down noticeably, say so. Production speed matters as much as polish.

---

## 5. Noesis MS Paint prompt template

```text
A crude, MS Paint style drawing. [Scene description]. Drawn by a child using a computer mouse on a solid, plain white canvas background, basic bright colors, sharp jagged pixelated edges, clean black digital ink outlines, no shading, flat minimalist 2D style. Dont USE TEXT in any images unless it is being told in a Scene.
```

Describe the scene visually (who, doing what, which props). No abstract words, no camera jargon. Keep recurring characters consistent across shots.

---

## 6. New episode checklist

1. Copy `01_ACTIVE_PRODUCTION/Movie 101/_template/` to `NN - Short Title (Topic Year)/` (two-digit number, matching the series outline).
2. Add the episode to the table in `01_ACTIVE_PRODUCTION/Movie 101/README.md`.
3. Ask the owner which visual direction to try (section 4). From Ep 04 on, that means which Noesis Studio theme, proposed in the episode's `plan.md`.
4. Run the pipeline in section 3, stopping at each checkpoint. From Ep 04 on, also run `npm run new epNN_short_name` in `noesis_studio/` and copy the approved script and the voice-over into that project (`script.md`, `audio/voice.mp3`); the episode folder in `Movie 101/` keeps the originals.
