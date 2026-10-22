"""Rebuild world.json and places.json from Natural Earth (public domain).

    python library/maps/build_maps.py path/to/downloads

The folder needs these two files from
https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
  ne_50m_admin_0_countries.geojson
  ne_10m_populated_places_simple.geojson
"""
import json
import sys
from pathlib import Path

src = Path(sys.argv[1])
out = Path(__file__).parent


def ring(coords):
    pts = []
    for lon, lat in coords:
        p = [round(lon, 2), round(lat, 2)]
        if not pts or pts[-1] != p:
            pts.append(p)
    return pts


countries = []
for f in json.load(open(src / 'ne_50m_admin_0_countries.geojson', encoding='utf-8'))['features']:
    p, g = f['properties'], f['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    shapes = [[ring(r) for r in poly] for poly in polys]
    iso = p['ISO_A3'] if p['ISO_A3'] != '-99' else p['ADM0_A3']
    countries.append({'name': p['NAME'], 'long': p['NAME_LONG'], 'iso': iso, 'continent': p['CONTINENT'],
                      'label': [round(p['LABEL_X'], 2), round(p['LABEL_Y'], 2)], 'shapes': shapes})
countries.sort(key=lambda c: c['name'])
json.dump({'source': 'Natural Earth 1:50m admin 0 countries (public domain), modern borders',
           'countries': countries}, open(out / 'world.json', 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)

places = []
for f in json.load(open(src / 'ne_10m_populated_places_simple.geojson', encoding='utf-8'))['features']:
    p = f['properties']
    places.append([p['name'], round(p['longitude'], 3), round(p['latitude'], 3), p['adm0_a3'], p['scalerank'], int(p['pop_max'] or 0)])
places.sort(key=lambda r: (r[4], -r[5]))  # most important first, so a bare name finds the big city
json.dump({'source': 'Natural Earth 1:10m populated places (public domain), modern names',
           'columns': ['name', 'lon', 'lat', 'country', 'rank', 'population'], 'places': places},
          open(out / 'places.json', 'w', encoding='utf-8'), separators=(',', ':'), ensure_ascii=False)
print(len(countries), 'countries,', len(places), 'places')
