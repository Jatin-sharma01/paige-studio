"""python scripts/montage.py <prefix> <frame,frame,...> : joins out/review/<prefix><frame>.jpg into <prefix>_m.jpg"""
import sys
from PIL import Image, ImageDraw
p, fr = sys.argv[1], sys.argv[2].split(",")
ims = [Image.open(f"{p}{f}.jpg") for f in fr]
w, h = ims[0].size
cols = 6
rows = (len(ims) + cols - 1) // cols
sh = Image.new("RGB", (w * cols, (h + 14) * rows), "white")
for i, (f, im) in enumerate(zip(fr, ims)):
    x, y = (i % cols) * w, (i // cols) * (h + 14)
    sh.paste(im, (x, y)); ImageDraw.Draw(sh).text((x + 3, y + h + 1), f"f{f}", fill="black")
sh.save(f"{p}_m.jpg", quality=88)
