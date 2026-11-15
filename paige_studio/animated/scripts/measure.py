# Measure a set of frames the way the reference study does, so the look is judged on numbers, not opinion.
# The burned-in caption band (60-74 % of the height) is masked out of every statistic.
# usage: python scripts/measure.py <label> <frame.jpg> [<frame.jpg> ...]
import sys
import numpy as np
from PIL import Image

label, files = sys.argv[1], sys.argv[2:]


def srgb_to_linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def lab_chroma(rgb):
    lin = srgb_to_linear(rgb)
    x = (lin @ np.array([0.4124, 0.3576, 0.1805])) / 0.9505
    y = lin @ np.array([0.2126, 0.7152, 0.0722])
    z = (lin @ np.array([0.0193, 0.1192, 0.9505])) / 1.089
    f = lambda t: np.where(t > 0.008856, np.cbrt(t), 7.787 * t + 16 / 116)
    return np.hypot(500 * (f(x) - f(y)), 200 * (f(y) - f(z)))


rows = []
for fn in files:
    a = np.asarray(Image.open(fn).convert('RGB').resize((540, 960)), dtype=np.float32) / 255
    h = a.shape[0]
    keep = np.ones(h, bool)
    keep[int(0.6 * h):int(0.74 * h)] = False
    a = a[keep]
    luma = a @ np.array([0.2126, 0.7152, 0.0722])
    g = np.hypot(np.diff(luma, axis=1)[:-1, :], np.diff(luma, axis=0)[:, :-1])
    dark = luma < 0.12
    rows.append([np.median(luma), luma.std(), np.percentile(luma, 2), np.percentile(luma, 5), np.percentile(luma, 98),
                 np.percentile(lab_chroma(a), 90), (g > 0.08).mean() * 100, dark.mean() * 100])
r = np.array(rows)
names = ['luma median', 'luma std', 'p2', 'p5', 'p98', 'chroma p90', 'detail %', 'dark %']
print(f'{label}: {len(files)} frames')
for i, n in enumerate(names):
    print(f'  {n:12} median {np.median(r[:, i]):7.3f}   range {r[:, i].min():7.3f} .. {r[:, i].max():7.3f}')
