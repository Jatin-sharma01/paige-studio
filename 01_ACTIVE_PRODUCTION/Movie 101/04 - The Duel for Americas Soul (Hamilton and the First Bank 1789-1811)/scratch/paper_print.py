"""Turn a picture into a paper print for the collage look (owner, 23 Oct): white torn-paper border, soft shadow.

    python paper_print.py <project> <picture> [--height 900]
Writes assets/paper/<name>.png (transparent outside the print) and logs it with the original's source and licence.
"""
import json, random, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

proj, pic = Path(sys.argv[1]), sys.argv[2]
H = int(sys.argv[sys.argv.index('--height') + 1]) if '--height' in sys.argv else 900
im = Image.open(proj / pic).convert('RGB')
k = H / im.height
im = im.resize((round(im.width * k), H), Image.LANCZOS)
border, pad = 22, 40
W2, H2 = im.width + 2 * border, im.height + 2 * border
rnd = random.Random(pic)  # same tear every run
# torn edge: a jagged outline a few pixels in and out around the border
pts = []
for x in range(0, W2 + 1, 9):
    pts.append((x, rnd.uniform(0, 7)))
for y in range(0, H2 + 1, 9):
    pts.append((W2 - rnd.uniform(0, 7), y))
for x in range(W2, -1, -9):
    pts.append((x, H2 - rnd.uniform(0, 7)))
for y in range(H2, -1, -9):
    pts.append((rnd.uniform(0, 7), y))
mask = Image.new('L', (W2, H2), 0)
ImageDraw.Draw(mask).polygon(pts, fill=255)
paper = Image.new('RGBA', (W2, H2), (252, 249, 240, 255))
paper.paste(im, (border, border))
paper.putalpha(mask)
out = Image.new('RGBA', (W2 + 2 * pad, H2 + 2 * pad), (0, 0, 0, 0))
shadow = Image.new('RGBA', out.size, (0, 0, 0, 0))
sh = Image.new('RGBA', (W2, H2), (0, 0, 0, 110))
sh.putalpha(mask.point(lambda a: a * 110 // 255))
shadow.paste(sh, (pad + 10, pad + 12), sh)
shadow = shadow.filter(ImageFilter.GaussianBlur(14))
out = Image.alpha_composite(shadow, out)
out.alpha_composite(paper, (pad, pad))
name = Path(pic).stem.replace('_2560', '').replace('_1920', '')
rel = f'assets/paper/{name}.png'
out.save(proj / rel)
idx_p = proj / 'assets/index.json'
idx = json.loads(idx_p.read_text(encoding='utf-8'))
src = next((a for a in idx['assets'] if a['file'] == pic), None) or next(a for a in idx['assets'] if Path(a['file']).stem == name)
idx['assets'] = [a for a in idx['assets'] if a['file'] != rel] + [{**src, 'file': rel, 'title': src.get('title', '') + ' (paper print: torn white border, shadow)', 'by': 'claude (ep04 storyboard thread)'}]
idx['assets'].sort(key=lambda a: a['file'])
idx_p.write_text(json.dumps(idx, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print(rel, out.size)
