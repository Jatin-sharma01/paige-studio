import json
import urllib.request
import urllib.parse
import re
import time
from pathlib import Path

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-Workflow)'

def get_json(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))

def search_commons(query, limit=5):
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search',
        'gsrnamespace': 6, 'gsrlimit': limit, 'gsrsearch': query,
        'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata|mime',
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    try:
        d = get_json(url)
        results = []
        for p in d.get('query', {}).get('pages', {}).values():
            if 'imageinfo' in p:
                ii = p['imageinfo'][0]
                meta = ii.get('extmetadata', {})
                results.append({
                    'title': p.get('title'),
                    'page': f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(p.get('title','').replace(' ', '_'))}",
                    'url': ii.get('url'),
                    'width': ii.get('width'),
                    'height': ii.get('height'),
                    'license': meta.get('LicenseShortName', {}).get('value', ''),
                    'desc': re.sub(r'<[^>]+>', '', meta.get('ImageDescription', {}).get('value', ''))[:140]
                })
        return results
    except Exception as e:
        return [{'error': str(e)}]

req_path = Path('projects/boomer_houses_housing/assets/requests.json')
data = json.loads(req_path.read_text(encoding='utf-8'))

candidates = {}
for r in data['requests']:
    rid = r['id']
    name = r['name']
    need = r['need']
    search_terms = r.get('search', [])
    print(f"Searching for {rid}: {name}...")
    candidates[rid] = {
        'name': name,
        'need': need,
        'use': r.get('use'),
        'results': []
    }
    seen_titles = set()
    for st in search_terms:
        # strip "Wikimedia Commons" or "CC0" if query gets cluttered
        q = st.replace("Wikimedia Commons", "").replace("Library of Congress", "").strip()
        res = search_commons(q, limit=4)
        for item in res:
            if 'title' in item and item['title'] not in seen_titles:
                seen_titles.add(item['title'])
                candidates[rid]['results'].append(item)
        time.sleep(0.2)

out_file = Path('projects/boomer_houses_housing/scratch/batch_candidates.json')
out_file.write_text(json.dumps(candidates, indent=2, ensure_ascii=False), encoding='utf-8')
print("Done! Saved to", out_file)

