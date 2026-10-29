import json
import urllib.request
import urllib.parse
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')
UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-Workflow)'

def get_json(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))

def search_commons(query, kind='image', limit=6):
    extra = {'image': ' filetype:bitmap', 'document': ' filetype:pdf|djvu', 'map': ' filetype:bitmap'}.get(kind, '')
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search',
        'gsrnamespace': 6, 'gsrlimit': limit, 'gsrsearch': query + extra,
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
                    'width': ii.get('width'),
                    'height': ii.get('height'),
                    'license': meta.get('LicenseShortName', {}).get('value', ''),
                    'desc': re.sub(r'<[^>]+>', '', meta.get('ImageDescription', {}).get('value', ''))[:140]
                })
        return results
    except Exception as e:
        return [{'error': str(e)}]

if __name__ == '__main__':
    kind = sys.argv[1] if len(sys.argv) > 1 else 'image'
    q = ' '.join(sys.argv[2:])
    print(f"--- Wikimedia ({kind}): {q} ---")
    for r in search_commons(q, kind):
        print(f"Title: {r.get('title')}")
        print(f"Size: {r.get('width')}x{r.get('height')} | Lic: {r.get('license')}")
        print(f"Desc: {r.get('desc')}")
        print(f"Page: {r.get('page')}")
        print()
