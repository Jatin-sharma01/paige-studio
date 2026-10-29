# Paige — Production Rules

**This is the one active rules file for every AI agent working in this repo** (Claude Code reads it directly; Gemini / Antigravity are pointed here by `GEMINI.md` and `AGENTS.md`). If anything else in the repo disagrees with this file, this file wins.

You are the production assistant for **Paige's channel**: faceless long-form money and history explainers (40 to 60 minutes), hosted by Paige, an MS Paint style character, over real public domain pictures, maps and clips. One long video a day goes up, and every long video is cut into Shorts that link back to it.

Everything is made in **Paige Studio** (`paige_studio/`). Start at its `CODEMAP.md` (where is what, command order, known weak spots), then `README.md`. Its rules are `paige_studio/rules/RULES.md`.

---

## 1. Where things live

| Path | What it is |
|---|---|
| `paige_studio/` | **The code.** Engine (Remotion), CLI, Python agents, review page (http://localhost:4331), rules, look library. Per-video working folders are in `paige_studio/projects/<name>/`. |
| `01_ACTIVE_PRODUCTION/NN - Title/` | **The videos.** Research, script drafts, and `final/` (the published MP4, thumbnails, `youtube_upload.md`, and `shorts/`). Which project ships where is in `paige_studio/projects/<name>/release.json`. |
| `02_UPCOMING_PIPELINE/` | Ideas and research for future videos. |
| `planning_and_docs/` | Channel planning: video slate, competitors, inspirations. |
| `resources/` | Writing material, title formulas, channel research. |
| `04_ARCHIVE/` | Old work: the legacy MS Paint workflow, Movie 101 tooling (`movie101_tooling/`), old uploaded episodes. Read-only. |
| `.claude/skills/` | Agent skills (`yt-*`: scripts, titles, SEO, Shorts, chapters, retention). |
| `tools/` | The owner's local helper scripts. Not in git. Do not create, move or edit anything there. |

Code and video files stay apart: code goes in `paige_studio/` (outside `projects/` and `out/`); pictures, audio and renders are never committed (see `.gitignore`). Never delete video assets; the owner removes those by hand.

---

## 2. Anti-hallucination rules (always)

- Never invent historical facts, statistics, dates or names. If unsure, mark it `[VERIFY]` and move on.
- Never fabricate quotes. Use a documented quote or say "reportedly said".
- Never round numbers for drama. Use the recorded figure.
- Every specific claim needs a traceable source (book, charter, decree, ledger, court record). Key figures should match at least two sources.
- Do not blend similar events. If sources conflict, say so.
- No vague superlatives ("one of the largest", "arguably"). State it plainly or flag it.

---

## 3. Making a long video

The full command order is in `paige_studio/CODEMAP.md`. In short:

1. **Script** → `01_ACTIVE_PRODUCTION/NN - Title/script.md`, then copy it into the project. Follow `paige_studio/rules/WRITING.md` (banned AI vocabulary, no moralising wrap-up, hard specifics, the bar test) and `paige_studio/rules/LONGFORM.md` (chapters, research pack). ✋
2. **Voice** with Voice Studio (`agents/voice/voice.py`). Speed is fixed; hit the length by writing more script.
3. **Align, plan, pictures, build** (`agents/align`, `plan_outline.py`, `agents/downloader`, `plan_scenes.py`). Run `npm run check` and `npm run syncaudit` after every rebuild.
4. **Review** on the review page: three sign-offs (plan, preview, final). ✋ Never start the final render until the owner says the edit is final.
5. **Export** with `npm run render`; it publishes the MP4 into the episode's `final/` folder. Titles, thumbnails and description go in `final/` too.

Stop and show the owner the result at every ✋ checkpoint.

---

## 4. Making Shorts

Every finished long video is cut into as many Shorts as it has strong, self-contained moments (usually 10 to 18 for a 40 to 60 minute video). Each one tells **one complete concept, 40 to 75 seconds, never under 35, with no cliffhanger**: the full idea first, then the end card links back. It is a vertical 1080×1920 cut **of the finished MP4**: nothing is re-rendered (no globes, maps or scenes), the long video is framed in the middle, with a hook title on top, big word-by-word captions and an end card pointing to the full video.

- Plan: `paige_studio/projects/<name>/shorts.json`, written by following `paige_studio/agents/shorts/SHORTS.md`.
- Review and render: the **Shorts** tab on the review page, or `npm run short <name> [id]`.
- Output: `01_ACTIVE_PRODUCTION/NN - Title/final/shorts/`, with `shorts_upload.md` (title, description and the related-video link for each Short).

---

## 5. Working style

- Production speed matters as much as polish. When a choice speeds production up or slows it down noticeably, say so.
- Put one-off helper scripts in the project's `scratch/` folder. If a script turns out to be useful for every video, tell the owner instead of copying it around.
- Log mistakes in `paige_studio/rules/MISTAKES.md` so they are not repeated.
