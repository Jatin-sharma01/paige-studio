# Paige Studio: where is what

Read this first so you do not have to search the code. Commands run from `paige_studio/`. Rules for editing are in `rules/RULES.md`; mistakes already made are in `rules/MISTAKES.md`.

## Making a video, in order

| Step | Command / file | Notes |
|---|---|---|
| New project | `npm run new <name>` | Copies `projects/_template/`. |
| Voice | `python agents/voice/voice.py <name>` | Voice Studio on :3900. Config in `projects/<name>/audio/voice.json`. |
| Align voice to script | `python agents/align/align.py <name>` | Writes `audio/voice.tight.wav`, `voice.tight.words.json`, `levels.json`, `align_report.md`. |
| Scene plan | `projects/<name>/plan_outline.py` (+ `plan_head.md`) | `ROWS` text block: `sentence[@word] \| TYPE \| description \| pictures`. Long scenes are cut at sentence boundaries. Writes `plan.md`. |
| Pictures | `agents/downloader/` (AGENT.md, `fetch.py`), `projects/<name>/assets/requests.json` + `assets/index.json` | `index.json` is the licence log. Antigravity does the downloading. |
| Build scenes | `python projects/<name>/plan_scenes.py` | Turns the plan into `scenes.json` through `agents/builder/scenekit.py`. Numbers, lists, globes, stage scenes are dicts at the top of `plan_scenes.py`. |
| Globes | `PAIGE_GL=angle python agents/globe/globe.py <name>` | Renders only the shots in `projects/<name>/globe/shots.js` that are not rendered yet. Pins use `'at': '@Word'`. |
| Check | `npm run check <name>` | Rules checker (`rules/check/`). 0 errors needed. |
| Sync audit | `npm run syncaudit <name>` | `agents/syncaudit/audit.py`. Pins, captions, typed text vs the spoken words. Writes `review/sync_audit.md`. Run after every rebuild. |
| Review | `npm run review <name>` | Page on http://localhost:4331. Three sign-offs (plan, preview, final). |
| Export | `npm run render <name>` | Refuses until the preview is approved. Chunk cache in `out/<name>/cache/`. When it finishes it publishes the MP4 into the episode's `final/` folder (`npm run publish <name>` does that alone). |
| Shorts | `agents/shorts/SHORTS.md` → `projects/<name>/shorts.json`; `npm run short <name> [sentences|render|upload]` | Cut from the published MP4 with ffmpeg (no re-render; about 4 s a Short). Review, edit and render in the review page's **Shorts** view. Writes `final/shorts/*.mp4` + `shorts_upload.md`. Helpers shared with the page are in `cli/shortsCore.ts`. |
| Clean up | `npm run clean <name> [--assets] [--apply]` | Dry run by default. Refuses until the video is published. See "Keep vs temporary". |

## Folders

| Path | What |
|---|---|
| `engine/src/` | Remotion code. `schema.ts` = every scene field. `Episode.tsx` = the whole video; `layouts/` full, host, stage...; `layers/` image, document, video, stats, list, versus...; `rig/` the stickman and Paige; `paint/` MS Paint drawing. |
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

- `east_india_company`: Video 03 (the live one). Script and research in `../01_ACTIVE_PRODUCTION/03 - The Company That Became a Country (East India Company)/`.
- `why_us_rich_latin_america_poor`: Video 01. `paige_sample_reel`: demo.
- `napoleon_life`: a Noesis test project (3.6 GB).

## Known weak spots (not fixed)

- Continuation scenes (a long sentence group cut in two) repeat the same picture, and three-scene runs show one picture for 20 to 25 s. In Video 03: 38 runs, 82 scenes. Fix idea: in `plan_outline.py` give cut parts a second picture or a different move, or have `plan_scenes.py` use `ats` (picture change inside one scene).
- Fast lane covers almost nothing (see `cli/fastlane.ts`).
- Typed on-screen text comes from the Whisper words; names can be misspelled (`FIXES` in `plan_scenes.py`).

## Safe to remove later (nothing deleted yet)

Cleaned on 27 Oct 2026: loose files and old stills in `out/`, `projects/zz_thumb`, `projects/preview_paige`, the picture-hunt scripts in `east_india_company/scratch/` (still in git history), root logs. Kept: finished MP4s in `out/`, and `napoleon_life` (ask before removing).
