"""Rebuild regions.json (states, departments and districts inside five countries) from Natural Earth (public domain).

    python library/maps/build_regions.py path/to/downloads

The folder needs this file from
https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
  ne_10m_admin_1_states_provinces.geojson

Each unit keeps its ISO 3166-2 code ("DE-BY", "IN-WB", "BR-SP", "FR-75", "GB-MAN") and a group: the French
region, the UK nation, the Indian zone. Lines follow Natural Earth's de facto boundaries; where a country's own
official map differs (India's northern border is the known case), check before using the outline in a video.
"""
import json
import sys
from pathlib import Path

src = Path(sys.argv[1])
out = Path(__file__).parent
WANT = {'GBR': 'GB', 'FRA': 'FR', 'DEU': 'DE', 'IND': 'IN', 'BRA': 'BR'}
TOL = 0.012  # degrees; about 1 km, far below what a 1920 px map of a whole country can show


def simplify(pts, tol):
    """Douglas-Peucker on a closed ring."""
    if len(pts) < 5:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        (ax, ay), (bx, by) = pts[a], pts[b]
        dx, dy = bx - ax, by - ay
        norm = (dx * dx + dy * dy) ** 0.5 or 1e-12
        far, at = 0.0, -1
        for i in range(a + 1, b):
            d = abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / norm if norm > 1e-9 else ((pts[i][0] - ax) ** 2 + (pts[i][1] - ay) ** 2) ** 0.5
            if d > far:
                far, at = d, i
        if far > tol:
            keep[at] = True
            stack += [(a, at), (at, b)]
    return [p for p, k in zip(pts, keep) if k]


def ring(coords):
    pts = []
    for lon, lat in simplify([list(c[:2]) for c in coords], TOL):
        p = [round(lon, 2), round(lat, 2)]
        if not pts or pts[-1] != p:
            pts.append(p)
    return pts


def area(r):
    return abs(sum(r[i][0] * r[(i + 1) % len(r)][1] - r[(i + 1) % len(r)][0] * r[i][1] for i in range(len(r)))) / 2


units = []
for f in json.load(open(src / 'ne_10m_admin_1_states_provinces.geojson', encoding='utf-8'))['features']:
    p, g = f['properties'], f['geometry']
    if p['adm0_a3'] not in WANT or not g:
        continue
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    shapes = []
    for poly in polys:
        rings = [r for r in (ring(x) for x in poly) if len(r) >= 4]
        if rings and area(rings[0]) > 0.0004:  # drop rocks and tiny islets
            shapes.append(rings[:1] + [r for r in rings[1:] if area(r) > 0.0004])
    if not shapes:
        continue
    code = p['iso_3166_2'] if p['iso_3166_2'] and not p['iso_3166_2'].endswith('~') else f"{WANT[p['adm0_a3']]}-{p['adm1_code']}"
    group = p['geonunit'] if p['adm0_a3'] == 'GBR' else (p.get('region') or '')
    units.append({'id': code, 'name': p['name'], 'country': p['adm0_a3'], 'group': group, 'kind': p.get('type_en') or '', 'shapes': shapes})
units.sort(key=lambda u: (u['country'], u['id']))
ids = [u['id'] for u in units]
assert len(ids) == len(set(ids)), 'duplicate ids'
json.dump({'source': 'Natural Earth 1:10m admin 1 states and provinces (public domain), de facto boundaries; GBR, FRA, DEU, IND, BRA only',
           'units': units}, open(out / 'regions.json', 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
for c in WANT:
    mine = [u for u in units if u['country'] == c]
    print(c, len(mine), 'units,', len({u['group'] for u in mine}), 'groups')
