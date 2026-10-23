"""List the pictures used in English Wikipedia articles, with licence and size (Commons search is rate-limited here)."""
import sys, re, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[4] / '.claude/skills/asset-download-and-render/scripts'))
import fetch_asset as fa
import urllib.error


def gj(url, params):
    for wait in (20, 40, 80, 160, 300):
        try:
            r = fa.get_json(url, params)
            time.sleep(1.5)
            return r
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            print(f'  (429, waiting {wait}s)', flush=True)
            time.sleep(wait)
    raise SystemExit('still rate-limited')


for art in sys.argv[1:]:
    d = gj(fa.WIKI_API, {'action': 'query', 'format': 'json', 'formatversion': 2, 'titles': art, 'prop': 'images', 'imlimit': 100, 'redirects': 1})
    imgs = [i['title'] for p in d['query']['pages'] for i in p.get('images', [])]
    imgs = [t for t in imgs if not re.search(r'\.(svg|pdf|djvu|ogg|webm|gif|tif)$', t, re.I) and not re.search(r'icon|logo|flag of|symbol|seal of|signature|commons-|wiki', t, re.I)]
    print(f'=== {art} ({len(imgs)})')
    for i in range(0, len(imgs), 40):
        data = gj(fa.WIKI_API, {'action': 'query', 'format': 'json', 'formatversion': 2, 'titles': '|'.join(imgs[i:i + 40]), 'prop': 'imageinfo', 'iiprop': 'extmetadata|size'})
        for p in data['query']['pages']:
            ii = (p.get('imageinfo') or [{}])[0]
            md = {k: fa.strip_html(v.get('value')) for k, v in ii.get('extmetadata', {}).items()}
            if (ii.get('width') or 0) < 600:
                continue
            print(f"  {p['title'][5:]} | {ii.get('width')}x{ii.get('height')} | {md.get('LicenseShortName', '?')} | {md.get('DateTimeOriginal', '?')[:25]}")
    time.sleep(0.5)
