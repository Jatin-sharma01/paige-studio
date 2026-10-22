---
name: asset-download-and-render
description: Downloads public domain archival assets (Wikimedia via the en.wikipedia gateway, Internet Archive, Destockd) with a licence log, and renders deterministic HTML canvas shots to MP4 fast via headless Chrome piped into FFmpeg. Use for Movie 101 ARC/PNT/DOC asset gathering or rendering PC/MG shots.
---

# Asset download and fast render

Two jobs for Movie 101 episodes: (A) get archival stills and footage for `ARC`, `PNT` and `DOC` shots with a licence trail, and (B) turn a deterministic HTML canvas shot into a frame-exact 24 fps MP4 without real-time recording.

Helper scripts live in the repo at `.claude/skills/asset-download-and-render/scripts/`:
- `fetch_asset.py` (Python, standard library only) for downloads and the licence log.
- `render.mjs` (Node + Puppeteer + FFmpeg) for rendering.

If the scripts are missing, rebuild them from the patterns in this file rather than falling back to screen recording.

The owner's PC: Windows, Node 24, Puppeteer, FFmpeg 7.1, Python. Episode folders are under `E:\ai channer\script\video files\01_ACTIVE_PRODUCTION\Movie 101\`. Never move or rename them.

---

## A. Downloading assets

### Where to look, in this order
1. **Wikimedia Commons**, public domain first. Paintings, engravings, decrees, banknotes, early films (`.webm`).
2. **Internet Archive** (Prelinger, newsreels, early cinema) when Commons has no moving image.
3. **Gallica (BnF), Library of Congress, Rijksmuseum, The Met open access** for documents and prints. Download by hand or by direct URL and log the row yourself.
4. **Destockd** only as a last resort for footage, and only after the checks in "Verify, don't trust" below.

### Network quirk
The owner's network resets connections to `commons.wikimedia.org` (`WinError 10054`). These work:
- `en.wikipedia.org/w/api.php` for file info on Commons files (same media repository).
- `upload.wikimedia.org` for the actual image or video bytes.
- Search: `commons.wikimedia.org` and `commons.m.wikimedia.org` were both reset in testing. `commons-search` tries `api.wikimedia.org/core/v1/commons/search/page` first, then those hosts. If all fail, search Commons in a browser and pass the exact `File:` name to `commons`.

File info request (Commons file, through the Wikipedia gateway):
```
https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&titles=File:<NAME>&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=3840
```
`query.pages[0].imageinfo[0]` holds `thumburl` (scaled to 3840 px), `url` (original), `descriptionurl`, and `extmetadata` (`LicenseShortName`, `Artist`, `DateTimeOriginal`). Use a descriptive User-Agent; Wikimedia throttles generic ones.

Internet Archive: `https://archive.org/metadata/<ITEM>` lists `metadata` (title, date, `licenseurl`, rights) and `files`; download from `https://archive.org/download/<ITEM>/<FILE>`.

Destockd: `https://destockd.com/api/search?q=<QUERY>&page=1`, header `User-Agent: Mozilla/5.0`; each result's `clip` is a direct MP4 URL on `clips.destockd.com`.

### Commands
Run from the episode folder (Windows cmd); output paths are relative to it:
```
set S=E:\ai channer\script\video files\.claude\skills\asset-download-and-render\scripts
python "%S%\fetch_asset.py" commons-search "assignat 1790"
python "%S%\fetch_asset.py" commons "FRA-A39-Domaines Nationaux-100 livres (1790).jpg" --shot 010 --out assets/documents/shot_010.jpg
python "%S%\fetch_asset.py" archive-list <ITEM_ID>
python "%S%\fetch_asset.py" archive <ITEM_ID> --shot 002 --out assets/footage/shot_002.mp4
python "%S%\fetch_asset.py" destockd-search "paris crowd 1890s"
python "%S%\fetch_asset.py" destockd "paris crowd 1890s" --pick 0 --shot 002 --out assets/footage/shot_002_cand1.mp4
```
Search tip: results are often PDF/DjVu books; add `jpg` or narrower words, and check that a hit is a period scan, not a modern illustration.

Flags: `--note` adds to the log row; `--original` takes the master file instead of the 3840 px scale; `--allow-attribution` permits CC BY / CC BY-SA (author goes in the log for credits); `--unverified` downloads anything else for review only and logs it as `UNVERIFIED`.

