import json
import urllib.parse
import urllib.request
import re
from pathlib import Path

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-Video-Workflow)'

def fetch(url: str, headers: dict | None = None, timeout: int = 30):
    req = urllib.request.Request(url, headers={'User-Agent': UA, **(headers or {})})
    return urllib.request.urlopen(req, timeout=timeout)

def get_json(url: str, headers: dict | None = None):
    with fetch(url, headers=headers) as r:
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

def search_commons(q: str, limit: int = 6):
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6,
        'gsrlimit': limit, 'gsrsearch': q, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata|mime'
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    try:
        d = get_json(url)
    except Exception as e:
        return []
    res = []
    for p in sorted(d.get('query', {}).get('pages', {}).values(), key=lambda p: p.get('index', 0)):
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata', {})
        lic_text = meta.get('LicenseShortName', {}).get('value', '')
        res.append({
            'title': p.get('title'),
            'page': ii.get('descriptionurl'),
            'url': ii.get('url'),
            'width': ii.get('width', 0),
            'height': ii.get('height', 0),
            'license_short': lic_text,
            'license_mapped': licence_of(lic_text),
            'date': meta.get('DateTimeOriginal', {}).get('value', ''),
            'artist': meta.get('Artist', {}).get('value', ''),
            'desc': meta.get('ImageDescription', {}).get('value', '')[:200]
        })
    return res

def category_commons(cat: str, limit: int = 30):
    params = {
        'action': 'query', 'format': 'json', 'generator': 'categorymembers',
        'gcmtitle': f'Category:{cat}', 'gcmnamespace': 6, 'gcmlimit': limit,
        'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata|mime'
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    try:
        d = get_json(url)
    except Exception:
        return []
    res = []
    for p in d.get('query', {}).get('pages', {}).values():
        ii = (p.get('imageinfo') or [{}])[0]
        meta = ii.get('extmetadata', {})
        lic_text = meta.get('LicenseShortName', {}).get('value', '')
        res.append({
            'title': p.get('title'),
            'page': ii.get('descriptionurl'),
            'url': ii.get('url'),
            'width': ii.get('width', 0),
            'height': ii.get('height', 0),
            'license_short': lic_text,
            'license_mapped': licence_of(lic_text),
            'date': meta.get('DateTimeOriginal', {}).get('value', ''),
            'artist': meta.get('Artist', {}).get('value', ''),
            'desc': meta.get('ImageDescription', {}).get('value', '')[:200]
        })
    return res


if __name__ == '__main__':
    import sys
    req_id = sys.argv[1] if len(sys.argv) > 1 else 'r002'
    reqs_file = Path("paige_studio/projects/obama_bailout/assets/requests.json")
    data = json.loads(reqs_file.read_text(encoding="utf-8"))
    req = next(r for r in data["requests"] if r["id"] == req_id)
    print(f"Request: {req['id']} - {req['name']}")
    print(f"Need: {req['need']}")
    for s in req.get('search', []):
        print(f"\n--- Search: {s} ---")
        for c in search_commons(s, limit=4):
            print(f"* {c['title']} ({c['width']}x{c['height']}) - Lic: {c['license_short']} ({c['license_mapped']})")
            print(f"  Page: {c['page']}")
            print(f"  Date: {c['date']}")
