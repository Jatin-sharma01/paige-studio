# Contact sheet of still frames, frame number burned in for the reviewer.
# usage: python scripts/sheet.py <out.jpg> <columns> <still> [<still> ...]
import re
import sys
from PIL import Image, ImageDraw

out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
files = sorted(files, key=lambda f: int(re.findall(r'(\d+)\.jpg$', f)[0]))
w, h = 270, 480
rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h), 'black')
draw = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    x, y = (i % cols) * w, (i // cols) * h
    sheet.paste(Image.open(f).resize((w, h)), (x, y))
    draw.rectangle([x, y, x + 46, y + 14], fill='black')
    draw.text((x + 3, y + 1), re.findall(r'(\d+)\.jpg$', f)[0], fill='yellow')
sheet.save(out, quality=88)
print(out, sheet.size)
