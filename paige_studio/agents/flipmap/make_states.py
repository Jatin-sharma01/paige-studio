"""Cuts one mask per US state out of the public-domain blank map, for the flipmap layer.

    python agents/flipmap/make_states.py

Source: Wikimedia Commons, "Blank US Map (states only).svg", CC0 (rendered at 2400 x 1484). Each state is flood-filled from a
seed point inside it; the mask is that region, saved as a white-on-transparent PNG at 1200 x 742 in library/flipmap/.
SEEDS are pixel positions on the 2400-wide map; add a state by adding its seed (check it lands inside the state).
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'projects' / 'midterm_results' / 'assets' / 'maps' / 'us_states_blank_map_cc.png'
OUT = ROOT / 'library' / 'flipmap'
SEEDS = {
    'texas': (1080, 1150), 'maine': (2242, 210), 'north_carolina': (1935, 855), 'ohio': (1740, 630), 'south_carolina': (1860, 960),
    'kansas': (1110, 720), 'iowa': (1305, 555), 'georgia': (1792, 1035), 'new_hampshire': (2160, 345), 'michigan': (1650, 450),
    'nebraska': (1035, 585), 'florida': (1905, 1275), 'alaska': (270, 1200), 'mississippi': (1447, 1080), 'nevada': (308, 645),
    'arizona': (495, 960), 'missouri': (1335, 720), 'pennsylvania': (1935, 555), 'virginia': (1965, 750), 'new_jersey': (2085, 555),
    'colorado': (795, 705), 'indiana': (1605, 660), 'wisconsin': (1440, 435), 'california': (165, 780), 'utah': (540, 675),
    'alabama': (1620, 1050), 'oklahoma': (1170, 900), 'louisiana': (1380, 1125), 'illinois': (1500, 650), 'kentucky': (1700, 760),
    'tennessee': (1650, 860), 'new_york': (2010, 420), 'minnesota': (1260, 330), 'wyoming': (735, 440), 'montana': (690, 230),
    'idaho': (480, 330), 'oregon': (200, 330), 'washington': (270, 140), 'new_mexico': (750, 950), 'south_dakota': (1035, 400),
    'north_dakota': (1035, 220), 'arkansas': (1380, 930), 'west_virginia': (1830, 690), 'west_virginia_b': (1860, 660),
}


def styled_base(base):
    """The Paige look for the map: warm paper land, brown state lines, a bold black coastline, nothing grey."""
    from PIL import ImageChops, ImageFilter
    g = base.convert('L')
    land = g.point(lambda v: 255 if v < 235 else 0)                       # grey land, without the white state lines
    closed = land.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))  # land with the lines filled in
    lines = ImageChops.subtract(closed, land)                               # the state lines
    coast = ImageChops.subtract(closed, closed.filter(ImageFilter.MinFilter(7)))  # a thick outline round the land
    out = Image.new('RGBA', base.size, (0, 0, 0, 0))
    out.paste((238, 228, 204, 255), mask=closed)
    out.paste((122, 104, 84, 255), mask=lines)
    out.paste((20, 20, 20, 255), mask=coast)
    return out


def main():
    base = Image.open(SRC).convert('RGB')
    OUT.mkdir(parents=True, exist_ok=True)
    styled_base(base).resize((1200, 742), Image.LANCZOS).save(OUT / 'base.png')
    info = {'size': [1200, 742], 'states': {}}
    for name, (x, y) in SEEDS.items():
        if name.endswith('_b'):
            continue
        px = base.getpixel((x, y))
        if not (195 <= px[0] <= 225 and abs(px[0] - px[1]) < 8):
            print(f'  {name}: seed {x},{y} is not on a state ({px}); skipped')
            continue
        im = base.copy()
        ImageDraw.floodfill(im, (x, y), (255, 0, 255), thresh=30)
        r, g, b = im.split()
        mask = Image.eval(Image.merge('RGB', (r, g, b)).convert('L'), lambda v: 0)
        px_r, px_g, px_b = r.load(), g.load(), b.load()
        m = Image.new('L', im.size, 0)
        mp = m.load()
        for yy in range(im.size[1]):
            for xx in range(im.size[0]):
                if px_r[xx, yy] == 255 and px_g[xx, yy] == 0 and px_b[xx, yy] == 255:
                    mp[xx, yy] = 255
        area = sum(1 for v in m.getdata() if v)
        if area > 400000:
            print(f'  {name}: fill leaked ({area} px); skipped')
            continue
        small = m.resize((1200, 742), Image.LANCZOS)
        rgba = Image.new('RGBA', small.size, (255, 255, 255, 0))
        rgba.putalpha(small)
        rgba.save(OUT / f'{name}.png')
        bb = m.getbbox()
        info['states'][name] = {'seed': [round(x / 2400, 4), round(y / 1484, 4)], 'box': [round(bb[0] / 2400, 4), round(bb[1] / 1484, 4), round(bb[2] / 2400, 4), round(bb[3] / 1484, 4)]}
        print(f'  {name}: {area} px')
    (OUT / 'states.json').write_text(json.dumps(info, indent=1), encoding='utf-8')
    (OUT / 'SOURCE.md').write_text('Base map and state masks cut from Wikimedia Commons "Blank US Map (states only).svg", CC0 (public domain dedication). Made by agents/flipmap/make_states.py.\n', encoding='utf-8')


if __name__ == '__main__':
    sys.exit(main())
