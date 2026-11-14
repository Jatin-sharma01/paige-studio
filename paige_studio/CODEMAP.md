# Paige Studio: where is what

**Top-level files:** this file, `README.md`, `ZIRO_STYLE_BIBLE.md` (history format) and `HANDOFF_TASKS.md` (tasks for Codex, with prompts and what Claude checks). Older notes are in `docs/` (reference) and `docs/log/` (dated records).

## Studio upgrade entry points

- Resume the history workflow from [History restart note](docs/log/HISTORY_RESTART.md).

- Build reference-style story blocks with `npm run historybuild -- PROJECT PLAN.json`. See [History templates in production](docs/HISTORY_PRODUCTION.md).

- Resume from `docs/log/ANIMATION_HANDOFF.md` and `docs/log/UNATTENDED_WORK.md`; check Git status before editing.
- Find reusable characters, costumes, props, actions and scenes by category in `docs/ANIMATION_CATALOG.md`.
- Author source-bound visual alternatives in `docs/SCENE_PLANNING.md`; inspect templates in the Studio or `library/CATALOG.md`.
- Check packaging in `docs/THUMBNAIL_EDITING.md` and `docs/log/PACKAGING_PROOF.md`; use preview exports before changing a saved design.
- Verify with `npm run studiocheck -- PROJECT --render-proof` (read-only episode checks and short fixture render), `npm run studiobundle`, and only a short `clip` when needed.
- Review temporary storage with `npm run storageaudit`; `docs/PROJECT_ARCHIVAL.md` describes verified backup/restore. Age never triggers deletion.


Read this first so you do not have to search the code. Commands run from `paige_studio/`. Rules for editing are in `rules/RULES.md`; mistakes already made are in `rules/MISTAKES.md`.

## Current studio improvement work

For animation lookup, open `docs/ANIMATION_CATALOG.md` first. Source categories: `engine/src/original/{characters,wardrobe,rig,actions,props,environments,scenes}`. `npm run animationcatalog -- --search <term>` / `--category <name>` finds source, preview and tests; `npm run animationtest` runs all animation checks. Metadata in `library/original/catalog.json` also drives the preview runner.

`docs/log/STUDIO_IMPROVEMENTS.md` is the overall backlog; `docs/log/ANIMATION_HANDOFF.md` is the resume point; `docs/ANIMATION_LIBRARY.md` is the original asset inventory. `rules/SCENE_SELECTION.md` adds the intent/evidence pass before choosing templates. Shared original animation previews now live in `engine/previews/original_entry.tsx` and `cli/previewOriginal.ts`; run `npm run animationpreview -- --pickup` (or existing flags). Legacy scratch commands remain wrappers. `npm run storageaudit -- --days 7` reports temporary sizes/age without deleting anything; saved snapshot `docs/log/STORAGE_REPORT.md`. Production scene integration and automatic selection remain unfinished.

## Making a video, in order

