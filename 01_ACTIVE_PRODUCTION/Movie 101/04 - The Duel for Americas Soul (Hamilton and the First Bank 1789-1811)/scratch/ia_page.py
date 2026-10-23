"""Find a phrase inside an archive.org book and download that page into ep04_duel through fetch.py.

    python ia_page.py picks_ia.txt   (lines: name | item | "phrase" | licence | what it shows)
Prints where the phrase sits on the page as [x, y, w, h] fractions, for the scene's focus box.
"""
import json, subprocess, sys, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
FETCH = ROOT / 'noesis_studio/agents/downloader/fetch.py'
PROJ = ROOT / 'noesis_studio/projects/ep04_duel'
UA = {'User-Agent': 'NoesisStudio/0.2 (history channel research)'}
reqs = {r['name']: r for r in json.loads((PROJ / 'assets/requests.json').read_text(encoding='utf-8'))['requests']}


def get(url):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90))


for raw in Path(sys.argv[1]).read_text(encoding='utf-8').splitlines():
    if not raw.strip() or raw.startswith('#'):
        continue
    f = [x.strip() for x in raw.split('|')]
    name, item, phrase, lic, shows = f[:5]
    min_leaf = int(f[5]) if len(f) > 5 else 0
    meta = get(f'https://archive.org/metadata/{item}')
    doc = next(f['name'][:-len('_djvu.txt')] for f in meta['files'] if f['name'].endswith('_djvu.txt'))
    q = urllib.parse.urlencode({'item_id': item, 'doc': doc, 'path': meta['dir'], 'q': phrase})
    hits = get(f"https://{meta['server']}/fulltext/inside.php?{q}").get('matches', [])
    if not hits:
        print(f'NOT FOUND {name}: {phrase}')
        continue
    hits = [h for h in hits if h['par'][0]['page'] >= min_leaf]
    if not hits:
        print(f'NOT FOUND {name} after leaf {min_leaf}')
        continue
    p = hits[0]['par'][0]
    box = [round(p['l'] / p['page_width'], 3), round(p['t'] / p['page_height'], 3),
           round((p['r'] - p['l']) / p['page_width'], 3), round((p['b'] - p['t']) / p['page_height'], 3)]
    url = f"https://archive.org/download/{item}/page/n{p['page']}_w2400.jpg"
    cmd = [sys.executable, str(FETCH), 'get', 'ep04_duel', url, '--name', name, '--kind', 'document', '--license', lic,
           '--source', f"https://archive.org/details/{item}/page/n{p['page']}", '--title', meta['metadata'].get('title', item)[:120],
           '--shows', f"{shows} (phrase box {box})", '--by', 'claude (ep04 storyboard thread)']
    if name in reqs and reqs[name]['status'] == 'open':
        cmd += ['--request', reqs[name]['id']]
    r = subprocess.run(cmd, capture_output=True, text=True)
    print(f"{name}: leaf {p['page']} box {box} -> {(r.stdout or r.stderr).strip().splitlines()[-1]}", flush=True)
