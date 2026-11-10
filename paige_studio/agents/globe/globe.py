"""3D globe map shots: the camera flies over NASA Blue Marble satellite imagery and terrain from one place to the next,
with pins, labels, routes and countries lighting up on the spoken word. Made from the Noesis Ep 04 / midterms globe.

    python agents/globe/globe.py <project>                 render every shot in projects/<project>/globe/shots.js not yet rendered
    python agents/globe/globe.py <project> s031 s044       render these again
    PAIGE_GL=angle python agents/globe/globe.py <project>  draw on the graphics card (about 1.8x faster)
    PAIGE_GLOBE_TERRAIN=0 ...                              leave out terrain relief (when the Amazon S3 terrain tiles are slow)

A scene builder writes the shots with write_shots(build_shots(specs)), one spec per map scene:
    {"id": "s031", "dur": 6.2, "to": "Mexico City" or [lon, lat], "width": 30,       # where the camera ends, degrees across
     "pins": [{"place": "Potosi", "label": "Potosí", "at": 2.1}],                    # at: seconds into the scene
     "labels": [{"place": [lon, lat], "text": "Sonora, Mexico", "at": 3.0}],        # a label with no pin
     "regions": [{"name": "Mexico", "label": "Mexico", "at": 3.3}],                # countries, Natural Earth names
     "routes": [{"from": "Seville", "to": "Veracruz", "at": 1.0, "dur": 2.5}],
     "start": "Seville" (optional: else the camera starts where the previous shot ended)}
Each clip lands in assets/clips/globe_<id>.mp4, logged in assets/index.json, and plays as a full-frame video layer.
Needs the internet while rendering (map library, NASA and terrain tiles). Modern borders only: for empires that no
longer exist, use pins and labels, not regions.
"""
import hashlib
import json
import math
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'agents' / 'shared'))
import assets_index  # noqa: E402

COLORS = ['#f2b632', '#5bc0eb', '#e2543a', '#9bc53d']
_places = None


def place(p):
    """[lon, lat] for a place name (library/maps/places.json, biggest first) or a [lon, lat] pair."""
    global _places
    if not isinstance(p, str):
        return [float(p[0]), float(p[1])]
    if _places is None:
        d = json.loads((ROOT / 'library' / 'maps' / 'places.json').read_text(encoding='utf-8'))
        _places = {}
        for row in d['places']:
            _places.setdefault(row[0].lower(), [row[1], row[2]])
    hit = _places.get(p.lower())
    if not hit:
        raise SystemExit(f'Unknown place "{p}" for the globe: give [lon, lat] instead.')
    return list(hit)


def label_point(name):
    w = json.loads((ROOT / 'library' / 'maps' / 'world.json').read_text(encoding='utf-8'))
    for c in w['countries']:
        if name in (c['name'], c.get('long')):
            return c['label']
    raise SystemExit(f'Unknown country "{name}" (use the Natural Earth name, e.g. "United States of America").')


def zoom_for(width_deg):
    return round(math.log2(360 * 1920 / (512 * max(1.0, width_deg))), 2)


def build_shots(specs, fps=30):
    """Camera paths that chain: each shot starts where the one before ended and flies to its own place."""
    shots, prev = {}, None
    for sp in specs:
        dur = float(sp['dur'])
        target = {'center': place(sp['to']), 'zoom': zoom_for(sp.get('width', 30)), 'pitch': sp.get('pitch', 40), 'bearing': sp.get('bearing', -6)}
        if sp.get('start') is not None:
            start = {'center': place(sp['start']), 'zoom': target['zoom'] - 0.8, 'pitch': 25, 'bearing': 0}
        else:
            start = prev or dict(target, zoom=target['zoom'] - 1.2, pitch=20, bearing=0)
        arrive = round(min(sp.get('arrive', 2.8), max(1.0, dur * 0.45)), 2)
        drift = dict(target, zoom=round(target['zoom'] + 0.2, 2), bearing=target['bearing'] - 3)
        camera = [dict(start, t=0), dict(target, t=arrive), dict(drift, t=round(dur, 2))]
        late = lambda x: max(arrive * 0.6, float(x))  # noqa: E731  (nothing lands before the camera is nearly there)
        pins = [{'lonlat': place(p['place']), 'label': p.get('label'), 'at': late(p.get('at', arrive))} for p in sp.get('pins', [])]
        pins += [{'lonlat': place(l['place']), 'label': l['text'], 'at': late(l.get('at', arrive)), 'pin': False} for l in sp.get('labels', [])]
        regions = [{'name': r['name'], 'at': late(r.get('at', arrive)), 'color': r.get('color', COLORS[i % len(COLORS)]),
                    'label': r.get('label'), 'labelAt': place(r['labelAt']) if r.get('labelAt') else label_point(r['name'])}
                   for i, r in enumerate(sp.get('regions', []))]
        routes = [{'from': place(r['from']), 'to': place(r['to']), 'at': late(r.get('at', arrive * 0.5)), 'dur': r.get('dur', 1.6),
                   **({'bend': r['bend']} if 'bend' in r else {})} for r in sp.get('routes', [])]
        shots[sp['id']] = {'frames': max(1, round(dur * fps)), 'camera': camera, 'pins': pins, 'regions': regions, 'routes': routes,
                           **({'labelScale': sp['label_scale']} if sp.get('label_scale') else {})}
        prev = drift
    return shots


