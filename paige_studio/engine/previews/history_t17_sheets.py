# Contact sheets for T17 from the stills made by history_t17_render.ts. Run from paige_studio: python engine/previews/history_t17_sheets.py
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageStat
import json
D = 'out/history_format/T17/'
F = ImageFont.truetype('arial.ttf', 15); FS = ImageFont.truetype('arial.ttf', 12)
L = json.load(open(D + 'loops.json'))
def tile(name, w, lab, sub=None):
    im = Image.open(f'{D}stills/{name}.png').convert('RGB').resize((w, int(w * 9 / 16)))
    out = Image.new('RGB', (w, im.height + (36 if sub is not None else 20)), 'white'); out.paste(im, (0, 0)); d = ImageDraw.Draw(out)
    d.text((3, im.height + 2), lab, fill='black', font=F)
    if sub: d.text((3, im.height + 19), sub, fill=(150, 30, 30), font=FS)
    return out
def grid(tiles, cols, w):
    h = max(t.height for t in tiles); rows = (len(tiles) + cols - 1) // cols
    g = Image.new('RGB', (cols * w, rows * h), 'white')
    for i, t in enumerate(tiles): g.paste(t, ((i % cols) * w, (i // cols) * h))
    return g
lights = [('room_' + l, 'room light: ' + l) for l in ['day', 'dawn', 'golden', 'evening', 'overcast', 'lamplit', 'night']] + [('ext_' + t, 'exterior time: ' + t) for t in ['dawn', 'day', 'golden', 'dusk', 'night']]
grid([tile(n, 320, l) for n, l in lights], 4, 320).save(D + 'sheet_light.jpg', quality=85)
sets = ['oval_office', 'tv_studio', 'courtroom', 'capitol_dome', 'suburb_street', 'rally_stadium', 'desert', 'financial_district']
rows = []; metrics = {}
for k in sets:
    fr = [Image.open(f'{D}stills/strip_{k}_{f}.png').convert('L') for f in (0, 15, 30, 45, 60, 75)]
    m = [ImageStat.Stat(ImageChops.difference(fr[i], fr[i + 1])).mean[0] / 0.5 for i in range(5)]
    metrics[k] = sum(m) / 5
    row = Image.new('RGB', (1920, 200), 'white')
    for i, f in enumerate((0, 15, 30, 45, 60, 75)): row.paste(Image.open(f'{D}stills/strip_{k}_{f}.png').convert('RGB').resize((320, 180)), (i * 320, 0))
    ImageDraw.Draw(row).text((3, 182), f'{k}   mean pixel change {metrics[k]:.3f} grey levels per second   {", ".join(L[k])}', fill='black', font=F)
    rows.append(row)
g = Image.new('RGB', (1920, len(rows) * 200), 'white')
for i, r in enumerate(rows): g.paste(r, (0, i * 200))
g.save(D + 'sheet_ambient_strips.jpg', quality=82)
json.dump(metrics, open(D + 'strip_metrics.json', 'w'), indent=1)
# overview: light tiles, 6 sets as frame pairs with the moving items named, Capitol in snow
P = []
for k in ['oval_office', 'tv_studio', 'capitol_dome', 'suburb_street', 'desert', 'rally_stadium']:
    names = [x.replace('_', ' ') for x in L[k]]; half = (len(names) + 1) // 2
    for f, tm in ((30, '1.0 s'), (90, '3.0 s')): P.append(tile(f'pair_{k}_{f}', 320, f'{k} at {tm}', ', '.join(names[:half]) if f == 30 else ', '.join(names[half:]) + ' (moving)'))
snow = Image.open(D + 'heroes/snow_capitol_full.png').convert('RGB')
def crop(box, lab):
    c = snow.crop(box).resize((320, 180)); o = Image.new('RGB', (320, 200), 'white'); o.paste(c, (0, 0)); ImageDraw.Draw(o).text((3, 182), lab, fill='black', font=F); return o
S = [tile('snow_capitol', 320, 'Capitol in snow: white lawns'), crop((1480, 380, 1920, 628), 'snow caps on trees (crop)'), crop((1400, 760, 1920, 1052), 'lawn bed now white (crop)'), tile('snow_palace', 320, 'Palace in snow: beds white')]
parts = [grid([tile(n, 320, l) for n, l in lights], 4, 320), grid(P, 4, 320), grid(S, 4, 320)]
ov = Image.new('RGB', (1280, sum(p.height for p in parts)), 'white'); y = 0
for p in parts: ov.paste(p, (0, y)); y += p.height
ov.save(D + 'overview.jpg', quality=85); print(ov.size, {k: round(v, 3) for k, v in metrics.items()})
