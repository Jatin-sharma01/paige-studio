# Ep 03 paper-cut shots

All 196 PC / MG / TXT shots from `../ep03_storyboard.csv` are drawn here in code. The other 40 shots (PNT, DOC, ARC) come from public domain files fetched by `../download_assets.py` into `../assets/`.

| File | What it holds |
|---|---|
| `shot_table.js` | Shot ids, frame counts and storyboard text. Rebuild with `python build_shot_table.py` after any timing change. |
| `engine.js` | Paper-cut engine and shared kit (people, notes, coins, press, maps, charts). `BOIL` sets the edge wiggle (0.5 since the owner's note on the hook). |
| `act0_cold_hook.js` ... `act5_closing.js` | One function per shot, `S[id](frame, n)`. Beats are fractions of the shot length, so re-timed shots keep their pacing. |
| `player.html` | Open in Chrome to scrub any shot. `?capture=1&shot=N` is the render mode. |
| `render_shots.py` | Frame-exact 24 fps MP4s into `renders/` (not in git). |

## Render on the PC

```
pip install playwright
python render_shots.py --jobs 4          # every drawn shot that has no MP4 yet
python render_shots.py 117 140-145       # re-render chosen shots
python render_shots.py --stills 76-114   # quick 10% / 50% / 95% stills for checking
```

Each MP4 is exactly the storyboard frame count, so in Resolve they drop onto V1 back to back from frame 0 with the PNT/DOC/ARC clips in the gaps. `../scratch/make_preview_reel.py A B out.mp4` joins a range with navy placeholder cards for the shots that are not drawn.