### File naming and the licence log
- `assets\paintings\`, `assets\documents\`, `assets\footage\`, file named `shot_NNN.<ext>`. When unsure, save up to three as `shot_NNN_cand1`, `_cand2`, `_cand3` and let the owner pick.
- Every file gets one row in `assets\license_log.csv`: `shot,file,source_page,licence,author,note`. Append; never rewrite existing rows. The script does this automatically.
- Stills: aim for 3000 px wide or more (Ken Burns at 1080p needs headroom).

### Verify, don't trust (lessons from Ep 03)
- **A site's label is a claim, not a fact.** A Destockd clip tagged "1914" showed Brodie steel helmets, which British troops only received from late 1915, so the clip was later war footage (it looked like 1917). Before using any footage, check the period details on screen against the storyboard date: uniforms, helmets, weapons, vehicles, flags, street furniture, film stock. If it doesn't match, mark it `ILLUSTRATIVE FOOTAGE` in the storyboard or drop it.
- **Find the original source.** For Destockd and other aggregators, trace the clip back to an archive item (IWM, archive.org, national archives) and log that page and its licence. Until then the log row stays `UNVERIFIED`.
- **Read the Commons file page, not just the licence tag.** Check the creation date, the author's death date for PD-old claims, and whether a photo of an artwork carries its own licence.
- **Prefer Wikimedia public domain sources.** Their metadata is the easiest to defend in a copyright dispute.
- **Report, don't decide, borderline cases.** List anything `UNVERIFIED` or CC BY for the owner at the next checkpoint.
- Never invent a source, date or author to fill the log. Leave a blank and write `[VERIFY]` in the note.

---

## B. Fast render: seek(t) → headless Chrome → FFmpeg pipe

### Why
Real-time recording (MediaRecorder, OBS) takes the full shot length per take, drops frames under load, and gives variable frame rate WebM. Seeking each frame in headless Chrome and piping the PNG bytes into FFmpeg's stdin is frame-exact, writes no temp images, and splits across CPU cores.

### The page contract
The HTML never animates on its own clock. No `requestAnimationFrame` loop, `setTimeout`, `Date.now()`, `performance.now()` or `Math.random()` in drawing code (seed a PRNG instead). One of these two contracts:

1. **`window.__film`** (preferred for new shots):
   ```javascript
   window.__film = {
     ready: false,
     frames: 243,               // optional; exact count from the storyboard
     seek(t) { drawFrame(t); }  // t = frame / 24; may return a promise
   };
   Promise.all([document.fonts.ready /*, image loads */]).then(() => { window.__film.ready = true; });
   ```
   `frames` may also be called `n`. If `__film.frame(i)` exists it is used instead of `seek`. `built: false` makes the render stop (placeholder shot).
2. **Multi-shot player pages**: pass `--shot <id>`. The page opens as `player.html?capture=1&shot=<id>`, which covers both the Ep 03 player (sets `__film` in capture mode) and Ep 02-style pages (`SH` list with `pick(i, frame)`). Frame count comes from the page.

Canvas must be `<canvas id="c" width="1920" height="1080">`. CSS size doesn't matter; the renderer pins it to 1:1.

### Commands
From the episode folder, with `S` set as in part A:
```
node "%S%\render.mjs" "motion_graphics\shot_074\index.html" --frames 243 --out "motion_graphics\shot_074\shot_074.mp4" --stills 24,100,180
node "%S%\render.mjs" "motion_graphics\player.html" --shot 59 --out "motion_graphics\shot_059.mp4"
```
Options: `--fps 24`, `--workers N` (default up to 4), `--crf 16`, `--preset slow`, `--chrome <path>` or `CHROME_PATH` to use installed Chrome instead of Puppeteer's, `--stills a,b,c` saves PNGs of those frames next to the MP4 for review.

What it does:
1. Launches N headless Chrome instances at 1920×1080, waits for `__film.ready` (or the `SH` list), fonts and images.
   Tested on the owner's PC: Ep 01 shot 074 (243 frames) in about 9 s, an Ep 02 shot in about 8 s.
2. Splits frames into N contiguous ranges. Each worker loops `seek(f/24)` → `page.screenshot({type:'png', clip, optimizeForSpeed:true})` → `ffmpeg.stdin.write(png)` with backpressure.
3. Each worker's FFmpeg: `-f image2pipe -framerate 24 -c:v png -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset slow -crf 16 -r 24` plus bt709 colour tags (without the explicit matrix, RGB→YUV uses BT.601 and colours shift slightly in Resolve).
4. Joins segments with the concat demuxer (`-c copy`, no re-encode).
5. Runs `ffprobe -count_packets` and fails unless frames, 24/1 fps and 1920×1080 all match.

### Speed habits
- Render 3 stills first (`--stills`) and show the owner before a full render.
- Draft pass: `--preset veryfast --crf 22`. Final pass: defaults.
- Heavy shots (particles, big image draws): more workers helps until CPU is saturated; 4 is a good default on the owner's PC.
- Pre-decode images once in the page (`await img.decode()`) before setting `ready`, not inside `seek`.
- Never change a frame count to make a render faster. Frame counts come from the storyboard (seconds × 24, rounded).

### Minimal single-process version (if the script is missing)
```javascript
import puppeteer from 'puppeteer'; import { spawn } from 'node:child_process';
const n = 243, fps = 24;
const ff = spawn('ffmpeg', ['-y','-f','image2pipe','-framerate',`${fps}`,'-c:v','png','-i','-',
  '-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','16',
  '-r',`${fps}`,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','out.mp4'], {stdio:['pipe','ignore','inherit']});
const b = await puppeteer.launch(); const p = await b.newPage();
await p.setViewport({width:1920,height:1080}); await p.goto('file:///E:/.../index.html');
await p.waitForFunction('window.__film && window.__film.ready');
for (let f = 0; f < n; f++) {
  await p.evaluate(t => window.__film.seek(t), f / fps);
  const png = await p.screenshot({type:'png', clip:{x:0,y:0,width:1920,height:1080}, optimizeForSpeed:true});
  if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
}
ff.stdin.end(); await b.close();
```

### After rendering
- Output next to the shot as `shot_NNN.mp4`. It drops straight onto the Resolve timeline at 24 fps with no proxy.
- Placing clips into Resolve is a separate step; follow `resources/rulebook/master_documentary_production_rulebook.md` for track layout.