def write_shots(project, shots):
    d = assets_index.project_dir(project) / 'globe'
    d.mkdir(exist_ok=True)
    (d / 'shots.js').write_text('window.SHOTS = ' + json.dumps(shots, indent=1, ensure_ascii=False) + ';\n', encoding='utf-8')


def read_shots(project):
    t = (assets_index.project_dir(project) / 'globe' / 'shots.js').read_text(encoding='utf-8')
    return json.loads(t[t.index('=') + 1:].rstrip().rstrip(';'))


def fingerprint(shot):
    return hashlib.sha1(json.dumps(shot, sort_keys=True).encode()).hexdigest()[:12]


def adopt_old_clips(project, shots):
    """Clips rendered under an older name (globe_s016.mp4) are renamed to the shot they show (globe_<fingerprint>.mp4)."""
    proj = assets_index.project_dir(project)
    log = proj / 'globe' / 'rendered.json'
    done = json.loads(log.read_text(encoding='utf-8')) if log.exists() else {}
    by_print = {fp: name for name, fp in done.items()}
    data = assets_index.load(project)
    for key, shot in shots.items():
        fp = fingerprint(shot)
        new = proj / 'assets' / 'clips' / f'globe_{key}.mp4'
        old_name = by_print.get(fp)
        if new.exists() or not old_name or old_name == f'globe_{key}':
            continue
        old = proj / 'assets' / 'clips' / f'{old_name}.mp4'
        if old.exists():
            old.rename(new)
            done.pop(old_name, None)
            done[f'globe_{key}'] = fp
            for a in data['assets']:
                if a['file'] == f'assets/clips/{old_name}.mp4':
                    a['file'] = f'assets/clips/globe_{key}.mp4'
    log.parent.mkdir(exist_ok=True)
    log.write_text(json.dumps(done, indent=1) + '\n', encoding='utf-8')
    assets_index.save(project, data)


def clip_ok(path, frames, shot=None, done=None):
    """The clip exists, has the right length, and was made from this exact shot (scene ids move when a plan changes)."""
    if not path.exists() or (shot is not None and (done or {}).get(path.stem) != fingerprint(shot)):
        return False
    r = subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets',
                        '-of', 'csv=p=0', str(path)], capture_output=True, text=True)
    return r.stdout.strip() == str(frames)


def render(project, ids=(), fps=30, workers=2):
    proj = assets_index.project_dir(project)
    shots = read_shots(project)
    log = proj / 'globe' / 'rendered.json'  # fingerprint of the shot each clip was made from
    done = json.loads(log.read_text(encoding='utf-8')) if log.exists() else {}
    todo = [k for k in shots if (k in ids) or (not ids and not clip_ok(proj / 'assets' / 'clips' / f'globe_{k}.mp4', shots[k]['frames'], shots[k], done))]
    print(f'{len(todo)} globe shot(s) to render', flush=True)
    for n, k in enumerate(todo, 1):
        out = proj / 'assets' / 'clips' / f'globe_{k}.mp4'
        for attempt in (1, 2):  # one retry: the tile servers sometimes time out
            r = subprocess.run(['node', str(HERE / 'render.mjs'), f'{HERE / "globe.html"}?project={project}&shot={k}&terrain={os.environ.get("PAIGE_GLOBE_TERRAIN", "1")}', '--frames', str(shots[k]['frames']),
                                '--fps', str(fps), '--out', str(out), '--workers', str(workers), '--preset', 'veryfast', '--crf', '18'],
                               capture_output=True, text=True, cwd=str(ROOT))
            if r.returncode == 0:
                break
        tail = (r.stdout.strip().splitlines() or [''])[-1]
        print(f'  [{n}/{len(todo)}] {k}: {tail if r.returncode == 0 else "FAILED " + (r.stderr.strip().splitlines() or [""])[0][:200]}', flush=True)
        if r.returncode == 0:
            done[f'globe_{k}'] = fingerprint(shots[k])
            log.write_text(json.dumps(done, indent=1) + '\n', encoding='utf-8')
            assets_index.add(project, {
                'file': f'assets/clips/globe_{k}.mp4', 'kind': 'video', 'title': f'Globe map shot {k}',
                'source': 'Rendered by agents/globe from NASA GIBS Blue Marble (public domain), Mapzen Terrarium terrain and Natural Earth borders (public domain)',
                'license': 'own-work', 'credit': '', 'by': 'agents/globe'})


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        raise SystemExit(__doc__)
    render(args[0], tuple(args[1:]), workers=int(os.environ.get('PAIGE_GLOBE_WORKERS', 6)))
