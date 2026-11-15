# Pipeline and commands

This file is self-contained: it describes the exact command order for making one long video end to end in Paige Studio (`paige_studio/`, a Remotion-based pipeline, run from that folder unless stated otherwise), what each command/script reads and writes, and the operating rules that govern HOW an agent should work here. Source files read in full to write this: `paige_studio/CODEMAP.md`, `paige_studio/README.md`, `paige_studio/rules/RULES.md` section 1, and the root `CLAUDE.md`.

The project is **Paige's channel**: faceless long-form money/history explainers (40-60 min) hosted by "Paige", an MS Paint-style character drawn over real public domain pictures, maps and clips. One long video a day target; every long video is cut into many Shorts that link back to it.

## Top-level folder map (from root `CLAUDE.md`)

| Path | What it is |
|---|---|
| `paige_studio/` | The code: Remotion engine, CLI, Python agents, review page (http://localhost:4331), rules, look library. Per-video working folders in `paige_studio/projects/<name>/`. |
| `01_ACTIVE_PRODUCTION/NN - Title/` | The videos: research, script drafts, and `final/` (published MP4, thumbnails, `youtube_upload.md`, `shorts/`). Which project ships to which folder is recorded in `paige_studio/projects/<name>/release.json`. |
| `02_UPCOMING_PIPELINE/` | Ideas/research for future videos. |
| `planning_and_docs/` | Channel planning: slate, competitors, inspirations. |
| `resources/` | Writing material, title formulas, channel research. |
| `04_ARCHIVE/` | Old work, read-only (legacy MS Paint workflow, `movie101_tooling/`, old uploaded episodes). |
| `.claude/skills/` | Agent skills (`yt-*`: scripts, titles, SEO, Shorts, chapters, retention). |
| `tools/` | Owner's local helper scripts, **not in git — never create, move or edit anything there.** |

Code stays in `paige_studio/` (outside `projects/` and `out/`); pictures, audio and renders are never committed (`.gitignore`). **Never delete video assets** — the owner removes those by hand.

## Commands reference (from `README.md` "Commands" table and `CODEMAP.md`)

All run from `paige_studio/` with `npm run <cmd> [args]` unless noted.

| Command | What it does | Reads | Writes |
|---|---|---|---|
| `start.bat` (double-click, Windows) | Installs deps on first run, opens the projects page in a browser. | — | — |
| `npm run new <name> [title] [--channel <c>]` | Starts a project from `projects/_template/` on a given channel (default `paige`, from `library/channels/`). | `projects/_template/`, `library/channels/<c>.json` | `projects/<name>/` |
| `python agents/voice/voice.py <name>` | Generates the voice-over via Voice Studio (local API on :3900). | `projects/<name>/audio/voice.json` (config) | `projects/<name>/audio/voice.mp3` (or similar) |
| `python agents/align/align.py <name>` | Shortens long pauses, times every word with Whisper (GPU), measures loudness, reports pace (wpm). | `audio/voice.mp3`, `script.md` | `audio/voice.tight.wav`, `audio/voice.tight.words.json`, `audio/levels.json`, `audio/align_report.md` |
| `projects/<name>/plan_outline.py` (run as a Python script, not an npm command) + `plan_head.md` | Scene plan builder: a `ROWS` text block of `sentence[@word] \| TYPE \| description \| pictures`; long scenes are cut at sentence boundaries. | `plan_head.md`, script/word timing | `plan.md` |
| `agents/downloader/` (`AGENT.md`, `fetch.py`) + `projects/<name>/assets/requests.json` / `assets/index.json` | Finds and downloads public-domain pictures/documents/clips; logs source, licence, credit. `index.json` is the licence log. **Antigravity does the actual downloading** (see "Antigravity" rule below). | `assets/requests.json` | `projects/<name>/assets/*`, `assets/index.json` |
| `python projects/<name>/plan_scenes.py` | Turns the plan into `scenes.json` via `agents/builder/scenekit.py`. Numbers, lists, globes and stage-scene dicts live at the top of this file per project. | `plan.md`, `agents/builder/scenekit.py` | `projects/<name>/scenes.json` |
| `PAIGE_GL=angle python agents/globe/globe.py <name>` | Renders globe/map fly-through shots not yet rendered, from `projects/<name>/globe/shots.js`. Pins use `'at': '@Word'`. | `globe/shots.js` | rendered globe clips into `assets/clips/` |
| Director/sound pass, called from `plan_scenes.py` as `v.write(direct=True, sfx=True)` | `agents/builder/director.py`: fills in whatever plan rows leave unset — kinetic styles, emphasis words, transitions, big boards, board arrivals, chapter openers, background drift, Paige-beside-words. `agents/sound/sound.py`: synthesised sound effects placed from what happens on screen (`python agents/sound/sound.py <name> place` or `strip` by hand). Export mixes them with numpy. | `scenes.json` | updated `scenes.json` |
| `python agents/sound/sound.py <name> music calm,drive,...` | Builds the music bed: one mood per part (opening, then each chapter opener), synthesised (nothing to license), 20 dB under the voice and ducked. | mood list | `audio/music.wav`, sets `music` in `scenes.json` |
| `CUT_SENTENCES` in `projects/china_ai_bubble/plan_scenes.py` (pattern, not a shared command) | Drops whole sentences from a finished voice without re-recording: writes `audio/voice.cut.*` and points `scenes.json` at it; original audio stays. Rebuild music after this. | voice + words | `audio/voice.cut.*`, updated `scenes.json` |
| `npm run check <name>` | Rules checker (`rules/check/check.ts`). **0 errors required before anything moves forward.** Prints rule ids (RULES.md section 12). | `scenes.json`, assets, library | console report |
| `npm run syncaudit <name>` | `agents/syncaudit/audit.py`. Checks pins/captions/typed text land on or after the word they reference. **Run after every rebuild.** | `scenes.json`, word timings | `projects/<name>/review/sync_audit.md` |
| `npm run editaudit <name>` | B-roll/density/variety audit for the "Hold the viewer" editing-style rule; PASS/FAIL verdict plus stand-in mismatches. | `scenes.json` | `review/edit_audit.md`, `review/standin_requests.md` |
| `npm run clip <name> <from sec> <seconds> [full]` | A quick rendered stretch with sound, half size by default, ~1s render per 1s video. **Use this instead of a full render to check edits.** | `scenes.json` + assets | `out/<name>/clip_<from>.mp4` |
| `npm run sheet <name>` | One picture per scene, for a fast visual check. | `scenes.json` | `out/<name>/sheet.html` |
| `npm run still <name> <seconds>` | One frame as PNG at a given time. | `scenes.json` | PNG in `out/<name>/` |
| `npm run draft <name> [--frames=0-899]` | Half-size proxy MP4 of the whole video, ~4x faster than export, smooth playback for pacing — **not for upload, not a sign-off.** | `scenes.json` | `out/<name>/<name>.draft.mp4` |
| `npm run review [name]` | Review page at http://localhost:4331 — projects list, or straight into one video (live preview, comments with boxes, uploads, asset requests, Claude chat, three sign-offs). | `scenes.json`, `review/*` | `review/comments.json`, `review/status.json`, etc. |
| `npm run render <name>` | **Final export.** Refuses until the preview sign-off is approved and `scenes.json` hasn't changed since. Chunk cache in `out/<name>/cache/` (re-renders only changed chunks — `PAIGE_CACHE=0` disables). Publishes the MP4 into the episode's `final/` folder (named via `release.json`). `--concurrency=8` etc. tunes cores; `PAIGE_PARALLEL=1` renders in one piece instead of 4 parallel pieces. | `scenes.json`, approved sign-off state | `out/<name>/`, then hard-linked into `01_ACTIVE_PRODUCTION/<folder>/final/<name>.mp4` |
| `npm run publish <name>` | Just the "copy rendered MP4 into `final/`" step of `render`, standalone. | `out/<name>/` render | `final/<name>.mp4` |
| `npm run clean <name> [--assets] [--apply]` | Clears temporary files (dry run unless `--apply`). Refuses until the video is published. See "Keep vs temporary" table below. | `out/<name>/`, `scratch/`, etc. | deletes temp files |
| `npm run catalog` | Rebuilds `library/CATALOG.md` after any library change (new template/theme/pose/etc.). | `library/` | `library/CATALOG.md` |
| `npm run studio <name>` | Opens Remotion Studio for engine development work. | — | — |
| `projects/<name>/thumbnails.json` → `npm run thumbs <name> [ids] [--refs dir]` | `agents/thumbs/thumbs.py` draws thumbnail layers into `final/`, and writes a feed-size test image. | `thumbnails.json` | `final/thumbnail_*.jpg`, `out/<name>/thumb_feed.jpg` |
| `npm run thumb-templates` | Rebuilds the Thumbnails-tab Templates gallery from current episodes (run after a video's thumbnails are final). | episode thumbnail data | `library/thumb_templates/` |
| `agents/shorts/SHORTS.md` → `projects/<name>/shorts.json`; `npm run short <name> [sentences|render|upload]` | Plans and cuts Shorts **from the already-published MP4 with ffmpeg — nothing is re-rendered** (no globes/maps/scenes redrawn). ~4s per Short to render. Reviewed/edited/rendered via the review page's Shorts tab too; shared helpers in `cli/shortsCore.ts`. | `shorts.json`, published MP4 | `final/shorts/*.mp4`, `final/shorts/shorts_upload.md` |
| `npm run fastcheck <name> <scene id>` | Compares the experimental ffmpeg "fast lane" render of one picture-scene against the normal Remotion render (PSNR of 3 frames); 45+ dB is fine, under 30 means don't use it. Fast lane itself is opt-in via `PAIGE_FAST=1` and covers almost nothing yet (acknowledged weak spot, see below). | one scene | `out/<name>/fastcheck/` stills + PSNR printout |

### Python scripts invoked directly (not npm commands)

- `agents/voice/voice.py <name>` — voice generation (Voice Studio, local :3900).
- `agents/align/align.py <name>` — pause-tightening + Whisper word timing + loudness.
- `projects/<name>/plan_outline.py` — turns `plan_head.md` + `ROWS` text into `plan.md`.
- `projects/<name>/plan_scenes.py` — turns `plan.md` into `scenes.json` via `scenekit.py`; also where the director/sound pass and music call (`v.write(...)`, `sound.py music ...`) are invoked per project.
- `agents/globe/globe.py <name>` — renders globe/map shots (needs `PAIGE_GL=angle` env var on Windows).
- `agents/sound/sound.py <name> [place|strip|music <moods>]` — sound effects and music.
- `agents/cutout/cutout.py <photo> --project <name>` — background removal + white sticker edge for photo cutouts.
- `agents/syncaudit/audit.py` (invoked via `npm run syncaudit`) — pin/caption/word-timing audit.
- `agents/thumbs/thumbs.py`, `agents/thumbs/portrait.py`, `agents/thumbs/mappicture.py`, `agents/thumbs/scenepicture.py` — thumbnail layer drawing, portrait/map/scene picture generation into `library/portraits/`, `library/map_pictures/`, `library/scene_pictures/`.

## Full command order for one long video, end to end

1. **Script** (✋ stop and show owner): write in `01_ACTIVE_PRODUCTION/NN - Title/script.md`, following `rules/WRITING.md` and (for 40+ min videos) `rules/LONGFORM.md`; then copy it into `projects/<name>/script.md`.
2. **Voice:** `python agents/voice/voice.py <name>` (Voice Studio). Speed is fixed per the channel standard (1.1 for long videos as of video 05+) — hit target length by writing more script, never by changing speed per video.
3. **Align:** `python agents/align/align.py <name>`.
4. **Scene plan:** edit `projects/<name>/plan_outline.py` (+ `plan_head.md`) to produce `plan.md`. ✋ **Sign-off 1 (Plan)** — stop here, set `projects/<name>/review/status.json` plan state to `"waiting"`, and wait for the owner.
5. **Download assets:** `agents/downloader/` fills `assets/requests.json` → `assets/index.json`; gaps get logged as open requests for the owner to fill from the Assets tab.
6. **Build scenes:** `python projects/<name>/plan_scenes.py` → `scenes.json`.
7. **Globes:** `PAIGE_GL=angle python agents/globe/globe.py <name>` for any map shots.
8. **Director/sound/music pass:** every video from Video 06 on gets the "motion lab" editing — call `v.write(direct=True, sfx=True)` in `plan_scenes.py`, run the music command, hand-place story panels from the script's own wording (at least one every 30-45s, never a gap over 60s — checker rule P08).
9. **Check:** `npm run check <name>` — must show 0 errors.
10. **Sync audit:** `npm run syncaudit <name>` — fix E1 (pins/labels before the word that names them) and E2 (captions/typed text the narrator never says) first; also E3 (a counted/shown figure more than 2s before or never said nearby).
11. **Edit audit:** `npm run editaudit <name>` for the B-roll/density/variety check.
12. **Quick checks:** `npm run clip <name> <from> <seconds>` to verify edits — **never a full/long preview render just to check something.**
13. **Review — Sign-off 2 (Preview):** `npm run review <name>` on http://localhost:4331. Fix all open comments. ✋ Stop and wait for the owner's approval; an agent never sets `approved` itself.
14. **Export — Sign-off 3 (Final):** only after the owner explicitly says the edit is final, run `npm run render <name>`. It publishes into the episode's `final/` folder. ✋ Owner watches the final MP4 once more before this is truly done.
15. **Thumbnails:** `projects/<name>/thumbnails.json` + `npm run thumbs <name>`; thumbnail prompts written to `final/thumbnail_prompts.md` in the house style of `rules/THUMBNAIL_PROMPTS.md`; the owner actually builds the thumbnails from the Thumbnails tab templates.
16. **Upload pack:** titles, description, chapters go in `final/youtube_upload.md`, written with the new thumbnail's title included.
17. **Shorts** (separate pass, after the long video exists): plan in `projects/<name>/shorts.json` per `agents/shorts/SHORTS.md`; review/render via the Shorts tab or `npm run short <name> [id]`; output to `final/shorts/` with `shorts_upload.md`.
18. **Clean up** (only after the video is published): `npm run clean <name> [--assets] [--apply]`.

## Rules that govern HOW to work here (critical for an automated agent)

- **No renders unless told.** Never run `npm run render` (final) — and per the owner's 6 Nov 2026 rule, never even a preview/full render — without the owner explicitly saying so. `npm run clip` (short clips) is fine and preferred for checking edits. The render command itself also mechanically refuses until the preview sign-off is approved and `scenes.json` is unchanged since.
- **Three sign-offs, never self-approved.** Plan → Preview → Final (`rules/RULES.md` section 1). To request one, set the stage to `"waiting"` in `projects/<name>/review/status.json` and tell the owner in conversation; only the owner writes `"approved"`. Never animate before the plan is approved; never export before the preview is approved.
- **Delivered videos are frozen** (owner rule, 6 Nov 2026). Before touching any project, check its `release.json` for `"delivery": {"state": "delivered"}`. If delivered, do not edit/rebuild/render/clean it until the owner reopens it (projects page "Reopen") or names it explicitly. The render/publish/clean/clip/short/thumbs commands refuse a delivered project without `--force`. **Videos 01–10 are delivered as of this writing.**
- **Git:** push only to branch `paige`, never to `main` (user memory rule).
- **One-off scripts** go in the project's own `scratch/` folder. If a script turns out useful for every video, tell the owner instead of copying it around project to project.
- **Antigravity usage:** ask "can Antigravity do it?" first to save tokens — it has its own `antigravity/` folder per project. It is for **picture downloads only**, never for writing facts (it invents or paraphrases); never let it touch another project's or another chat's files; no disguised copying of other creators' scripts.
- **Research requests, never padding/weak sources:** when a script is short of length or a chapter needs a source you can't open (paywalled/blocked/not found), don't pad and don't use weak sources — give the owner a numbered list of topics with exact Google search wording (outlet, year, headline if known); the owner pastes article text back; the script is extended from that, with news attributed in the script ("the Times reported"). Log this list as `research_requests.md` in the episode folder and tick items off as text arrives.
- **Mistake logging:** when a mistake is found (by the owner or self-caught), fix it, then add a dated entry to `rules/MISTAKES.md` (what went wrong, why, the rule now in force), and if it's checkable by code, propose a new checker rule id for `rules/check/check.ts` (see `rules/RULES.md` section 12/13). The same mistake should never reach the owner twice.
- **Ids are forever:** never renumber scene ids; comments/requests/owner notes point at them. Insert `s012b` or use the next free number instead.
- **Two agents at once:** Claude (review page) and Gemini (Antigravity) may edit the same `scenes.json` concurrently — read the file right before changing it, make small edits, never rewrite scenes you weren't asked about.

## Known weak spots (not fixed) — from `CODEMAP.md`

- **Continuation-scene picture repeats:** a long sentence cut into multiple scenes repeats the same picture, and three-scene runs can show one picture for 20-25s. (Video 03 example: 38 such runs across 82 scenes.) Fix idea noted in CODEMAP: have `plan_outline.py` give cut parts a second picture or a different move, or have `plan_scenes.py` use `ats` (a picture change inside one scene) instead of holding one static image.
- **Fast lane covers almost nothing** (`cli/fastlane.ts`) — the ffmpeg-based fast render path for static picture-with-caption scenes is built but barely used/tested; verify with `npm run fastcheck` before relying on it, and it's off by default (`PAIGE_FAST=1` to enable).
- **Typed on-screen text comes from raw Whisper words**, so names can be misspelled. See the `FIXES` dict in `plan_scenes.py` for manual corrections — spelling must come from the script, never from the Whisper transcript directly.

## Keep vs temporary (for `npm run clean`)

| Keep forever | Temporary (cleaned) |
|---|---|
| `final/` in the episode folder: MP4, thumbnails, their sources, title/description, `shorts/` | `out/<name>/` (renders, chunk cache, stills), `scratch/`, `__pycache__`, `assets/fit` |
| `script.md`, `plan*`, `scenes.json`, `shorts.json`, `audio/`, `globe/`, `review/` | with `--assets`: downloaded `images`, `documents`, `maps`, `clips` (can be re-fetched from `assets/index.json`) |
| `assets/index.json`, `requests.json`, `uploads/`, `cutouts/`, `paper/`, `textures/` | |

The published MP4 is a hard link to the one in `out/`, so cleaning `out/` does not remove the published copy. Anything worth keeping (thumbnail scripts, chosen pictures) belongs in `final/`, never in `scratch/` or `out/`.
