"""Measure a reference video shot by shot.

    python agents/reference/study.py <video.mp4> <out_dir> [--audio]

Writes into <out_dir>:
  frames.npz      per-frame metrics at 30 fps (diff, sharpness, hist distance, zoom, pan, grey share)
  thumbs/         one 320x180 JPEG every 1/3 second (t_000123.33.jpg)
  shots.csv       one row per shot: times, incoming transition, camera move, in-shot events, type guess, colours
  sheet_NN.jpg    contact sheets, one thumbnail per shot, labelled with shot number and time
  summary.json    pacing, transition, camera and colour totals
  audio.json      (--audio) loudness, words per minute, pauses, transcript words with times

The reference video stays local. Nothing here is committed except this script.
"""
import csv
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

W, H, FPS = 320, 180, 30
THUMB_EVERY = 10  # frames -> 3 per second


def decode(path):
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-an", "-vf", f"fps={FPS},scale={W}:{H}:flags=area",
           "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=W * H * 3 * 64)
    size = W * H * 3
    while True:
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        yield np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    proc.wait()


def hist64(frame):
    q = (frame[::2, ::2] >> 6).astype(np.int32)
    idx = (q[..., 0] << 4) | (q[..., 1] << 2) | q[..., 2]
    h = np.bincount(idx.ravel(), minlength=64).astype(np.float32)
    return h / h.sum()


def shift(a, b):
    """Phase-correlation translation of b relative to a (dx, dy) and peak strength."""
    fa, fb = np.fft.rfft2(a), np.fft.rfft2(b)
    r = fa * np.conj(fb)
    r /= np.abs(r) + 1e-6
    c = np.fft.irfft2(r, s=a.shape)
    y, x = np.unravel_index(np.argmax(c), c.shape)
    peak = float(c[y, x])
    if y > a.shape[0] // 2:
        y -= a.shape[0]
    if x > a.shape[1] // 2:
        x -= a.shape[1]
    return -x, -y, peak