| Step | Command / file | Notes |
|---|---|---|
| New project | `npm run new <name>` | Copies `projects/_template/`. |
| Research and script | `rules/SOURCES.md` (where to find citable sources, and which the owner must paste), `rules/RESEARCH_PACK.md` (length budget at 130 wpm, claims table, conflicts, `research_requests.md`), `rules/WRITING.md` sections 10 to 13 (chapters, writing for the picture, attribution, pre-voice gate) | Do this before any voice. `npm run scriptlint -- "<episode no>" [--research] [--strict]` (`agents/scriptlint/`) checks length, banned words, unmarked numbers and `[VERIFY]`; `npm run scriptlint:test` runs its tests. |
| Voice | `python agents/voice/voice.py <name>` | Voice Studio on :3900. Config in `projects/<name>/audio/voice.json`. |
| Voice with set pauses (history format) | `python agents/voice/paced.py <name> <chapter> --unit paragraph`, then `python agents/voice/paced_join.py <name>` | Voices each paragraph on its own and lays fixed pauses; writes `audio/voice.paced.wav`. Steps in `ZIRO_STYLE_BIBLE.md` 17.5. |
| Clean the voice | `python agents/voice/clean.py <name> [--in audio/voice.wav]` | Removes hum, hiss and clicks; cuts nothing, same length, so timings still fit. Writes `<file>.clean.wav`. |
| Align voice to script | `python agents/align/align.py <name>` | Writes `audio/voice.tight.wav`, `voice.tight.words.json`, `levels.json`, `align_report.md`. |
| History engine menu | `npm run menu` | Generates `ENGINE_MENU.md` and labelled still fixtures from source types, cast and props. |
| Scene plan | `projects/<name>/plan_outline.py` (+ `plan_head.md`) | `ROWS` text block: `sentence[@word] \| TYPE \| description \| pictures`. Long scenes are cut at sentence boundaries. Writes `plan.md`. |
| Pictures | `agents/downloader/` (AGENT.md, `fetch.py`), `projects/<name>/assets/requests.json` + `assets/index.json` | `index.json` is the licence log. Antigravity does the downloading. |
| Build scenes | `python projects/<name>/plan_scenes.py` | Turns the plan into `scenes.json` through `agents/builder/scenekit.py`. Numbers, lists, globes, stage scenes are dicts at the top of `plan_scenes.py`. |
| Globes | `PAIGE_GL=angle python agents/globe/globe.py <name>` | Renders only the shots in `projects/<name>/globe/shots.js` that are not rendered yet. Pins use `'at': '@Word'`. |
| Edit and sound | `v.write(direct=True, sfx=True)` in `plan_scenes.py` (or call them after any spelling fixes, as `china_ai_bubble/plan_scenes.py` does) | `agents/builder/director.py` (kinetic styles, emphasis, transitions, big boards, board arrivals, chapter openers, background drift, Paige beside words; only fills what rows leave unset) and `agents/sound/sound.py` (synthesised effects, placed from what happens on screen; `python agents/sound/sound.py <name> place` or `strip` by hand). The export mixes them with numpy in seconds. |
| Cutting sentences | `CUT_SENTENCES` in `projects/china_ai_bubble/plan_scenes.py` | To drop whole sentences from a finished voice: writes `audio/voice.cut.*` and points scenes.json at it; the original stays. Tools read the voice and words named in scenes.json. Rebuild the music after it. |
| Music | `python agents/sound/sound.py <name> music calm,drive,...` | Writes `audio/music.wav` and sets `music` in scenes.json: one mood per part (opening, then each chapter opener), 20 dB under the voice and ducked. Synthesised, nothing to license. Only rebuild it if the voice or the chapter starts change. |
| Check | `npm run check <name>` | Rules checker (`rules/check/`). 0 errors needed. |
| Sync audit | `npm run syncaudit <name>` | `agents/syncaudit/audit.py`. Pins, captions, typed text vs the spoken words. Writes `review/sync_audit.md`. Run after every rebuild. |
| Quick look | `npm run clip <name> <from sec> <seconds> [full]` | A stretch with its sound, half size by default, in out/<name>/clip_<from>.mp4. About 1 s of render per second of video at half size. Use this to check new edits instead of waiting for a draft. |
| Review | `npm run review <name>` | Page on http://localhost:4331. Three sign-offs (plan, preview, final). |
| Export | `npm run render <name>` | Refuses until the preview is approved. Chunk cache in `out/<name>/cache/`. When it finishes it publishes the MP4 into the episode's `final/` folder (`npm run publish <name>` does that alone). |
| Thumbnails | `projects/<name>/thumbnails.json` → `npm run thumbs <name> [ids] [--refs dir]` | `agents/thumbs/thumbs.py` draws the layers into `final/` and writes the feed test `out/<name>/thumb_feed.jpg`. Rules: `rules/RULES.md`, Thumbnails. |
| Thumbnails page | Review page, **Thumbnails** view (`review/app/Thumbs.tsx`, `review/server/thumbs.ts`) | The leader look: asks for missing portraits with the prompt to copy, takes the dropped picture (`agents/thumbs/portrait.py`, into `library/portraits/`), edits the words, chooses each map (drawn looks in `agents/thumbs/map_styles.json`, painted pictures through `agents/thumbs/mappicture.py` into `library/map_pictures/`), takes painted scenes (`agents/thumbs/scenepicture.py`, into `library/scene_pictures/`), draws, marks picks. Thumbnail fonts: `agents/thumbs/fonts/`. Rules: `rules/RULES.md`, Thumbnails. |
| Shorts | `agents/shorts/SHORTS.md` → `projects/<name>/shorts.json`; `npm run short <name> [sentences|render|upload]` | Cut from the published MP4 with ffmpeg (no re-render; about 4 s a Short). Review, edit and render in the review page's **Shorts** view. Writes `final/shorts/*.mp4` + `shorts_upload.md`. Helpers shared with the page are in `cli/shortsCore.ts`. |
| Clean up | `npm run clean <name> [--assets] [--apply]` | Dry run by default. Refuses until the video is published. See "Keep vs temporary". |

## Folders

