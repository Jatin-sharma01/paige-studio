"""Fetch a satellite terrain image for history-format maps from NASA GIBS (Blue Marble, public domain).

    python agents/maps/terrain.py <name> <west> <south> <east> <north> [--ppd 80] [--out <public dir>]

Writes <out>/assets/maps/<name>.jpg and <name>.json (bounds, source, credit). The default out folder is
out/terrain_public, which is git-ignored; pass a project folder to put the file with that project's assets.

ppd is pixels per degree. A map view W degrees wide needs about 1920 / W to look sharp at 1080p:
  60 degrees wide -> 32 ppd,  30 -> 64,  20 -> 96,  10 -> 192.  The source tops out near 240 ppd (500 m).
The image is fetched in tiles and stitched, so large areas work; expect roughly 1 MB per 4 million pixels.
"""
import argparse
import io
import json
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image

WMS = 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi'
LAYER = 'BlueMarble_ShadedRelief_Bathymetry'
TILE = 2000  # pixels per request side


def fetch(w, s, e, n, width, height):
    url = (f'{WMS}?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326&BBOX={w},{s},{e},{n}'
           f'&WIDTH={width}&HEIGHT={height}&LAYERS={LAYER}&STYLES=&FORMAT=image/jpeg')
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'terrain-fetch/1.0'})
            with urllib.request.urlopen(req, timeout=90) as r:
                data = r.read()
            img = Image.open(io.BytesIO(data))
            img.load()
            return img.convert('RGB')
        except Exception as err:  # network hiccup or a non-image error body
            print(f'  retry {attempt + 1}: {err}', flush=True)
            time.sleep(3 * (attempt + 1))
    raise SystemExit(f'Could not fetch tile {w},{s},{e},{n}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('name')
    ap.add_argument('west', type=float)
    ap.add_argument('south', type=float)
    ap.add_argument('east', type=float)
    ap.add_argument('north', type=float)
    ap.add_argument('--ppd', type=int, default=80)
    ap.add_argument('--out', default='out/terrain_public')
    a = ap.parse_args()
    if not (-180 <= a.west < a.east <= 180 and -90 <= a.south < a.north <= 90):
        sys.exit('Bounds must be west < east within -180..180 and south < north within -90..90')
    W = round((a.east - a.west) * a.ppd)
    H = round((a.north - a.south) * a.ppd)
    if W * H > 120_000_000:
        sys.exit(f'{W}x{H} is too large; lower --ppd or the area')
    print(f'{a.name}: {W} x {H} px at {a.ppd} px per degree', flush=True)
    sheet = Image.new('RGB', (W, H))
    for y0 in range(0, H, TILE):
        for x0 in range(0, W, TILE):
            tw, th = min(TILE, W - x0), min(TILE, H - y0)
            w = a.west + x0 / a.ppd
            e = a.west + (x0 + tw) / a.ppd
            n = a.north - y0 / a.ppd
            s = a.north - (y0 + th) / a.ppd
            sheet.paste(fetch(w, s, e, n, tw, th), (x0, y0))
            print(f'  tile {x0},{y0}', flush=True)
    folder = Path(a.out) / 'assets' / 'maps'
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f'{a.name}.jpg'
    sheet.save(path, quality=90)
    meta = {'file': f'assets/maps/{a.name}.jpg', 'bounds': [a.west, a.south, a.east, a.north], 'size': [W, H], 'ppd': a.ppd,
            'source': 'https://nasa-gibs.github.io/gibs-api-docs/gis-usage/', 'layer': LAYER, 'credit': 'NASA GIBS / Blue Marble',
            'license': 'us-government'}
    (folder / f'{a.name}.json').write_text(json.dumps(meta, indent=1))
    print(f'wrote {path} ({path.stat().st_size / 1e6:.1f} MB)')


if __name__ == '__main__':
    main()
