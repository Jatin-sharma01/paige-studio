import json
import urllib.request
import urllib.parse
import re

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def get_json(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))

def search_wikimedia(query, limit=5):
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6,
        'gsrlimit': limit, 'gsrsearch': query, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata|mime',
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    try:
        d = get_json(url)
    except Exception as e:
        return []
    res = []
    pages = d.get('query', {}).get('pages', {}).values()
    for p in sorted(pages, key=lambda x: x.get('index', 0)):
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata', {})
        lic_text = meta.get('LicenseShortName', {}).get('value', '')
        res.append({
            'title': p['title'],
            'url': ii.get('descriptionurl'),
            'file_url': ii.get('url'),
            'width': ii.get('width', 0),
            'height': ii.get('height', 0),
            'licence': lic_text,
            'artist': meta.get('Artist', {}).get('value', ''),
            'date': meta.get('DateTimeOriginal', {}).get('value', ''),
        })
    return res

if __name__ == '__main__':
    data = json.load(open('projects/midterms_2026_at_stake/assets/requests.json', encoding='utf-8'))
    for r in data['requests'][:10]:
        print(f"\n=== {r['id']}: {r['name']} ===")
        print(f"Need: {r['need']}")
        for term in r['search']:
            print(f"  Searching: {term}")
            hits = search_wikimedia(term, limit=3)
            for h in hits:
                print(f"    - {h['title']} ({h['width']}x{h['height']}) [{h['licence']}] -> {h['url']}")
