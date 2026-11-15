# Contact sheets for T24. Run from paige_studio after history_showcase_render.ts:
#   python engine/previews/history_showcase_sheets.py
# Writes out/history_format/T24/sheet_<chapter>.jpg (320 px tiles, labelled) and overview.jpg (3 per chapter, <= 1280 px wide).
from PIL import Image, ImageDraw, ImageFont
import json, os, re
D = 'out/history_format/T24/'
idx = json.load(open('projects/_showcase/showcase_index.json'))
picks_path = 'projects/_showcase/overview_picks.json'
picks = json.load(open(picks_path)) if os.path.exists(picks_path) else {}
F = ImageFont.truetype('arial.ttf', 13)
W = 320; H = 180
def tile(s, extra=''):
    im = Image.open(f"{D}stills/{s['id']:03d}.png").convert('RGB').resize((W, H))
    t = Image.new('RGB', (W, H + 34), 'white'); t.paste(im, (0, 0)); d = ImageDraw.Draw(t)
    lab = f"#{s['id']} {s['label']}"
    cut = lab.rfind(' ', 0, 52) if len(lab) > 52 else len(lab)
    d.text((3, H + 2), lab[:cut], fill='black', font=F)
    d.text((3, H + 18), lab[cut:].strip()[:52] or extra, fill=(150, 30, 30), font=F)
    return t
def grid(tiles, cols):
    th = tiles[0].height; rows = (len(tiles) + cols - 1) // cols
    g = Image.new('RGB', (cols * W, rows * th), 'white')
    for i, t in enumerate(tiles): g.paste(t, ((i % cols) * W, (i // cols) * th))
    return g
by = {}
for s in idx['shots']: by.setdefault(s['chapter'], []).append(s)
names = []
for ch, shots in by.items():
    slug = re.sub(r'[^a-z0-9]+', '_', ch.lower()).strip('_')
    present = [s for s in shots if os.path.exists(f"{D}stills/{s['id']:03d}.png")]
    grid([tile(s) for s in present], 6).save(f'{D}sheet_{slug}.jpg', quality=84)
    names.append((ch, slug, len(present)))
ov = []
for ch, shots in by.items():
    ids = picks.get(ch) or [s['id'] for s in shots[:3]]
    for i in ids:
        s = next(x for x in shots if x['id'] == i)
        t = tile(s); d = ImageDraw.Draw(t); d.rectangle((0, 0, 70, 14), fill=(40, 40, 40)); d.text((2, 0), ch.split(' ')[0] + ' ' + ' '.join(ch.split(' ')[1:3])[:9], fill='white', font=ImageFont.truetype('arial.ttf', 11))
        ov.append(t)
grid(ov, 4).save(D + 'overview.jpg', quality=84)
print(names, len(ov), 'overview tiles')
