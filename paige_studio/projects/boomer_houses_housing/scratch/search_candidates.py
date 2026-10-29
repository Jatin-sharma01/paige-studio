import json
import urllib.request
import urllib.parse
import re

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
                    'desc': re.sub(r'<[^>]+>', '', meta.get('ImageDescription', {}).get('value', ''))[:120]
                })
        return results
    except Exception as e:
        return [{'error': str(e)}]

def search_loc(query, limit=5):
    url = f"https://www.loc.gov/search/?q={urllib.parse.quote(query)}&fo=json&c={limit}"
    try:
        d = get_json(url)
        results = []
        for r in d.get('results', []):
            results.append({
                'title': r.get('title'),
                'url': r.get('id'),
                'date': r.get('date'),
                'rights': ' '.join(r.get('rights_advisory', [])) if isinstance(r.get('rights_advisory'), list) else str(r.get('rights_advisory', ''))
            })
        return results
    except Exception as e:
        return [{'error': str(e)}]

if __name__ == '__main__':
    import sys
    q = ' '.join(sys.argv[1:])
    print(f"--- Wikimedia: {q} ---")
    for r in search_commons(q):
        print(r)

