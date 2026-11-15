import json
import urllib.parse
import urllib.request
import re

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'

def get_json(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode('utf-8'))

def licence_of(text: str) -> str | None:
    t = (text or '').lower()
    if not t:
        return None
    if 'cc0' in t or 'public domain dedication' in t:
        return 'cc0'
    if 'public domain' in t or t in {'pd', 'pdm', 'pd-old', 'pd-us'} or 'publicdomain/mark' in t:
        return 'public-domain'
    if 'no known restrictions' in t or 'no known copyright' in t:
        return 'no-known-restrictions'
    if re.search(r'\bcc[ -]by[ -]sa\b', t) or 'by-sa' in t:
        return 'cc-by-sa'
    if re.search(r'\bcc[ -]by\b', t) and not re.search(r'\b(nc|nd)\b', t):
        return 'cc-by'
    if 'work of the united states government' in t or 'pd-usgov' in t or 'us government' in t:
        return 'us-government'
    return None

def search_images(query, limit=10):
    # force filetype:bitmap
    q = f"{query} filetype:bitmap"
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6,
        'gsrlimit': limit, 'gsrsearch': q, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata|mime'
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    try:
        d = get_json(url)
    except Exception as e:
        print(f"Error searching {query}: {e}")
        return []
    res = []
    pages = d.get('query', {}).get('pages', {})
    for p in sorted(pages.values(), key=lambda x: x.get('index', 0)):
        ii = (p.get('imageinfo') or [{}])[0]
        mime = ii.get('mime', '')
        if not mime.startswith('image/'):
            continue
        meta = ii.get('extmetadata', {})
        lic_text = meta.get('LicenseShortName', {}).get('value', '')
        lic = licence_of(lic_text)
        res.append({
            'title': p.get('title'),
            'page': ii.get('descriptionurl'),
            'url': ii.get('url'),
            'width': ii.get('width', 0),
            'height': ii.get('height', 0),
            'license_short': lic_text,
            'license_mapped': lic,
            'date': meta.get('DateTimeOriginal', {}).get('value', ''),
            'artist': meta.get('Artist', {}).get('value', ''),
            'desc': meta.get('ImageDescription', {}).get('value', '')[:150]
        })
    return res

if __name__ == '__main__':
    import sys
    queries = sys.argv[1:]
    for q in queries:
        print(f"=== SEARCH: {q} ===")
        items = search_images(q, limit=8)
        for it in items:
            print(f"- {it['title']} ({it['width']}x{it['height']}) [{it['license_mapped']}]")
            print(f"  URL: {it['url']}")
            print(f"  Desc: {it['desc']}")
            print(f"  Date: {it['date']}")

