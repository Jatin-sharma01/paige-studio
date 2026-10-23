"""Globe map shots for Ep 04 (owner, 23 Oct): every map scene becomes a clip rendered by motion_graphics/globe/globe.html.

shot_for() turns a scene's drawn-map layer (view, pins, routes, labels) into a camera path, pins, routes and 1790
border highlights. The camera starts where the previous globe shot of the chapter ended and flies to this scene's
place, so the episode travels from one place to the next instead of starting on the whole globe each time.
"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
GEO = json.loads((HERE.parents[3] / 'noesis_studio/projects/ep04_duel/assets/borders/states_1790.geojson').read_text(encoding='utf-8'))

THIRTEEN = ['Connecticut', 'Delaware', 'Georgia', 'Massachusetts', 'Maryland', 'North Carolina', 'New Hampshire', 'New Jersey',
            'New York', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'Virginia']
# which 1790 shapes light up in which scene (spec keys), with an optional label
REGIONS = {
    '048': [('Pennsylvania', None)], '057': [(n, None) for n in THIRTEEN], '060': [('Massachusetts', 'Massachusetts')],
    '064': [('Massachusetts', None)], '068': [('Massachusetts', None), ('Vermont Republic', 'Vermont')],
    '107': [(n, None) for n in THIRTEEN], '157': [(n, None) for n in THIRTEEN], '160': [(n, None) for n in THIRTEEN],
    '181': [(n, None) for n in ('Massachusetts', 'New Hampshire', 'Connecticut', 'Rhode Island')],
    '206': [('Virginia', 'Virginia, 1790'), ('Maryland', 'Maryland')], '208': [(n, None) for n in ('Massachusetts', 'New Hampshire', 'Connecticut', 'Rhode Island', 'New York', 'New Jersey')],
    '213': [('Pennsylvania', 'Pennsylvania')], '438': [('Pennsylvania', None)], '454': [(n, None) for n in ('Pennsylvania', 'New Jersey', 'Maryland', 'Virginia')],
}
COLORS = ['#f2b632', '#e2543a', '#5bc0eb', '#9bc53d']


def centroid(name):
    best = None
    for f in GEO['features']:
        if f['properties']['FULL_NAME'] != name:
            continue
        g = f['geometry']
        for poly in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            ring = poly[0]
            if best is None or len(ring) > len(best):
                best = ring
    xs, ys = [p[0] for p in best], [p[1] for p in best]
    return [round(sum(xs) / len(xs), 3), round(sum(ys) / len(ys), 3)]


def zoom_for(width_deg):
    return round(math.log2(360 * 1920 / (512 * max(1.0, width_deg))), 2)


def shot_for(key, layer, dur, frames, places, word_at, prev_cam):
    """Returns (shot spec for globe.html, the camera it ends on)."""
    def ll(p):
        return list(places[p]) if isinstance(p, str) else list(p)
    v = layer['view']
    end_v = v.get('to', v['from'])
    target = {'center': ll(end_v['center']), 'zoom': zoom_for(end_v['width']), 'pitch': 42, 'bearing': -8}
    start = prev_cam or {'center': ll(v['from']['center']), 'zoom': target['zoom'] - 1.0, 'pitch': 20, 'bearing': 0}
    arrive = round(min(2.6, max(1.2, dur * 0.45)), 2)
    drift = dict(target, zoom=round(target['zoom'] + 0.25, 2), bearing=target['bearing'] - 4)
    camera = [dict(start, t=0), dict(target, t=arrive), dict(drift, t=round(dur, 2))]

    def at(x, default=0.5):
        if isinstance(x, str) and x.startswith('@'):
            w = word_at(x[1:])
            return w if w is not None else default
        return x if x is not None else default
    pins = [{'lonlat': ll(p['place']), 'label': p.get('label') or None, 'at': max(arrive * 0.6, at(p.get('at')))} for p in layer.get('pins', [])]
    pins += [{'lonlat': ll(l['place']), 'label': l.get('text'), 'at': max(arrive * 0.6, at(l.get('at')))} for l in layer.get('labels', [])]
    routes = [{'from': ll(r['from']), 'to': ll(r['to']), 'at': max(arrive * 0.5, at(r.get('at'))), 'dur': 1.4} for r in layer.get('routes', [])]
    first = min([p['at'] for p in pins] + [arrive * 0.7])
    regions = [{'name': n, 'at': round(first + 0.15 * i, 2), 'color': COLORS[min(i, 1) if len(REGIONS[key]) > 2 else i % 4],
                'label': lab, 'labelAt': centroid(n)} for i, (n, lab) in enumerate(REGIONS.get(key, []))]
    for p in pins:
        if not p['label']:
            p.pop('label')
    return {'frames': frames, 'camera': camera, 'pins': pins, 'routes': routes, 'regions': regions}, drift


def write_shots(shots, path):
    Path(path).write_text('window.SHOTS = ' + json.dumps(shots, indent=1) + ';\n', encoding='utf-8')
