"""Ep 04 thumbnail maps (1280x720) from the 1790 state borders (Newberry Library AHCB): each map lights some states red, with optional
city pins. Writes thumbnails/map_*.png (dark background, labelled) and map_*_transparent.png (no background, no labels)."""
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

from PIL import ImageFont
FONT = 'C:/Windows/Fonts/ariblk.ttf'
CITY = {'New York': (-74.0, 40.71), 'Philadelphia': (-75.16, 39.95), 'Boston': (-71.06, 42.36), 'Weehawken': (-74.02, 40.77), 'Washington, D.C.': (-77.04, 38.9)}

DY = {}  # label offsets (px) when pins are close together

def frame(bounds):
    lon0, lon1, lat0, lat1 = bounds
    sc = min(W * 0.92 / ((lon1 - lon0) * K), H * 0.92 / (lat1 - lat0))
    ox, oy = (W - (lon1 - lon0) * K * sc) / 2, (H - (lat1 - lat0) * sc) / 2
    return lambda lon, lat: (ox + (lon - lon0) * K * sc, oy + (lat1 - lat) * sc)

def draw(lit, bg, bounds, pins=(), label=True, skip=SKIP):
    px, S = frame(bounds), 3
    im = Image.new('RGBA', (W * S, H * S), bg)
    d = ImageDraw.Draw(im)
    for f in G['features']:
        n = f['properties']['FULL_NAME']
        if n in skip:
            continue
        g = f['geometry']
        for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            pts = [(x * S, y * S) for x, y in (px(*p[:2]) for p in poly[0])]
            d.polygon(pts, fill=RED if n in lit else GREY)
            d.line(pts + pts[:1], fill=(255, 255, 255, 255), width=2 * S)
    fnt = ImageFont.truetype(FONT, 40 * S)
    for name in pins:
        x, y = (v * S for v in px(*CITY[name]))
        d.ellipse((x - 16 * S, y - 16 * S, x + 16 * S, y + 16 * S), fill=(255, 205, 40, 255), outline=(0, 0, 0, 255), width=4 * S)
        if label:
            left = x > W * S * 0.62  # a label near the right edge goes to the left of its pin
            lx, ly, anc = (x - 30 * S, y + DY.get(name, 0) * S, 'rm') if left else (x + 30 * S, y + DY.get(name, 0) * S, 'lm')
            l, t, r, b = d.textbbox((lx, ly), name.upper(), font=fnt, anchor=anc)
            d.rectangle((l - 12 * S, t - 8 * S, r + 12 * S, b + 8 * S), fill=(0, 0, 0, 255))
            d.text((lx, ly), name.upper(), font=fnt, fill=(255, 255, 255, 255), anchor=anc)
    return im.resize((W, H), Image.LANCZOS)

ALL = (-84.5, -66.5, 30.2, 47.6)
MAPS = {  # name: (lit states, bounds, pins)
    'map_a_thirteen_states': (THIRTEEN, ALL, ()),
    'map_b_three_cities': (THIRTEEN, ALL, ('Boston', 'New York', 'Philadelphia')),
    'map_c_midatlantic': ({'New York', 'New Jersey', 'Pennsylvania'}, (-80.8, -71.5, 38.6, 43.2), ('New York', 'Philadelphia')),
    'map_d_new_york_weehawken': ({'New York', 'New Jersey'}, (-80.0, -71.0, 39.2, 45.4), ('Weehawken',)),
    'map_e_potomac': ({'Virginia', 'Maryland'}, (-84.0, -74.0, 35.6, 40.8), ('Washington, D.C.',)),
    'map_f_pennsylvania': ({'Pennsylvania'}, (-81.0, -73.5, 38.8, 42.6), ('Philadelphia',)),
}
OUTD = EP / 'thumbnails'
for n, (lit, b, pins) in MAPS.items():
    DY.clear()
    if n == 'map_b_three_cities':
        DY.update({'Boston': -40, 'New York': 15, 'Philadelphia': 70})
    draw(lit, BG, b, pins).convert('RGB').save(OUTD / f'{n}.png')
    draw(lit, (0, 0, 0, 0), b, pins, label=False).save(OUTD / f'{n}_transparent.png')
# the whole country of 1790: the 13 states red, the western territories grey
WHOLE = (-92.0, -66.0, 29.5, 49.5)
draw(THIRTEEN, BG, WHOLE, skip=set()).convert('RGB').save(OUTD / 'map_g_whole_country_1790.png')
draw(THIRTEEN, (0, 0, 0, 0), WHOLE, label=False, skip=set()).save(OUTD / 'map_g_whole_country_1790_transparent.png')
print('ok')
