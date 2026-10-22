# Noesis Studio

The Noesis video system: Ziro-style money and history videos, and Movie 101 from episode 04 on. One `scenes.json` per video describes every scene; the engine draws it in an MS Paint style over real public domain pictures, maps and clips, and renders the whole MP4. You watch it live on a review page, point at what's wrong, and export the MP4 only after you approve it.

Rendering and the live preview cost no AI tokens. Agents (Claude Code, or Gemini in Antigravity) only write `scenes.json`, find and log assets, and answer your comments.

## Quick start (Windows, from this folder)

Once, with [Node.js 22](https://nodejs.org) and Python 3.10+ installed:

```
npm install
pip install faster-whisper "rembg[gpu]" pillow numpy
```

The demo (its two stand-in pictures are made by a script):

```
python projects/demo_studio/make_demo_assets.py
npm run review demo_studio
```

then open http://localhost:4321. The demo's `make_demo_assets.py` needs `projects/demo_real/assets/shipwreck.jpg` for the ship cutout; `projects/demo_real/SOURCES.md` has the download line.

The Claude chat on the review page uses your Claude Code login: run `claude` once in a terminal and log in (or set `ANTHROPIC_API_KEY`). Without a login the rest of the page still works, and the chat tells you how to log in the first time you write to it. `npm run review <name> -- --no-claude` hides the chat.

## How a video gets made

1. **Script.** Written and approved first (Movie 101: the episode's `script.md`, following the repo's `CLAUDE.md`).
2. **Project.** `npm run new ep04_gold_standard` copies `projects/_template/`.
3. **Voice and timings.** You record `audio/voice.mp3`; `python agents/align/align.py ep04_gold_standard` times every word with Whisper on the graphics card and measures loudness for the mouths.
4. **Sign-off 1: the scene plan.** The planner agent (`agents/planner/PLANNER.md`) proposes a theme, the cast and every scene in words in `plan.md`. You approve it or change it on the review page.
5. **Assets.** The downloader agent (`agents/downloader/`) finds public domain pictures, documents and clips, downloads them, and logs source, licence and credit. What it can't find, it asks for; each request shows on the review page with an Upload button. Photo cutouts go through `agents/cutout/` (background removal plus a white sticker edge).
6. **scenes.json.** The planner writes every scene from the catalog's templates and runs `npm run check` until there are no errors.
7. **Sign-off 2: the live preview.** `npm run review ep04_gold_standard`. Watch, select what's wrong with the pen, square or circle tool (it lands in the Claude chat), say what should change, and the preview updates within a second. Or save it as a comment for an agent to fix later.
8. **Sign-off 3: the final MP4.** Export on the review page (or `npm run render`). It refuses until the preview of this exact `scenes.json` is approved. Watch the MP4 once more, then approve it.

Agents never approve for you: they set a sign-off to "waiting" and ask.

## Folders

Each folder has its own README.

| Folder | What it is |
|---|---|
| [`engine/`](engine/README.md) | The Remotion code that draws and renders a `scenes.json`: layouts, the rigged stickman, maps, charts, pictures, documents, clips, cutouts. `engine/src/schema.ts` is the reference for every field. |
| [`library/`](library/README.md) | What scenes are built from: templates, themes, poses, looks, props, objects, the world map. [`library/CATALOG.md`](library/CATALOG.md) lists every name with what it is, its mood, and when to use and avoid it. |
| [`rules/`](rules/README.md) | [`RULES.md`](rules/RULES.md) (what every agent follows), [`MISTAKES.md`](rules/MISTAKES.md) (mistakes so far and the rule that prevents each), and the checker. |
| [`agents/`](agents/README.md) | The jobs around a video: planner, downloader, Whisper alignment, background cutout. |
| [`review/`](review/README.md) | The review page: live preview, scene cards, comments with boxes, uploads, asset requests, the Claude chat, the three sign-offs. |
| [`cli/`](cli/README.md) | The `npm run` commands. |
| [`projects/`](projects/README.md) | One folder per video, the template, and the demos. |
| `out/` | Renders, stills and scene sheets (not in git). |

## Commands

| Command | What it does |
|---|---|
| `npm run new <name>` | Start a project from the template. |
| `npm run review <name>` | The review page on http://localhost:4321. |
| `npm run check <name>` | The rules checker. Errors block the render. |
| `npm run sheet <name>` | One picture per scene in `out/<name>/sheet.html`. |
| `npm run still <name> <seconds>` | One frame as a PNG. |
| `npm run render <name>` | The final MP4 in `out/<name>/`, after the preview is approved. |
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

## Status

Built and tested: the engine and every layout, the checker, the review page (preview, comments, boxes, uploads, sign-offs, the chat with its limits), the render gate, the scene sheet. Not yet tried on a real machine: the downloader's live site searches (the build machine couldn't reach those sites), Whisper on the graphics card, and `rembg` background removal. The first real run of each should be watched.

The voice-over step (Voice Studio, generating the voice through MCP) is still to be decided.
