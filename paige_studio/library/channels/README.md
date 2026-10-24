# library/channels/

One file per YouTube channel (Paige's is the default; add more here if you start another channel): what every video on that channel shares, so the host, the look and the format are decided once and not again for each video.

| File | What it is |
|---|---|
| `paige.json` | Paige's channel (the default for new videos). Host Paige, the parchment theme without the sepia filter, a 5% paper texture, 30 fps, short fades, and the look decisions in words. |
| `paige_kit/` | Copied into every new Paige video: `assets/textures/paper.jpg`, plus its asset log entry in `kit.json`. |

## How it works

- A video joins a channel with `"channel": "paige"` at the top of its `scenes.json`. `npm run new <name> "Title"` (and **New video** on the projects page) does this for you: it uses the channel marked `"default": true`, or the one you name with `--channel <name>`; `--channel none` makes a video with no channel.
- When the video loads (preview, still, sheet, render, check), the profile fills in whatever `scenes.json` leaves out: `fps`, `px`, `theme`, each scene's `transition`, the host in host scenes and full-scene corners (`host`), and the paper texture on real-picture backgrounds (`background`). Anything a scene sets itself wins.
- Write `"look": "host"` for a character on a stage, and it becomes the channel's host. The templates use this, so they work on any channel (with no channel it means Paige).
- Change the profile, and every video on the channel follows at its next preview or render. A video that must stay as it was sets the field in its own `scenes.json`.
- A video without a channel still gets Paige as host; its theme and fps come from its own `scenes.json`.

## Profile fields

| Field | What it sets |
|---|---|
| `description` | Who the channel is for, in a line. |
| `default` | `true` on the channel new videos join when none is named. One channel only. |
| `host` | Defaults for the host: `look` (from `library/looks.json`), and any other character field such as `idle` or `scale`. |
| `fps`, `px` | Frame rate and MS Paint pixel size. |
| `theme` | A theme name from `library/themes/`, or `{"base": ..., ...changes}`. |
| `transition` | `fade`, `push` or `cut`, for scenes that don't say. |
| `background` | `blur`, `dim`, `paper`, `paperOpacity` defaults for scenes with a real background picture. |
| `kit` | A folder here copied into each new project; its `kit.json` lists the asset log entries. |
| `locked` | The look decisions in words. The planner reads them before planning a video. |

## A new channel

Copy `paige.json` to `<name>.json`, change the host and theme, set `"default"` on only one channel, and make a sample reel (see `projects/paige_sample_reel/build_reel.py`) to approve the look before the first full build.
