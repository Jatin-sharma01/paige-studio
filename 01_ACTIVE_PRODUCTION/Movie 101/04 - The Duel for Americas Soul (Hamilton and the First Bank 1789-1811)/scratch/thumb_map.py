"""Ep 04 thumbnail maps (1280x720): the thirteen states of 1790 (Newberry Library AHCB borders) with the states lit red.
Writes thumbnails/map_1790_red.png (on a dark background), map_1790_red_transparent.png (for Photoshop/Resolve) and
map_1790_pa_red.png (only Pennsylvania lit, a gold pin on Philadelphia)."""
import json, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
EP = Path(__file__).resolve().parent.parent
G = json.load(open(EP.parents[2] / 'noesis_studio/projects/ep04_duel/assets/borders/states_1790.geojson', encoding='utf-8'))
W, H = 1280, 720
RED, GREY, BG = (214, 30, 36, 255), (92, 92, 98, 255), (24, 24, 28, 255)
THIRTEEN = {'Connecticut', 'Delaware', 'Georgia', 'Massachusetts', 'Maryland', 'North Carolina', 'New Hampshire', 'New Jersey',
            'New York', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'Virginia'}
SKIP = {'Northwest Territory', 'Southwest Territory', 'Erie Triangle Unorganized Federal Territory'}
K = math.cos(math.radians(39))
LON0, LON1, LAT0, LAT1 = -84.5, -66.5, 30.2, 47.6
sc = min(W * 0.92 / ((LON1 - LON0) * K), H * 0.92 / (LAT1 - LAT0))
ox, oy = (W - (LON1 - LON0) * K * sc) / 2, (H - (LAT1 - LAT0) * sc) / 2
px = lambda lon, lat: (ox + (lon - LON0) * K * sc, oy + (LAT1 - lat) * sc)

def draw(lit, bg, pin=None):
    S = 3  # supersample
    im = Image.new('RGBA', (W * S, H * S), bg)
    d = ImageDraw.Draw(im)
    for f in G['features']:
        n = f['properties']['FULL_NAME']
        if n in SKIP:
            continue
        g = f['geometry']
        for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            pts = [(x * S, y * S) for x, y in (px(*p[:2]) for p in poly[0])]
            d.polygon(pts, fill=RED if n in lit else GREY)
            d.line(pts + pts[:1], fill=(255, 255, 255, 255), width=4 * S // 2)
    if pin:
        x, y = (v * S for v in px(*pin))
        d.ellipse((x - 16 * S, y - 16 * S, x + 16 * S, y + 16 * S), fill=(255, 205, 40, 255), outline=(0, 0, 0, 255), width=4 * S)
    return im.resize((W, H), Image.LANCZOS)

T = (0, 0, 0, 0)
draw(THIRTEEN, BG).convert('RGB').save(EP / 'thumbnails/map_1790_red.png')
draw(THIRTEEN, T).save(EP / 'thumbnails/map_1790_red_transparent.png')
draw({'Pennsylvania'}, BG, pin=(-75.16, 39.95)).convert('RGB').save(EP / 'thumbnails/map_1790_pa_red.png')
print('ok')