| Path | What |
|---|---|
| `engine/src/` | Remotion code. `schema.ts` = every scene field. `Episode.tsx` = the whole video; `layouts/` full, host, stage...; `layers/` image, document, video, stats, list, versus... and `visuals.ts`, the picture-the-number panels (receipt, cash stacks, people grid, paycheck, years of pay, balance, estimates line: use these instead of a run of counters, checker rule P05); `layers/explain.ts` = flow (money moving between boxes), trend line, split-flap board, myth vs fact, house builder, calendar flip; `layers/intro.ts` = title drop and road trip for openings; `paint/stamps.ts` = stamps, lawn signs, price tags, name tags (style `name`, a lower third for portraits) and pen marks over any scene; an image layer with `enter: wipe` sweeps in over the one before (then/now). Camera punch (`punch=`) is opt-in only: the owner does not want it on every shot. Every scene can also take `transition` (fade, push, cut, whip, zoom, wipe, flash) and `motion.punch` (an opt-in camera bump); there is no whole-frame creep (it made everything shiver, see MISTAKES.md 29 Oct) and counters roll. `layers/drama.ts` = bubble, ticker, domino, gauge, iceberg, race, stairs, chapter opener; `layers/story.ts` = jenga, nest, donut, funnel, loop, burn, flip, alerts, press, tug, scorecard, end card; `layers/Photos.tsx` = pile (photos thrown on a desk) and board (cork evidence board with red string). Transitions also include the channel's own paint, bucket, tear, shutter, pixel, slam, doors, scribble, film, glitch (`Episode.tsx`). `chapterTag: true` and `music` at the top of scenes.json turn on the corner chapter tag and the music bed. Kinetic scenes take `style` (marker, slam, strips, chalk, over, notebook), `background` and `host` (`layouts/KineticLayout.tsx`). Host scenes take `big` (board about 30% larger, Paige at its corner) and `boxIn` (drop, rise, slide, swing, while Paige stays). Stamps also come as burst, speech, sticky; marks as spot. In a plan row: `tr=`, `stamps=`, `marks=`, `punch=`, `push=`, `big=`, `box_in=` (scenekit `_extras`). `rig/` the stickman and Paige; `paint/` MS Paint drawing. |
| `agents/builder/scenekit.py` | The scene-building language (`Video`, row kinds, anchors `sentence` or `(sentence, 'word')`, `bg`, `mood`, `side`). `README.md` there. |
| `agents/` | Python helpers listed above, plus `cutout/` (background removal), `prep/` (fit pictures to 1920 wide into `assets/fit/`), `planner/PLANNER.md`, `shared/assets_index.py`. |
| `cli/` | The npm commands: `paige.ts` (main), `project.ts`, `chunkcache.ts` (re-render only changed chunks), `fastlane.ts` + `fastcheck.ts` (ffmpeg GPU lane, off; only zoom-in single-picture scenes, 0 scenes in Video 03 qualify), `stills.ts`, `sheet.ts`, `shots.ts`, `shorts.ts` + `shortsCore.ts` (Shorts). |
| `rules/` | `RULES.md` (the rules), `MISTAKES.md` (log), `LONGFORM.md`, `check/check.ts` (rule ids). |
| `library/` | Look data: `channels/paige.json` (host, theme, fps), `themes/`, `poses.json`, `props.json`, `templates/`, `CATALOG.md`. |
| `review/` | The review page server and UI. |
| `projects/<name>/` | One video: `scenes.json`, `plan_outline.py`, `plan_scenes.py`, `plan.md`, `script.md`, `audio/`, `assets/` (`images`, `documents`, `maps`, `clips`, `fit`, `index.json`, `requests.json`), `globe/`, `review/` (sign-off status, comments, sync audit), `scratch/`. |
| `out/<name>/` | TEMPORARY: renders, chunk cache, stills. Rebuilt on the next export. |
| `../01_ACTIVE_PRODUCTION/<NN - Title>/final/` | PERMANENT, one per video: `<name>.mp4`, thumbnails, `thumbnail_src/` (maker scripts + cut-out pictures), `youtube_upload.md` (titles, description, chapters). Which folder a project ships to is in `projects/<name>/release.json`. |

## Keep vs temporary

| Keep forever | Temporary (`npm run clean`) |
|---|---|
| `final/` in the episode folder: MP4, thumbnails, their sources, title and description, `shorts/` | `out/<name>/` (renders, chunk cache, stills), `scratch/`, `__pycache__`, `assets/fit` |
| `script.md`, `plan*`, `scenes.json`, `shorts.json`, `audio/`, `globe/`, `review/` | with `--assets`: downloaded `images`, `documents`, `maps`, `clips` (fetch again from `assets/index.json`) |
| `assets/index.json`, `requests.json`, `uploads/`, `cutouts/`, `paper/`, `textures/` | |

