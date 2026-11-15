# Benchmark one vertical Short (picture, colour, camera, cuts, audio) into JSON, so ours can be compared with the reference. See agents/animated/RICK_BENCHMARK.md.
# usage: python scripts/bench_short.py <label> <video.mp4> <out.json>
import json, subprocess, sys
import numpy as np

label, vid, outp = sys.argv[1:4]
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
R = {"label": label}

pr = json.loads(run("ffprobe", "-v", "error", "-show_entries",
                    "stream=codec_type,codec_name,width,height,r_frame_rate,bit_rate,sample_rate,channels:format=duration,bit_rate",
                    "-of", "json", vid).stdout)
v = next(s for s in pr["streams"] if s["codec_type"] == "video")
a = next((s for s in pr["streams"] if s["codec_type"] == "audio"), {})
R["specs"] = dict(w=v["width"], h=v["height"], fps=v["r_frame_rate"], vcodec=v["codec_name"], vbit_kbps=int(v.get("bit_rate", 0)) // 1000,
                  acodec=a.get("codec_name"), arate=a.get("sample_rate"), ach=a.get("channels"), abit_kbps=int(a.get("bit_rate", 0)) // 1000,
                  dur=round(float(pr["format"]["duration"]), 2))

# audio loudness
e = run("ffmpeg", "-i", vid, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
tail = e[e.rfind("Summary:"):]
def grab(key):
    for l in tail.splitlines():
        l = l.strip()
        if l.startswith(key):
            return float(l.split(":")[1].split()[0])
R["audio"] = dict(I=grab("I:"), LRA=grab("LRA:"), peak=grab("Peak:"))
e = run("ffmpeg", "-i", vid, "-map", "0:a:0", "-af", "silencedetect=n=-40dB:d=0.25", "-f", "null", "-").stderr
sil = [float(l.split("silence_duration: ")[1]) for l in e.splitlines() if "silence_duration" in l]
R["audio"]["silences_over_0.25s"] = len(sil)
R["audio"]["silence_total_s"] = round(sum(sil), 2)
# spectral balance: share of energy per band
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-map", "0:a:0", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
s = np.frombuffer(raw, np.float32)
n = 2048
fr = np.lib.stride_tricks.sliding_window_view(s, n)[::n] * np.hanning(n)
P = (np.abs(np.fft.rfft(fr, axis=1)) ** 2).sum(0)
f = np.fft.rfftfreq(n, 1 / 16000)
bands = [(20, 150), (150, 500), (500, 2000), (2000, 5000), (5000, 8000)]
tot = P[(f >= 20)].sum()
R["audio"]["band_share_pct"] = {f"{lo}-{hi}": round(100 * P[(f >= lo) & (f < hi)].sum() / tot, 1) for lo, hi in bands}
# short-term loudness spread (400 ms RMS in dB) -> how even the mix is
w = 6400
rms = np.sqrt(np.convolve(s ** 2, np.ones(w) / w, "valid")[::1600] + 1e-12)
db = 20 * np.log10(rms)
db = db[db > db.max() - 40]
R["audio"]["rms400_p10_p50_p90_db"] = [round(float(np.percentile(db, q)) - float(np.percentile(db, 50)), 1) for q in (10, 50, 90)]

# frames at 360x640 for camera, 540x960 for diff/colour
W, H = 540, 960
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                     capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
N = len(F)
keep = np.ones(H, bool); keep[int(0.55 * H):int(0.78 * H)] = False   # caption band masked out

diff = np.array([np.abs(F[i + 1].astype(np.int16) - F[i].astype(np.int16))[keep].mean() for i in range(N - 1)])
R["motion_diff"] = dict(median=round(float(np.median(diff)), 2), mean=round(float(diff.mean()), 2),
                        p90=round(float(np.percentile(diff, 90)), 2),
                        pct_over8=round(float((diff > 8).mean() * 100), 1), pct_under1=round(float((diff < 1).mean() * 100), 1),
                        pct_frozen=round(float((diff < 0.3).mean() * 100), 1))

# hard cuts: luma-histogram distance spike
def hist(fr):
    y = (fr[keep].astype(np.float32) @ np.array([0.2126, 0.7152, 0.0722])).ravel()
    h, _ = np.histogram(y, 32, (0, 255)); return h / h.sum()
Hh = [hist(F[i]) for i in range(N)]
hd = np.array([0.5 * np.abs(Hh[i + 1] - Hh[i]).sum() for i in range(N - 1)])
cuts = [i + 1 for i in range(N - 1) if hd[i] > 0.25 and diff[i] > 25]
# merge cuts closer than 4 frames (flashes)
mc = []
for c in cuts:
    if not mc or c - mc[-1] > 4: mc.append(c)
R["cuts"] = dict(n=len(mc), frames=mc[:60], per_10s=round(len(mc) / (N / 30) * 10, 2))
# flashes: frames much brighter than neighbours
Y = np.array([(F[i][keep].astype(np.float32) @ np.array([0.2126, 0.7152, 0.0722])).mean() / 255 for i in range(N)])
fl = [i for i in range(3, N - 3) if Y[i] - max(Y[i - 3], Y[i + 3]) > 0.15]
R["flash_frames"] = fl[:40]

# camera: 9-tile phase correlation -> translation + zoom per frame (360x640 grey), caption band skipped
def grey(fr):
    g = fr.astype(np.float32) @ np.array([0.299, 0.587, 0.114])
    return g[::1, ::1]
TH, TW = 160, 160
rows = [int(0.06 * H), int(0.30 * H), int(0.80 * H)]
cols = [int(0.06 * W), int(0.35 * W), int(0.64 * W)]
tiles = [(r, c) for r in rows for c in cols]
win = np.outer(np.hanning(TH), np.hanning(TW))
def pc(a, b):
    A = np.fft.fft2(a * win); B = np.fft.fft2(b * win)
    X = A * np.conj(B); X /= np.abs(X) + 1e-6
    r = np.fft.ifft2(X).real
    y, x = np.unravel_index(np.argmax(r), r.shape)
    pk = r[y, x]
    # sub-pixel by parabola
    def sub(m, p, q): d = m - 2 * p + q; return 0.5 * (m - q) / d if abs(d) > 1e-9 else 0
    dy = sub(r[(y - 1) % TH, x], pk, r[(y + 1) % TH, x]); dx = sub(r[y, (x - 1) % TW], pk, r[y, (x + 1) % TW])
    y = y + dy; x = x + dx
    if y > TH / 2: y -= TH
    if x > TW / 2: x -= TW
    return x, y, pk
cx, cy = W / 2, H / 2
P0 = np.array([[c + TW / 2 - cx, r + TH / 2 - cy] for r, c in tiles])
spd, zoom, tx, ty = [], [], [], []
G = [grey(F[i]) for i in range(N)]
for i in range(N - 1):
    t, ok = [], []
    for k, (r, c) in enumerate(tiles):
        x, y, pk = pc(G[i + 1][r:r + TH, c:c + TW], G[i][r:r + TH, c:c + TW])
        t.append((x, y)); ok.append(pk > 0.08)
    t = np.array(t); ok = np.array(ok)
    if ok.sum() < 4:
        spd.append(np.nan); zoom.append(np.nan); tx.append(np.nan); ty.append(np.nan); continue
    p = P0[ok]; tt = t[ok]
    # model t = T + s*p
    A = np.zeros((2 * len(p), 3)); bb = np.zeros(2 * len(p))
    A[0::2, 0] = 1; A[1::2, 1] = 1; A[0::2, 2] = p[:, 0]; A[1::2, 2] = p[:, 1]
    bb[0::2] = tt[:, 0]; bb[1::2] = tt[:, 1]
    sol, *_ = np.linalg.lstsq(A, bb, rcond=None)
    res = np.abs(A @ sol - bb).reshape(-1, 2).sum(1)
    if (res > 3).any() and ok.sum() - (res > 3).sum() >= 4:
        m = res <= 3; A2 = np.zeros((2 * m.sum(), 3)); A2[0::2, 0] = 1; A2[1::2, 1] = 1
        A2[0::2, 2] = p[m, 0]; A2[1::2, 2] = p[m, 1]; b2 = np.empty(2 * m.sum()); b2[0::2] = tt[m, 0]; b2[1::2] = tt[m, 1]
        sol, *_ = np.linalg.lstsq(A2, b2, rcond=None)
    Tx, Ty, sc = sol
    s720 = 720 / W
    tx.append(Tx * s720); ty.append(Ty * s720); zoom.append(sc)
    spd.append(np.hypot(Tx, Ty) * s720 + abs(sc) * 734)
spd = np.array(spd); zoom = np.array(zoom)
cutmask = np.zeros(N - 1, bool)
for c in mc:
    cutmask[max(0, c - 3):c + 2] = True
ok = ~np.isnan(spd) & ~cutmask
sp = spd[ok]; zz = zoom[ok]
# smooth
k = np.exp(-0.5 * (np.arange(-4, 5) / 1.2) ** 2); k /= k.sum()
sps = np.convolve(np.nan_to_num(spd), k, "same")
peaks = [i for i in range(2, len(sps) - 2) if sps[i] >= 6 and sps[i] == sps[max(0, i - 10):i + 11].max() and not cutmask[i]]
R["camera_720px"] = dict(
    hold_pct=round(float((sp < 0.3).mean() * 100), 1), drift_pct=round(float(((sp >= 0.3) & (sp < 2)).mean() * 100), 1),
    move_pct=round(float((sp >= 2).mean() * 100), 1), median_speed=round(float(np.median(sp)), 2),
    p90_speed=round(float(np.percentile(sp, 90)), 2), moves_per_10s=round(len(peaks) / (N / 30) * 10, 2),
    move_peak_median=round(float(np.median(sps[peaks])), 1) if peaks else None,
    zoom_active_pct=round(float((np.abs(zz) > 0.0005).mean() * 100), 1),
    push_in_share_pct=round(float((zz[np.abs(zz) > 0.0005] > 0).mean() * 100), 1),
    zoom_rate_median_pct_per_f=round(float(np.median(np.abs(zz[np.abs(zz) > 0.0005])) * 100), 3),
    note="speed = |translation| + |zoom| x 734 px, at 720x1280; same classes as reports/motion.md (hold<0.3, drift<2, move>=2)")
# attack / release of bursts
att, rel = [], []
for p in peaks:
    pk = sps[p]; a_ = p
    while a_ > 0 and sps[a_] > 0.1 * pk and p - a_ < 40: a_ -= 1
    r_ = p
    while r_ < len(sps) - 1 and sps[r_] > 0.1 * pk and r_ - p < 40: r_ += 1
    att.append(p - a_); rel.append(r_ - p)
R["camera_720px"]["burst_attack_f_median"] = float(np.median(att)) if att else None
R["camera_720px"]["burst_release_f_median"] = float(np.median(rel)) if rel else None

# colour (every 10th frame, caption band out)
idx = range(0, N, 10)
def srgb2lin(c): return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
def lab(rgb):
    lin = srgb2lin(rgb)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = lin @ M.T / np.array([0.9505, 1.0, 1.089])
    fx = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    L = 116 * fx[..., 1] - 16; A_ = 500 * (fx[..., 0] - fx[..., 1]); B_ = 200 * (fx[..., 1] - fx[..., 2])
    return L, A_, B_
stat = []
hues_all = np.zeros(12); hue_sh = np.zeros(12); hue_hi = np.zeros(12)
vig = []; bp = []; wp = []; detail = []
for i in idx:
    fr = F[i][keep].astype(np.float32) / 255
    y = fr @ np.array([0.2126, 0.7152, 0.0722])
    mx, mn = fr.max(-1), fr.min(-1)
    S = np.where(mx > 0.06, (mx - mn) / np.maximum(mx, 1e-6), 0)
    L, A_, B_ = lab(fr)
    C = np.hypot(A_, B_)
    d = mx - mn + 1e-9
    r_, g_, b_ = fr[..., 0], fr[..., 1], fr[..., 2]
    h = np.where(mx == r_, ((g_ - b_) / d) % 6, np.where(mx == g_, (b_ - r_) / d + 2, (r_ - g_) / d + 4)) * 60
    bins = (((h + 15) // 30).astype(int) % 12).ravel(); h = None
    wts = (S * (S > 0.15)).ravel(); yr = y.ravel()
    hues_all += np.bincount(bins, wts, 12)
    hue_sh += np.bincount(bins[yr < 0.3], wts[yr < 0.3], 12)
    hue_hi += np.bincount(bins[yr > 0.7], wts[yr > 0.7], 12)
    gr = np.hypot(np.diff(y, axis=1)[:-1, :], np.diff(y, axis=0)[:, :-1])
    detail.append((gr > 0.08).mean() * 100)
    lit = (L > 40) & (L < 85)
    stat.append([np.median(y), y.mean(), y.std(), np.percentile(y, 2), np.percentile(y, 98), S.mean(), np.median(S),
                 np.percentile(C, 90), np.median(C[lit]) if lit.any() else np.nan, (y < 0.12).mean() * 100, (y > 0.85).mean() * 100,
                 (fr[..., 0] - fr[..., 2]).mean()])
    full = F[i].astype(np.float32) / 255
    yy = full @ np.array([0.2126, 0.7152, 0.0722])
    c = yy[int(0.35 * H):int(0.55 * H), int(0.3 * W):int(0.7 * W)].mean()
    corners = np.mean([yy[:int(0.1 * H), :int(0.15 * W)].mean(), yy[:int(0.1 * H), -int(0.15 * W):].mean(),
                       yy[-int(0.1 * H):, :int(0.15 * W)].mean(), yy[-int(0.1 * H):, -int(0.15 * W):].mean()])
    vig.append(corners / max(c, 1e-3))
    flat = fr.reshape(-1, 3); o = np.argsort(flat @ np.array([0.2126, 0.7152, 0.0722]))
    k5 = max(1, len(o) // 200)
    bp.append(flat[o[:k5]].mean(0) * 255); wp.append(flat[o[-k5:]].mean(0) * 255)
st = np.array(stat)
names = ["luma_median", "luma_mean", "luma_std", "luma_p2", "luma_p98", "hsv_sat_mean", "hsv_sat_median", "chroma_p90", "lit_chroma_median",
         "dark_pct_y<0.12", "bright_pct_y>0.85", "warmth_R-B"]
R["colour"] = {n_: dict(median=round(float(np.nanmedian(st[:, j])), 3), p10=round(float(np.nanpercentile(st[:, j], 10)), 3),
                        p90=round(float(np.nanpercentile(st[:, j], 90)), 3)) for j, n_ in enumerate(names)}
R["colour"]["detail_pct"] = dict(median=round(float(np.median(detail)), 2), p10=round(float(np.percentile(detail, 10)), 2),
                                 p90=round(float(np.percentile(detail, 90)), 2))
R["colour"]["vignette_corner_over_centre"] = round(float(np.median(vig)), 3)
R["colour"]["black_point_rgb"] = [int(x) for x in np.median(bp, 0)]
R["colour"]["white_point_rgb"] = [int(x) for x in np.median(wp, 0)]
hn = ["red", "orange", "yellow", "chartreuse", "green", "spring", "cyan", "azure", "blue", "violet", "magenta", "rose"]
R["colour"]["hue_share_pct_all"] = {hn[j]: round(float(100 * hues_all[j] / hues_all.sum()), 1) for j in range(12)}
R["colour"]["hue_share_pct_shadows"] = {hn[j]: round(float(100 * hue_sh[j] / max(hue_sh.sum(), 1e-9)), 1) for j in range(12)}
R["colour"]["hue_share_pct_highlights"] = {hn[j]: round(float(100 * hue_hi[j] / max(hue_hi.sum(), 1e-9)), 1) for j in range(12)}
# brightness over time (per 5 s)
R["luma_per_5s"] = [round(float(Y[i:i + 150].mean()), 2) for i in range(0, N, 150)]
R["motion_per_5s"] = [round(float(np.median(diff[i:i + 150])), 1) for i in range(0, N - 1, 150)]
json.dump(R, open(outp, "w"), indent=1)
print(json.dumps(R, indent=1))
