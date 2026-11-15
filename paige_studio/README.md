# Paige Studio

Our own video studio, hosted by Paige: long-form money and history explainers in an MS Paint style. It started as a copy of Noesis Studio (Movie 101, now removed); everything here is ours. One `scenes.json` per video describes every scene; the engine draws it in an MS Paint style over real public domain pictures, maps and clips, and renders the whole MP4. You watch it live on a review page, point at what's wrong, and export the MP4 only after you approve it.

Rendering and the live preview cost no AI tokens. Agents (Claude Code, or Gemini in Antigravity) only write `scenes.json`, find and log assets, and answer your comments.

## Quick start (Windows)

Install [Node.js](https://nodejs.org) (the LTS version) once. Then **double-click `start.bat`** in this folder. The first time it installs everything (a few minutes); after that it opens the page in your browser straight away, on the list of your videos. Keep its black window open while you work; closing it stops the page. Double-clicking it again while it runs just opens the page. If another program already has the address, the window says so and this one starts on the next address (http://localhost:4332 and so on); the projects page always shows which folder it is using. For a desktop icon: right-click `start.bat`, Send to, Desktop (create shortcut).

On the projects page:

- **New video**: a title and a folder name (lowercase, like `us_vs_latin_america`), then Create and open. It joins the default channel (`library/channels/paige.json`): Paige hosts, with the channel's theme, fps and look already set.
- **Open** any video to review it; **← Projects** on the review page goes back. One video is open at a time; switching keeps everything, since it is all saved already.

Everything is saved as you go, as plain files in `projects/<name>/`: the scenes, comments, sign-offs, uploads and the chat. There is no Save button. Pictures, clips and audio are not in git (they are too big), so back up `projects/` with the rest of your video files.

For the Python tools (Whisper timing, background removal), once:

```
pip install faster-whisper "rembg[gpu]" pillow numpy
```

Without the .bat (any system): `npm install` once, then `npm run review` (projects page) or `npm run review <name>` (one video), and open http://localhost:4331.

The Claude chat on the review page uses your Claude Code login: run `claude` once in a terminal and log in (or set `ANTHROPIC_API_KEY`). Without a login the rest of the page still works, and the chat tells you how to log in the first time you write to it. `start.bat --no-claude` (or `npm run review -- --no-claude`) hides the chat.

## How a video gets made

1. **Script.** Written and approved first, in the video's folder in `01_ACTIVE_PRODUCTION/`, following the repo's `CLAUDE.md`.
2. **Project.** **New video** on the projects page, or `npm run new us_vs_latin_america "Why the US Became Rich"`. Either copies `projects/_template/` and the channel kit, and sets `"channel": "paige"`.
3. **Voice and timings.** You record `audio/voice.mp3`; `python agents/align/align.py us_vs_latin_america` shortens long pauses into `audio/voice.tight.wav`, times every word of it with Whisper on the graphics card, measures loudness for the mouths, and reports the pace in words per minute.
4. **Sign-off 1: the scene plan.** The planner agent (`agents/planner/PLANNER.md`) proposes the cast and every scene in words in `plan.md`. You approve it or change it on the review page.
5. **Assets.** The downloader agent (`agents/downloader/`) finds public domain pictures, documents and clips, downloads them, and logs source, licence and credit. What it can't find, it asks for; each request shows on the review page with an Upload button. Photo cutouts go through `agents/cutout/` (background removal plus a white sticker edge); `agents/prep/` makes sized copies (no flicker) and paper prints of portraits.
6. **scenes.json.** The planner writes `plan_scenes.py` (one row per scene) and `agents/builder/scenekit.py` turns it into the whole `scenes.json` in the house style; `agents/globe/globe.py` renders the globe map shots. Then `npm run check` until there are no errors (see `agents/builder/README.md`).
7. **Sign-off 2: the live preview.** `npm run review us_vs_latin_america`. Watch, select what's wrong with the pen, square or circle tool (it lands in the Claude chat), say what should change, and the preview updates within a second. Or save it as a comment for an agent to fix later.
8. **Sign-off 3: the final MP4.** Export on the review page (or `npm run render`). It refuses until the preview of this exact `scenes.json` is approved. Watch the MP4 once more, then approve it.

Agents never approve for you: they set a sign-off to "waiting" and ask.

## Folders

Each folder has its own README.

| Folder | What it is |
|---|---|
| [`engine/`](engine/README.md) | The Remotion code that draws and renders a `scenes.json`: layouts, the rigged stickman, maps, charts, pictures, documents, clips, cutouts. `engine/src/schema.ts` is the reference for every field. |
| [`library/`](library/README.md) | What scenes are built from: channel profiles ([`channels/`](library/channels/README.md): host, theme, fps and look per YouTube channel), templates, themes, poses, looks, props, objects, the world map. [`library/CATALOG.md`](library/CATALOG.md) lists every name with what it is, its mood, and when to use and avoid it. |
| [`rules/`](rules/README.md) | [`RULES.md`](rules/RULES.md) (what every agent follows), [`MISTAKES.md`](rules/MISTAKES.md) (mistakes so far and the rule that prevents each), and the checker. |
| [`agents/`](agents/README.md) | The jobs around a video: planner, downloader, Whisper alignment, background cutout. |
| [`review/`](review/README.md) | The review page: live preview, scene cards, comments with boxes, uploads, asset requests, the Claude chat, the three sign-offs. |
| [`cli/`](cli/README.md) | The `npm run` commands. |
| [`projects/`](projects/README.md) | One folder per video, the template, and the demos. |
| `out/` | Renders, stills and scene sheets (not in git). |

## Commands

| Command | What it does |
|---|---|
| `start.bat` | Double-click: installs on the first run, then opens the projects page. |
| `npm run new <name> [title] [--channel <c>]` | Start a project from the template, on the default channel (`library/channels/`). |
| `npm run review [name]` | The review page on http://localhost:4331: the projects list, or straight into one video. |
| `npm run check <name>` | The rules checker. Errors block the render. |
| `npm run sheet <name>` | One picture per scene in `out/<name>/sheet.html`. |
| `npm run still <name> <seconds>` | One frame as a PNG. |
| `npm run draft <name> [--frames=0-899]` | A half-size proxy MP4 of the whole video in `out/<name>/<name>.draft.mp4`, about 4 times faster than the export (a 65-minute video in roughly 15 minutes). Smooth in any player, for judging pacing; not for upload and not a sign-off. |
| `npm run render <name>` | The final MP4, after the preview is approved. Rendered in `out/<name>/`, then published (hard link, no second copy) to `final/` in the episode folder named in `projects/<name>/release.json`. `npm run publish <name>` does only that step; `npm run clean <name> [--assets] [--apply]` clears the temporary files (dry run unless `--apply`). Keep-vs-temporary table: `CODEMAP.md`. | The export renders 4 pieces of the video at once and joins them (`PAIGE_PARALLEL=1` renders it in one piece); about 55 frames a second on an 8-core PC with a graphics card, so a 65-minute video takes about 35 minutes.
| `npm run catalog` | Rebuild `library/CATALOG.md` after a library change. |
| `npm run studio <name>` | Remotion Studio, for engine work. |

## The look

- Drawings are made at half resolution and snapped to the colours used, so edges are hard and jagged like MS Paint, with a white chalk edge so they never disappear into a dark background.
- Each video gets its own theme (palette, texture, colour grade for pictures). The planner proposes one and you approve it; white backgrounds only for explainer moments.
- Patrick Hand is the font everywhere.
- Motion is calm: poses ease and settle, small head tilts, blinks and eyebrows; the mouth moves only with the voice. New screen layers slide in and push the old one out; captions and labels pop in.
- Pictures, documents and clips are public domain only (archive.org, LOC, NARA, Wikimedia Commons PD, NASA, DVIDS, government footage, destockd.com), with a credit line on screen when the source asks for one. No Pexels-style stock. AI images only if you ask for one, and never presented as real.

## Speed

Rendering runs Chrome on the CPU, one frame per core at a time; the graphics card helps little. On the 4-core machine this was built on, the 28-second demo took about 75 seconds. A desktop with more cores is faster (`npm run render <name> -- --concurrency=8`). Whisper and background removal use the graphics card.

**Re-exports only render what changed.** `npm run render` cuts the video into chunks of whole scenes (about 40 seconds each, started afresh at every chapter card) and keeps each finished chunk in `out/<name>/cache/`, named after a hash of everything it depends on: the engine and library code, the scenes in the chunk and the one before it, their words, the voice loudness and the project files they use. Edit a scene, a caption or a picture and only the chunk it sits in (plus the one after, which fades in over it) renders again; the rest are joined as they are, so a small fix takes a few minutes instead of the full export. The first export of a video renders everything. Joined output matches a plain export within encoder noise (average 52 dB PSNR against it on a 60-second test, no frame under 43 dB). `PAIGE_CACHE=0` turns it off; the `out/<name>/cache/` folder can be deleted at any time (about the size of the MP4).

**Fast lane for picture scenes (built, not yet compared with Remotion: off unless `PAIGE_FAST=1`).** Picture scenes with a caption (one picture shown whole on a blurred copy of itself, slowly pushing in) are the slowest to export, because Chrome saves every frame of a photograph as a lossless PNG (about 13 frames a second against 25 to 45 for other scenes, and about a quarter of Napoleon's frames). With `PAIGE_FAST=1` the body of such a scene is made by `cli/fastlane.ts`: Chrome draws three stills once (the background and blurred fill, the graded picture at 4x size on transparent, and the caption/credit/year on transparent), and ffmpeg (`zoompan`, using the engine's own camera maths) moves the picture over the plate, lays the caption on top and encodes with the same x264 settings. The first 0.35 s of each scene, where it fades in over the one before, still goes through Remotion, so the dissolve is the engine's own. It uses ffmpeg on the CPU, not the graphics card (the NVENC encoder would not join cleanly with the other chunks). Anything it cannot make, or any error, falls back to Remotion for those frames. Before the first real use, compare one scene: `npm run fastcheck <name> <scene id>` makes it both ways and prints the PSNR of three frames (45 dB or more is identical to the eye; under 30 means do not use it) and leaves the stills in `out/<name>/fastcheck/`.

## Status

Built and tested: the engine and every layout, the checker, the review page (preview, comments, boxes, uploads, sign-offs, the chat with its limits), the render gate, the scene sheet. Not yet tried on a real machine: the downloader's live site searches (the build machine couldn't reach those sites), Whisper on the graphics card, and `rembg` background removal. The first real run of each should be watched.

The voice-over step (Voice Studio, generating the voice through MCP) is still to be decided.


## Studio improvements and maintenance

Track work in [docs/log/STUDIO_IMPROVEMENTS.md](docs/log/STUDIO_IMPROVEMENTS.md); resume animation development from [docs/log/ANIMATION_HANDOFF.md](docs/log/ANIMATION_HANDOFF.md). Planning now includes [rules/SCENE_SELECTION.md](rules/SCENE_SELECTION.md) before template selection. The selection algorithm/episode integration is not implemented by that guide.

```powershell
npm run animationpreview -- --pickup
npm run storageaudit -- --days 7
npm run storageaudit -- --days 7 --project obama_bailout --json
```

Storage audit is read-only and covers out/project, scratch and assets/fit; sizes are logical, not guaranteed reclaimable space. A seven-day threshold flags review, never deletes projects or overrides active/delivered/lab protection. Canonical animation previews live outside disposable project scratch; old commands still forward to them. No cleanup automation is scheduled.
