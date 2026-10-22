# projects/

One folder per video. Start one with **New video** on the projects page (`start.bat`), or `npm run new <name> "Title"` (lowercase, `_` or `-`, e.g. `ep04_gold_standard`). Both copy `_template/` and fill in the title; `ep<number>_...` folders get 24 fps for Movie 101. Everything about a video is saved in its folder as you work.

| File | What it is | Who writes it |
|---|---|---|
| `script.md` | The narration, approved before anything else. | writer, owner |
| `plan.md` | Sign-off 1: theme, cast, scene list in words, assets. | planner agent |
| `scenes.json` | The whole video. Read by the engine, checked by `npm run check`. | agents, the review chat |
| `assets/` | Every picture, clip, document and cutout, logged in `assets/index.json` (source, licence, credit). `uploads/` holds what the owner dropped on the review page; `cutouts/` the background-removed PNGs. | downloader agent, review page |
| `assets/requests.json` | What an agent needs the owner to find. | agents ask, the owner answers on the review page |
| `audio/` | `voice.mp3`, and from `agents/align`: `voice.tight.wav` (long pauses shortened), `voice.tight.words.json`, `voice.tight.levels.json`, `voice.tight.align_report.md`. | owner, align agent |
| `review/comments.json` | The owner's comments, with each one's status. | review page, agents |
| `review/status.json` | The three sign-offs: plan, preview, final. | the owner (agents only ask, with `"waiting"`) |
| `review/chat.json` | The review chat history (not in git). | review page |

Pictures, clips and audio are not stored in git (see `.gitignore`); `assets/index.json` says where each came from, so they can be downloaded again.

## The demos

| Project | Shows |
|---|---|
| `demo_studio` | Every layout: kinetic hook, host with a map route, host with a document and a chart, full-screen map, a stage scene with a cutout and a close-up. |
| `demo` | The first stickman demo: poses, gestures, props, camera. |
| `demo_real` | MS Paint drawing over a real map and a public domain painting. |
| `demo_talking` | Talking-head close-ups with a moving background. |

Projects whose name starts with `demo` get softer checker levels for sources, so they run without real research. Their pictures aren't in git either: download the two in `demo_real/SOURCES.md` into `demo_real/assets/`, copy them into `demo_talking/assets/`, then run `python projects/demo_studio/make_demo_assets.py` for `demo_studio`.
