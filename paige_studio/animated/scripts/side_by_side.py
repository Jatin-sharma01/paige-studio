# Our frames in the top row, reference frames below, for the look check. The reference frames stay private: never publish this sheet.
# usage: python scripts/side_by_side.py <out.jpg> --ours a.jpg b.jpg ... --ref c.jpg d.jpg ...
import sys
from PIL import Image

args = sys.argv[1:]
out = args[0]
i, j = args.index('--ours'), args.index('--ref')
ours, ref = args[i + 1:j], args[j + 1:]
w, h = 360, 640
cols = max(len(ours), len(ref))
sheet = Image.new('RGB', (cols * w, 2 * h + 8), 'black')
for row, files in enumerate((ours, ref)):
    for k, f in enumerate(files):
        sheet.paste(Image.open(f).convert('RGB').resize((w, h)), (k * w, row * (h + 8)))
sheet.save(out, quality=90)
print(out, sheet.size)
