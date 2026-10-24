# projects/

One folder per video. Start one with **New video** on the projects page (`start.bat`), or `npm run new <name> "Title"` (lowercase, `_` or `-`, e.g. `us_vs_latin_america`). Both copy `_template/` and the channel kit, fill in the title, and put the video on the default channel (`library/channels/`). Everything about a video is saved in its folder as you work.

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

## Our videos

| Project | What it is |
|---|---|
| `why_us_rich_latin_america_poor` | Video 01: why the US became rich while Latin America stayed poor. Script, aligned voice and pictures are in; the scenes are being rebuilt. |
| `paige_sample_reel` | 73 s look test: one of every scene type on the real narration. `build_reel.py` makes it; re-run it after a look change and watch it before a full build. |
| `preview_paige` | The first three-scene test of Paige. |
