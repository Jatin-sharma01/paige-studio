"""Contact sheet of a whole Short: a still every N frames, with its time printed. Used to LOOK at every part of a Short before sending it.
    python scripts/contact.py <CompositionId> <out prefix> <total frames> [every=15] [scale=0.25] [per_sheet=12]
"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw
comp, prefix, total = sys.argv[1], sys.argv[2], int(sys.argv[3])
every = int(sys.argv[4]) if len(sys.argv) > 4 else 15
scale = sys.argv[5] if len(sys.argv) > 5 else "0.25"
per = int(sys.argv[6]) if len(sys.argv) > 6 else 12
frames = list(range(0, total, every))
ROOT = Path(__file__).resolve().parents[1]
subprocess.run(["node", "scripts/stills.mjs", comp, prefix + "_c", ",".join(map(str, frames)), scale], check=True, cwd=ROOT, stdout=subprocess.DEVNULL)
for n in range(0, len(frames), per):
    part = frames[n:n + per]
    ims = [Image.open(ROOT / f"{prefix}_c{f}.jpg") for f in part]
    w, h = ims[0].size
    cols = 6
    rows = (len(part) + cols - 1) // cols
    sh = Image.new("RGB", (w * cols, (h + 14) * rows), "white")
    for i, (f, im) in enumerate(zip(part, ims)):
        x, y = (i % cols) * w, (i // cols) * (h + 14)
        sh.paste(im, (x, y)); ImageDraw.Draw(sh).text((x + 3, y + h + 1), f"{f/30:.1f}s  f{f}", fill="black")
    sh.save(ROOT / f"{prefix}_sheet{n // per + 1}.jpg", quality=88)
print(len(frames), "frames")
