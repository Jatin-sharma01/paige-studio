"""Search Commons for each Ep 04 asset (through the skill's gateway helpers) and print candidates."""
import sys, json, re
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[4] / '.claude/skills/asset-download-and-render/scripts'))
import fetch_asset as fa

Q = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
for key, queries in Q.items():
    print(f'=== {key}')
    seen = []
    for q in queries:
        try:
            seen += [t for t in fa.commons_search_titles(q, 8) if t not in seen]
        except SystemExit as e:
            print('  search failed', e)
    seen = [t for t in seen if not re.search(r'\.(pdf|djvu|svg|ogg|webm|tif)$', t, re.I)][:8]
    if not seen:
        continue
    data = fa.get_json(fa.WIKI_API, {'action': 'query', 'format': 'json', 'formatversion': 2, 'titles': '|'.join(seen),
                                     'prop': 'imageinfo', 'iiprop': 'extmetadata|size'})
    pages = {p['title']: p for p in data['query']['pages']}
    for t in seen:
        ii = (pages.get(t, {}).get('imageinfo') or [{}])[0]
        md = {k: fa.strip_html(v.get('value')) for k, v in ii.get('extmetadata', {}).items()}
        print(f"  {t} | {ii.get('width')}x{ii.get('height')} | {md.get('LicenseShortName', '?')} | {md.get('DateTimeOriginal', '?')[:30]}")
