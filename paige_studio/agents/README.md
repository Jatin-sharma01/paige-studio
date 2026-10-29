# agents/

The jobs agents do around a video, each in its own folder. Any agent can do any of them: Claude Code in a terminal, Claude in the review page, or Gemini in Antigravity. The instructions are plain files, so nothing is tied to one AI.

| Folder | Job | Run |
|---|---|---|
| `planner/` | Script to `plan.md` (sign-off 1), then to the full `scenes.json` (sign-off 2). Read `PLANNER.md`. | an agent following `PLANNER.md` |
| `downloader/` | Finds public domain pictures, documents and clips, downloads them, logs source and licence. Read `AGENT.md`. | `python agents/downloader/fetch.py search ...` / `get ...` |
| `align/` | Shortens long pauses in the narration (`voice.tight.wav`), times every word with Whisper on the graphics card, measures loudness for the mouths, and reports the pace and where the voice differs from the script. | `python agents/align/align.py <project>` |
| `cutout/` | Removes a photo's background and adds the white sticker edge, for photo-cutout animation. | `python agents/cutout/cutout.py <photo> --project <project>` |
| `builder/` | Builds a whole `scenes.json` in the house style from a short plan (`plan_scenes.py` in the project): timing from the voice, Paige's poses, pictures, globe shots. Read its `README.md`. | `python projects/<project>/plan_scenes.py` |
| `globe/` | 3D globe map shots (NASA Blue Marble, terrain, borders, pins, routes) rendered to clips, flying from place to place. From the Noesis Ep 04 globe. | `python agents/globe/globe.py <project>` |
| `prep/` | Gets pictures ready for the locked look: copies sized for their place on screen (no flicker on big scans), paper prints for portraits, the channel kit's paper texture. | `python agents/prep/prep.py fit|print|all <project> ...` |
| `shorts/` | Picks the Shorts in a finished long video and writes `shorts.json`: start and end on whole sentences, a hook, a title. Read `SHORTS.md`. Rendering is `npm run short <project> render` or the review page's Shorts view. | an agent following `SHORTS.md` |
| `shared/` | `assets_index.py`: reads and writes `assets/index.json`, with the allowed licences. | used by the tools above |

## Setting up Python once

```
pip install faster-whisper "rembg[gpu]" pillow numpy
```

`faster-whisper` and `rembg[gpu]` use the NVIDIA card (CUDA). `align.py` also needs FFmpeg on the PATH (`winget install ffmpeg`). If CUDA says `cublas64_12.dll` is missing, `align.py` borrows the CUDA libraries from the `nvidia-*` pip packages, from Voice Studio's runtime, or from folders in `PAIGE_CUDA_DIRS`; `pip install nvidia-cublas-cu12 nvidia-cudnn-cu12` is the clean fix. Without one, use `rembg` instead of `rembg[gpu]` and pass `--cpu` to align. The downloader needs only Python itself (Pillow only to turn TIFF scans into JPEG). On Windows, run these from the `paige_studio` folder; the review page finds Python as `python` (set `PAIGE_PYTHON` if yours is called something else).

## Status

`cutout.py`'s trimming and white edge are tested (the demo uses them); the background removal itself needs `rembg` on the owner's PC. The downloader's file download and logging are tested offline; its site searches (Wikimedia, LOC, archive.org, NASA, NARA, DVIDS) follow each site's public API but could not be tried from the machine they were written on, so the first real run should be watched. `align.py`'s pause shortening, script matching, pace and loudness are tested; the Whisper step needs the owner's PC.
