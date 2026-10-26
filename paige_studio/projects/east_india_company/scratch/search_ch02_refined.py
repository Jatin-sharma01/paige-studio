import json
import urllib.parse
import urllib.request
import sys

sys.stdout.reconfigure(encoding='utf-8')
UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def search(q, limit=5):
    query = f"{q} filetype:bitmap"
    params = {
        'action': 'query', 'generator': 'search', 'gsrsearch': query, 'gsrnamespace': 6, 'gsrlimit': limit,
        'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'format': 'json'
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    try:
        d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
        pages = d.get('query', {}).get('pages', {}).values()
        if not pages:
            print("  No hits.")
            return
        for p in pages:
            ii = (p.get('imageinfo') or [{}])[0]
            meta = ii.get('extmetadata', {})
            w = ii.get('width', 0)
            h = ii.get('height', 0)
            lic = meta.get('LicenseShortName', {}).get('value', '')
            url = ii.get('descriptionurl', '')
            print(f"  {p['title']} ({w}x{h}) | {lic}")
            print(f"    {url}")
    except Exception as e:
        print(f"  Error: {e}")

TARGETS = [
    ('Linschoten pepper', 'Linschoten pepper'),
    ('Portuguese carrack', 'carrack rocky coast'),
    ('Braun Hogenberg Venice', 'Braun Hogenberg Venice'),
    ('Moluccas Blaeu', 'Insulae Moluccae Blaeu'),
    ('EIC Charter 1600', 'East India Company charter 1600'),
    ('Sir Thomas Smythe', 'Sir Thomas Smythe Larkin'),
    ('James Lancaster', 'Sir James Lancaster'),
    ('Elizabethan galleon', 'Elizabethan galleon'),
    ('Bantam Java 1600', 'Bantam 1600'),
    ('Visscher London 1616', 'Visscher panorama of London'),
    ('Oostindisch Huis', 'Oost-Indisch Huis Amsterdam'),
    ('Hendrik Vroom', 'Hendrik Cornelisz Vroom'),
    ('VOC monogram', 'VOC monogram'),
    ('1599 subscribers', 'First Letter Book East India Company')
]

for label, q in TARGETS:
    print(f"\n=== {label} : '{q}' ===")
    search(q)
