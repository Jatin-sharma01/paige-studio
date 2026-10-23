"""Download chosen Commons files for ep04_duel through the en.wikipedia gateway, logged by the studio's fetch.py.

    python get_commons.py picks.txt        (lines: request_name | File title | kind | what it shows)

commons.wikimedia.org is reset on this network, so the licence is read here (en.wikipedia API) and the
3840 px file from upload.wikimedia.org is handed to fetch.py as a direct link with --license and --source.
"""
import json, subprocess, sys, time, urllib.error, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
sys.path.insert(0, str(ROOT / '.claude/skills/asset-download-and-render/scripts'))
import fetch_asset as fa

FETCH = ROOT / 'noesis_studio/agents/downloader/fetch.py'
PROJ = ROOT / 'noesis_studio/projects/ep04_duel'
reqs = {r['name']: r for r in json.loads((PROJ / 'assets/requests.json').read_text(encoding='utf-8'))['requests']}
done = {a['source'] for a in json.loads((PROJ / 'assets/index.json').read_text(encoding='utf-8'))['assets']}


def info(title):
    for wait in (20, 40, 80, 160):
        try:
            return fa.commons_info(title, 3840)
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            time.sleep(wait)
    raise SystemExit('rate-limited')


def licence(md):
    short = md.get('LicenseShortName') or md.get('License') or ''
    l = short.lower()
    if 'cc0' in l:
        return 'cc0', ''
    if 'no restrictions' in l or 'no known' in l:
        return 'no-known-restrictions', ''
    if l.startswith('public domain') or l.startswith('pd'):
        return 'public-domain', ''
    if fa.classify(short) == 'attribution':
        return ('cc-by-sa' if 'sa' in l else 'cc-by'), f"{md.get('Artist', 'Unknown')}, {short}"
    return None, short


for raw in Path(sys.argv[1]).read_text(encoding='utf-8').splitlines():
    if not raw.strip() or raw.startswith('#'):
        continue
    name, title, kind, shows = [x.strip() for x in raw.split('|')]
    t, ii, md = info(title)
    page = ii.get('descriptionurl') or 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(t.replace(' ', '_'))
    if page in done:
        print(f'skip {name}: already in the project')
        continue
    lic, credit = licence(md)
    if not lic:
        print(f'REFUSED {name}: licence "{credit}" ({t})')
        continue
    url = ii.get('thumburl') if ii.get('width', 0) > 3840 else ii['url']
    cmd = [sys.executable, str(FETCH), 'get', 'ep04_duel', url, '--name', name, '--kind', kind, '--license', lic,
           '--source', page, '--title', t[5:], '--shows', shows, '--by', 'claude (ep04 storyboard thread)']
    if credit:
        cmd += ['--credit', credit]
    if name in reqs and reqs[name]['status'] == 'open':
        cmd += ['--request', reqs[name]['id']]
    for attempt in range(4):
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode == 0 or '429' not in (r.stdout + r.stderr):
            break
        time.sleep(30 * (attempt + 1))
    print(f"{name}: {ii.get('width')}x{ii.get('height')} {lic} -> {(r.stdout or r.stderr).strip().splitlines()[-1]}", flush=True)
    time.sleep(2)
