"""Ep 04 thumbnail map in the style of the Ep 03 France map: blue sea with depth, tan relief land, the 13 states of 1790 in red.
Data: Natural Earth 1:50m countries (public domain, library/maps/world.json), 1790 borders (Newberry Library AHCB),
terrain and sea depth from AWS Terrain Tiles (Terrarium, open data, cached in scratch/_dem). Writes thumbnails/map_h_relief_*.png."""
import io, json, math, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
EP = Path(__file__).resolve().parent.parent
ROOT = EP.parents[2]
CACHE = EP / 'scratch/_dem'
Z = 6
THIRTEEN = {'Connecticut', 'Delaware', 'Georgia', 'Massachusetts', 'Maryland', 'North Carolina', 'New Hampshire', 'New Jersey',
            'New York', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'Virginia'}
W, H = 1920, 1080

def world_px(lon, lat):
    n = 256 * 2 ** Z
    return (lon + 180) / 360 * n, (1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n

def view(lon0, lon1, latc):
    x0, _ = world_px(lon0, 0); x1, _ = world_px(lon1, 0)
    _, yc = world_px(0, latc)
    h = (x1 - x0) * H / W
    return x0, x1, yc - h / 2, yc + h / 2

def tile(x, y):
    f = CACHE / f'{Z}_{x}_{y}.png'
    if not f.exists():
        req = urllib.request.Request(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', headers={'User-Agent': 'noesis-thumb/1'})
        f.write_bytes(urllib.request.urlopen(req, timeout=60).read())
    return Image.open(f).convert('RGB')

def dem(x0, x1, y0, y1):
    tx0, tx1, ty0, ty1 = int(x0 // 256), int(x1 // 256), int(y0 // 256), int(y1 // 256)
    mos = Image.new('RGB', ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            mos.paste(tile(tx, ty), ((tx - tx0) * 256, (ty - ty0) * 256))
    box = (x0 - tx0 * 256, y0 - ty0 * 256, x1 - tx0 * 256, y1 - ty0 * 256)
    a = np.asarray(mos.crop(tuple(int(round(v)) for v in box)).resize((W, H), Image.BICUBIC), dtype=np.float32)
    return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768

def mask(polys, v):
    x0, x1, y0, y1 = v
    k = W / (x1 - x0)
    m = Image.new('L', (W * 2, H * 2), 0)
    d = ImageDraw.Draw(m)
    for ring in polys:
        d.polygon([((px - x0) * k * 2, (py - y0) * k * 2) for px, py in (world_px(*p[:2]) for p in ring)], fill=255)
    return m.resize((W, H), Image.LANCZOS)

def lines(polys, v, width):
    x0, x1, y0, y1 = v
    k = W / (x1 - x0)
    m = Image.new('L', (W * 2, H * 2), 0)
    d = ImageDraw.Draw(m)
    for ring in polys:
        pts = [((px - x0) * k * 2, (py - y0) * k * 2) for px, py in (world_px(*p[:2]) for p in ring)]
        d.line(pts + pts[:1], fill=255, width=width * 2)
    return m.resize((W, H), Image.LANCZOS)

def rings(shapes):
    return [r for poly in shapes for r in poly[:1]]

v = view(-96.5, -45.5, 38.5)
elev = dem(*v)
shade = np.zeros_like(elev)
from scipy.ndimage import gaussian_filter
gy, gx = np.gradient(gaussian_filter(np.clip(elev, 0, None), 3) * 3.0)
shade = np.clip((-(gx * -0.7 + gy * -0.7) / 60.0), -1, 1)  # light from the north-west
world = json.load(open(ROOT / 'noesis_studio/library/maps/world.json', encoding='utf-8'))['countries']
land = Image.new('L', (W, H), 0)
tones = {}
cmask = {}
for c in world:
    if c['continent'] not in ('North America', 'South America'):
        continue
    m = mask(rings(c['shapes']), v)
    cmask[c['name']] = m
    land = Image.fromarray(np.maximum(np.asarray(land), np.asarray(m)))
G = json.load(open(ROOT / 'noesis_studio/projects/ep04_duel/assets/borders/states_1790.geojson', encoding='utf-8'))
red_p, terr_p, all_p = [], [], []
for f in G['features']:
    g = f['geometry']
    polys = [p[0] for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']])]
    all_p += polys
    (red_p if f['properties']['FULL_NAME'] in THIRTEEN else terr_p).extend(polys)
red = mask(red_p, v)
terr = mask(terr_p, v)
landA = np.asarray(land, dtype=np.float32)[..., None] / 255
redA = np.asarray(red, dtype=np.float32)[..., None] / 255
terrA = np.asarray(terr, dtype=np.float32)[..., None] / 255

# sea: deeper = darker blue, light shallows near the coast
depth = np.clip(-elev, 0, 4500) / 4500
sea = np.array([34, 112, 186], np.float32) * (1 - depth[..., None] * 0.62) + np.array([12, 52, 120], np.float32) * (depth[..., None] * 0.62)
sea = sea * (1 + 0.04 * shade[..., None])
# land: warm tan, higher ground darker and browner, relief shading on top
hi = np.clip(elev, 0, 2200)[..., None] / 2200
tan = np.array([238, 214, 170], np.float32) * (1 - hi * 0.28) + np.array([176, 132, 84], np.float32) * (hi * 0.28)
tan = tan * (1 + 0.30 * shade[..., None])
# other countries get slightly different tones, as in the reference
rng = np.random.default_rng(3)
tone = np.ones((H, W, 3), np.float32)
for name, m in cmask.items():
    t = np.array([1.0, 0.97, 0.93], np.float32) * rng.uniform(0.9, 1.05)
    tone = tone * (1 - np.asarray(m, np.float32)[..., None] / 255) + t * (np.asarray(m, np.float32)[..., None] / 255)
tan = tan * tone
tan = tan * (1 - terrA) + (tan * 0.4 + np.array([252, 240, 214], np.float32) * 0.6) * terrA  # 1790 territories: pale cream
col = sea * (1 - landA) + tan * landA
# the thirteen states: strong red with the relief showing through
rd = np.array([232, 38, 22], np.float32) * (1 + 0.28 * shade[..., None]) * (1 - np.clip(hi, 0, 1) * 0.08)
glow = np.asarray(redA[..., 0], np.float32)
sh = Image.fromarray((glow * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10))
shd = np.asarray(sh, np.float32)[..., None] / 255
col = col * (1 - 0.35 * shd * (1 - redA))  # soft shadow just outside the red
col = col * (1 - redA) + rd * redA
# borders: thin dark lines between countries, pale lines between the 1790 states
bl = np.asarray(lines(rings(sum((c['shapes'] for c in world if c['continent'] in ('North America',)), [])), v, 2), np.float32)[..., None] / 255
col = col * (1 - 0.30 * bl * (1 - redA)) 
sl = np.asarray(lines(all_p, v, 2), np.float32)[..., None] / 255
col = col * (1 - sl * redA * 0.0) + np.array([255, 225, 215], np.float32) * sl * redA * 0.55 + col * sl * (1 - redA) * 0.0
# coast: faint pale rim on the sea side
rim = np.asarray(Image.fromarray(np.asarray(land)).filter(ImageFilter.GaussianBlur(3)), np.float32)[..., None] / 255
col = col + np.clip(rim - landA, 0, 1) * 28
img = Image.fromarray(np.clip(col, 0, 255).astype(np.uint8))
out = EP / 'thumbnails'
img.save(out / 'map_h_relief_13_states_1920.png')
img.resize((1280, 720), Image.LANCZOS).save(out / 'map_h_relief_13_states.png')
print('ok')