The published MP4 is a hard link to the one in `out/`, so cleaning `out/` does not remove it. Put anything you want to keep (thumbnail scripts, chosen pictures) in `final/`, never in `scratch/` or `out/`. Cleaning with `--assets` means re-rendering later needs the pictures downloaded again.

## Projects

- `motion_lab`: a reel of the transitions, kinetic styles, board moves, panels and skits, each on real Video 06 narration, with effects and music (`build_lab.py` cuts the voice and builds it; `scratch/render_reel.ts` renders it, about 3 minutes). The bar race is not in it: neither script has a recorded series for one. Not for upload: its "demo" text is blocked by F05. Look here first when choosing what to use.
- `east_india_company`: Video 03 (the live one). Script and research in `../01_ACTIVE_PRODUCTION/03 - The Company That Became a Country (East India Company)/`.
- `why_us_rich_latin_america_poor`: Video 01. `paige_sample_reel`: demo.
- `napoleon_life`: a Noesis test project (3.6 GB).

## Known weak spots (not fixed)

- Continuation scenes (a long sentence group cut in two) repeat the same picture, and three-scene runs show one picture for 20 to 25 s. In Video 03: 38 runs, 82 scenes. Fix idea: in `plan_outline.py` give cut parts a second picture or a different move, or have `plan_scenes.py` use `ats` (picture change inside one scene).
- Fast lane covers almost nothing (see `cli/fastlane.ts`).
- Typed on-screen text comes from the Whisper words; names can be misspelled (`FIXES` in `plan_scenes.py`).

## Do not read (big or historical; skip unless a task names them)

- `engine/previews/golden/` (1400+ golden stills), `out/`, `animated/` (untracked renders, GBs), `node_modules/`, `design/`.
- `docs/log/*` (dated records; `ANIMATION_HANDOFF.md` and `STUDIO_UPGRADE_LOG.md` are 500+ lines each), `ENGINE_MENU.md` (generated, 2500 lines; run `npm run menu`), `codex/review/reports/` (finished job reports).
- `check_out*.txt`, `syncaudit_out*.txt` in this folder are untracked leftovers, ignore them.
- `CODEX_ENGINE_LOG.md` (old Codex task reports) is history; the rejected stickman recipes (`agents/builder/scene_recipes.py`) were removed; see `CLEANUP_REPORT.md`.

## Original illustration authoring and planning

docs/ANIMATION_CATALOG.md locates categorized original source and previews. docs/SCENE_RECIPES.md covers six presets, configurable cast/timing and the paperwork montage. docs/SCENE_CHOICE_ASSISTANCE.md documents the structured intent advisor (npm run scenechoices / planningtest). Episode 13 review/primary_evidence.md and review/visual_intent.md record the source-backed timed mechanism trial and remaining dependencies. These tools are isolated from production scenes.json; do not infer a completed builder integration.

Review original scenes: review/app/Animations.tsx (live shared recipe player), review/server/animationDrafts.ts (versioned per-scene authoring metadata), /api/animation-drafts. npm run animationdraft regenerates saved scene settings; animationinstall dry-runs/installs a verified package and retained provenance without changing scenes; animationregenerate recreates a preview from installed settings. animationreviewtest covers persistence/installation guards. docs/SCENE_RECIPES.md has usage/limits. Short preview render/progress/stop/install controls now use server/animationJobs.ts + animationRender.ts; browser QA and rebuild-persistent shot assignment remain pending.

## Studio upgrade checkpoint (11 November2026)

Start docs/log/ANIMATION_HANDOFF.md -> docs/log/STUDIO_CHECKPOINT_2026_11_11.md for current implementation/remaining work. `npm run studiocheck -- obama_bailout --render-proof` runs the consolidated18checks and short isolated proof. Original documentary stages: engine/src/original/scenes/documentary/README.md; catalogue lookup: `npm run animationcatalog -- --search documentary-stage`. Episode13 keeps durable edits/assignments under review/.

## Current studio-first delivery

Read docs/log/STUDIO_DELIVERY_2026_11_11.md for package commits/revert map and source-isolation verification. New UI/API tools: docs/THUMBNAIL_BUILDER.md, docs/METADATA_WORKSPACE.md, docs/CROWD_SCENES.md. `npm run templatecatalog -- --search flow` exposes114existing templates without modifying an episode. docs/log/STUDIO_ROADMAP.md tracks the larger unfinished programme.

**What is left on the Ziro engine:** `ENGINE_STATUS.md` (the one remaining-tasks list).