def motion(g0, g1):
    """Pan (px per step at 160x90) and zoom rate from quadrant shifts."""
    h, w = g0.shape
    quads = [(0, 0), (0, w // 2), (h // 2, 0), (h // 2, w // 2)]
    sh = []
    for (y, x) in quads:
        a = g0[y:y + h // 2, x:x + w // 2]
        b = g1[y:y + h // 2, x:x + w // 2]
        sh.append(shift(a - a.mean(), b - b.mean()))
    dx = np.array([s[0] for s in sh], np.float32)
    dy = np.array([s[1] for s in sh], np.float32)
    pk = min(s[2] for s in sh)
    pan_x, pan_y = float(np.median(dx)), float(np.median(dy))
    # outward divergence: right quads move right, bottom quads move down when zooming in
    div = ((dx[1] + dx[3]) - (dx[0] + dx[2])) / 2 / (w / 2) + ((dy[2] + dy[3]) - (dy[0] + dy[1])) / 2 / (h / 2)
    return pan_x, pan_y, float(div / 2), pk


def analyse(video, out):
    thumbs = out / "thumbs"
    thumbs.mkdir(parents=True, exist_ok=True)
    rows = []
    prev = prev_h = None
    ring = []
    for i, f in enumerate(decode(video)):
        small = f[::2, ::2].astype(np.float32)
        grey = small.mean(axis=2)
        gy, gx = np.abs(np.diff(grey, axis=0)).mean(), np.abs(np.diff(grey, axis=1)).mean()
        sharp = float(gx + gy)
        sat = small.max(axis=2) - small.min(axis=2)
        # neutral studio backdrop: low saturation, light-mid luminance
        grey_share = float(((sat < 14) & (grey > 150) & (grey < 235)).mean())
        h = hist64(f)
        if prev is None:
            d, hd = 0.0, 0.0
        else:
            d = float(np.abs(small - prev).mean())
            hd = float(np.abs(h - prev_h).sum() / 2)
        ring.append(grey)
        if len(ring) > 4:
            ring.pop(0)
        if len(ring) == 4:
            px, py, zoom, pk = motion(ring[0], ring[3])
        else:
            px = py = zoom = pk = 0.0
        rows.append((d, hd, sharp, float(sat.mean()), float(grey.mean()), grey_share, px, py, zoom, pk))
        prev, prev_h = small, h
        if i % THUMB_EVERY == 0:
            Image.fromarray(f).save(thumbs / f"t_{i / FPS:09.2f}.jpg", quality=88)
        if i % 9000 == 0:
            print(f"  {i / FPS / 60:5.1f} min", flush=True)
    m = np.array(rows, np.float32)
    np.savez_compressed(out / "frames.npz", m=m,
                        cols=np.array(["diff", "hist", "sharp", "sat", "luma", "grey", "panx", "pany", "zoom", "peak"]))
    return m


def find_shots(m):
    d, hd, sharp = m[:, 0], m[:, 1], m[:, 2]
    n = len(d)
    med_sharp = float(np.median(sharp))
    # a boundary frame: big histogram jump, or big pixel jump that is not sustained camera motion
    cut = np.zeros(n, bool)
    for i in range(2, n - 2):
        local = np.median(d[max(0, i - 8):i + 9])
        if hd[i] > 0.30 and d[i] > 12:
            cut[i] = True
        elif d[i] > 28 and d[i] > 4 * (local + 1):
            cut[i] = True
    # blurred frames (whip / smear transitions)
    blur = (sharp < 0.45 * med_sharp) & (d > 10)
    bounds = []
    i = 1
    while i < n:
        if cut[i] or blur[i]:
            j = i
            while j + 1 < n and (cut[j + 1] or blur[j + 1] or (j + 2 < n and (cut[j + 2] or blur[j + 2]))):
                j += 1
            span = j - i + 1
            nb = int(blur[i:j + 1].sum())
            if nb >= 2:
                kind = "whip"
            elif span >= 4:
                kind = "multi"  # several changed frames in a row: flash, wipe or fast dissolve
            else:
                kind = "cut"
            bounds.append((i, j + 1, kind, span))
            i = j + 1
        else:
            i += 1
    # merge bounds closer than 6 frames
    merged = []
    for b in bounds:
        if merged and b[0] - merged[-1][1] < 6:
            p = merged[-1]
            merged[-1] = (p[0], b[1], "whip" if "whip" in (p[2], b[2]) else "multi", b[1] - p[0])
        else:
            merged.append(b)
    shots = []
    start, kind_in, span_in = 0, "start", 0
    for (a, b, kind, span) in merged:
        if a - start >= 4:
            shots.append((start, a, kind_in, span_in))
        start, kind_in, span_in = b, kind, span
    shots.append((start, n, kind_in, span_in))
    return shots


def top_colours(thumb_files, k=6):
    c = Counter()
    for p in thumb_files:
        a = np.asarray(Image.open(p).convert("RGB"))[::3, ::3].reshape(-1, 3)
        q = (a >> 3).astype(np.int32)
        keys = (q[:, 0] << 10) | (q[:, 1] << 5) | q[:, 2]
        u, cnt = np.unique(keys, return_counts=True)
        for kk, cc in zip(u.tolist(), cnt.tolist()):
            c[kk] += cc
    total = sum(c.values()) or 1
    out = []
    for key, cnt in c.most_common(k):
        r, g, b = ((key >> 10) & 31) * 8 + 4, ((key >> 5) & 31) * 8 + 4, (key & 31) * 8 + 4
        out.append((f"#{r:02x}{g:02x}{b:02x}", round(cnt / total, 3)))
    return out


def describe(m, shots, out):
    thumbs = sorted((out / "thumbs").glob("t_*.jpg"))
    times = np.array([float(p.stem[2:]) for p in thumbs])
    recs = []
    for k, (a, b, kind, span) in enumerate(shots):
        seg = m[a:b]
        dur = (b - a) / FPS
        inner = seg[2:-2] if len(seg) > 8 else seg
        good = inner[inner[:, 9] > 0.08] if len(inner) else inner
        zoom = float(np.median(good[:, 8])) * 10 if len(good) > 5 else 0.0   # fraction per second (3-frame step)
        panx = float(np.median(good[:, 6])) * 10 * 2 / W if len(good) > 5 else 0.0  # frame widths per second
        pany = float(np.median(good[:, 7])) * 10 * 2 / H if len(good) > 5 else 0.0
        total_zoom = zoom * dur
        if abs(total_zoom) > 0.03 and abs(zoom) > 0.004:
            cam = "zoom_in" if zoom > 0 else "zoom_out"
        elif abs(panx) * dur > 0.03 or abs(pany) * dur > 0.03:
            cam = "pan"
        else:
            cam = "static"
        dd = inner[:, 0] if len(inner) else seg[:, 0]
        base = float(np.median(dd)) if len(dd) else 0.0
        # in-shot events: short bursts of change above the shot's own baseline
        ev, last = 0, -99
        ev_times = []
        for i, v in enumerate(dd):
            if v > max(3.0, 5 * base + 1.5) and i - last > 6:
                ev += 1
                ev_times.append(round((a + 2 + i) / FPS, 2))
                last = i
        grey = float(np.median(seg[:, 5]))
        sat = float(np.median(seg[:, 3]))
        pick = thumbs[int(np.argmin(np.abs(times - (a + b) / 2 / FPS)))] if len(thumbs) else None
        in_shot = [p for p, t in zip(thumbs, times) if a / FPS <= t < b / FPS][:6] or ([pick] if pick else [])
        cols = top_colours(in_shot[:3], 5)
        kind_guess = "studio_grey" if grey > 0.45 else "scene"
        recs.append(dict(shot=k + 1, start=round(a / FPS, 2), end=round(b / FPS, 2), dur=round(dur, 2),
                         transition_in=kind, transition_frames=span, camera=cam,
                         zoom_per_s=round(zoom, 4), zoom_total=round(total_zoom, 3),
                         pan_x_per_s=round(panx, 4), pan_y_per_s=round(pany, 4),
                         activity=round(base, 2), events=ev, event_times=" ".join(map(str, ev_times[:12])),
                         grey_share=round(grey, 2), saturation=round(sat, 1), guess=kind_guess,
                         colours=" ".join(f"{c}:{s}" for c, s in cols), thumb=pick.name if pick else ""))
    with (out / "shots.csv").open("w", newline="") as fh:
        wr = csv.DictWriter(fh, fieldnames=list(recs[0].keys()))
        wr.writeheader()
        wr.writerows(recs)
    return recs


def sheets(recs, out, cols=8, rows=6):
    per = cols * rows
    cw, ch = 320, 180 + 22
    for s in range(0, len(recs), per):
        chunk = recs[s:s + per]
        img = Image.new("RGB", (cols * cw, ((len(chunk) + cols - 1) // cols) * ch), "#15191f")
        dr = ImageDraw.Draw(img)
        for j, r in enumerate(chunk):
            x, y = j % cols * cw, j // cols * ch
            if r["thumb"]:
                img.paste(Image.open(out / "thumbs" / r["thumb"]), (x, y))
            t = r["start"]
            tag = {"cut": "", "whip": " W", "multi": " M", "start": ""}[r["transition_in"]]
            cam = {"static": "", "zoom_in": " Z+", "zoom_out": " Z-", "pan": " P"}[r["camera"]]
            dr.text((x + 4, y + 184), f"#{r['shot']} {int(t // 60)}:{t % 60:05.2f} {r['dur']}s{tag}{cam} e{r['events']}",
                    fill="white")
        img.save(out / f"sheet_{s // per + 1:02d}.jpg", quality=86)


def summarise(m, recs, out, video):
    durs = np.array([r["dur"] for r in recs])
    total = len(m) / FPS
    q = lambda p: round(float(np.percentile(durs, p)), 2)
    trans = Counter(r["transition_in"] for r in recs)
    cams = Counter(r["camera"] for r in recs)
    cam_time = Counter()
    for r in recs:
        cam_time[r["camera"]] += r["dur"]
    studio = sum(r["dur"] for r in recs if r["guess"] == "studio_grey")
    zin = [abs(r["zoom_per_s"]) for r in recs if r["camera"].startswith("zoom")]
    thumbs = sorted((out / "thumbs").glob("t_*.jpg"))
    summary = dict(
        video=Path(video).name, minutes=round(total / 60, 2), shots=len(recs),
        shot_seconds=dict(mean=round(float(durs.mean()), 2), median=q(50), p10=q(10), p25=q(25), p75=q(75), p90=q(90),
                          longest=round(float(durs.max()), 2)),
        shots_per_minute=round(len(recs) / (total / 60), 2),
        transitions=dict(trans), camera_shots=dict(cams),
        camera_time_share={k: round(v / total, 3) for k, v in cam_time.items()},
        zoom_rate_per_s_median=round(float(np.median(zin)), 4) if zin else 0,
        studio_grey_time_share=round(studio / total, 3),
        events_per_minute=round(sum(r["events"] for r in recs) / (total / 60), 2),
        seconds_between_any_change=round(total / (len(recs) + sum(r["events"] for r in recs)), 2),
        top_colours_whole_video=top_colours(thumbs[::15], 24),
    )
    (out / "summary.json").write_text(json.dumps(summary, indent=1))
    return summary


def audio(video, out, recs):
    wav = out / "audio16k.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
    lo = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(video), "-vn", "-af", "ebur128=peak=true",
                         "-f", "null", "-"], capture_output=True, text=True).stderr
    tail = lo[lo.rfind("Summary:"):] if "Summary:" in lo else ""
    import wave
    with wave.open(str(wav)) as w:
        pcm = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    hop = 160  # 10 ms
    nfr = len(pcm) // hop
    rms = np.sqrt((pcm[:nfr * hop].reshape(nfr, hop) ** 2).mean(axis=1) + 1e-9)
    # onset strength: positive change of high-band energy (above ~3 kHz) which favours effects over voice body
    win = np.hanning(512)
    idx = np.arange(0, len(pcm) - 512, hop)
    hi = np.empty(len(idx), np.float32)
    for s in range(0, len(idx), 20000):
        blk = np.stack([pcm[i:i + 512] for i in idx[s:s + 20000]]) * win
        sp = np.abs(np.fft.rfft(blk, axis=1))
        hi[s:s + 20000] = np.log1p(sp[:, 96:].sum(axis=1))
    flux = np.maximum(0, np.diff(hi, prepend=hi[0]))
    thr = np.percentile(flux, 97)
    onset_t = np.array([i * 0.01 for i in range(1, len(flux) - 1) if flux[i] > thr and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]])
    cuts = np.array([r["start"] for r in recs[1:]])
    hit = float(np.mean([np.any(np.abs(onset_t - c) < 0.12) for c in cuts])) if len(cuts) else 0
    rng = np.random.default_rng(1)
    rnd = rng.uniform(0, len(pcm) / 16000, 4000)
    chance = float(np.mean([np.any(np.abs(onset_t - c) < 0.12) for c in rnd]))
    res = dict(loudness_summary=tail.strip().splitlines(), cuts_with_sound_onset=round(hit, 3),
               chance_rate=round(chance, 3), rms_db_median=round(float(20 * np.log10(np.median(rms))), 1))
    try:
        from faster_whisper import WhisperModel
        try:
            model = WhisperModel("large-v3", device="cuda", compute_type="float16")
            segs, _ = model.transcribe(str(wav), word_timestamps=True, vad_filter=True, language="en")
            segs = list(segs)
        except Exception as e:  # GPU unavailable
            print("  gpu whisper failed, using small.en on cpu:", e, flush=True)
            model = WhisperModel("small.en", device="cpu", compute_type="int8")
            segs, _ = model.transcribe(str(wav), word_timestamps=True, vad_filter=True, language="en")
            segs = list(segs)
        words = [(round(w.start, 2), round(w.end, 2), w.word.strip()) for s in segs for w in (s.words or [])]
        gaps = np.array([b[0] - a[1] for a, b in zip(words, words[1:])])
        spoken = sum(w[1] - w[0] for w in words)
        dur = len(pcm) / 16000
        res.update(words=len(words), words_per_minute_overall=round(len(words) / dur * 60, 1),
                   words_per_minute_while_speaking=round(len(words) / max(1, (dur - gaps[gaps > 0.6].sum())) * 60, 1),
                   pauses_over_0_6s=int((gaps > 0.6).sum()), pauses_over_1_5s=int((gaps > 1.5).sum()),
                   longest_pause_s=round(float(gaps.max()), 2) if len(gaps) else 0,
                   words_per_shot=round(len(words) / len(recs), 1))
        (out / "transcript.json").write_text(json.dumps(words))
        (out / "transcript.txt").write_text("\n".join(f"[{int(s.start // 60)}:{s.start % 60:05.2f}] {s.text.strip()}" for s in segs),
                                            encoding="utf-8")
    except Exception as e:
        res["transcript_error"] = str(e)
    wav.unlink(missing_ok=True)
    (out / "audio.json").write_text(json.dumps(res, indent=1))
    return res


def main():
    video, out = sys.argv[1], Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    if (out / "frames.npz").exists():
        m = np.load(out / "frames.npz")["m"]
    else:
        m = analyse(video, out)
    shots = find_shots(m)
    recs = describe(m, shots, out)
    sheets(recs, out)
    s = summarise(m, recs, out, video)
    print(json.dumps({k: v for k, v in s.items() if k != "top_colours_whole_video"}, indent=1))
    if "--audio" in sys.argv:
        print(json.dumps({k: v for k, v in audio(video, out, recs).items() if k != "loudness_summary"}, indent=1))


if __name__ == "__main__":
    main()
