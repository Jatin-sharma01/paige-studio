import json
import urllib.request
import urllib.parse

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def search(q):
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6,
        'gsrlimit': 6, 'gsrsearch': q, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata',
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    pages = d.get('query', {}).get('pages', {}).values()
    return [(p['title'], (p.get('imageinfo') or [{}])[0].get('width'), (p.get('imageinfo') or [{}])[0].get('height'), (p.get('imageinfo') or [{}])[0].get('extmetadata', {}).get('LicenseShortName', {}).get('value')) for p in pages]

maps = [
    ("r039", "blank US map states", "us_states_blank_map"),
    ("r040", "119th Congress districts map", "us_house_districts_map_119th"),
    ("r040", "United States congressional districts map 119th", "us_house_districts_map_119th"),
    ("r041", "Texas congressional districts map 2025", "texas_congressional_map_2025"),
    ("r041", "Texas congressional districts 2024", "texas_congressional_map_2025"),
    ("r042", "California congressional districts map 2025", "california_prop50_map_2025"),
    ("r042", "California congressional districts Proposition", "california_prop50_map_2025"),
    ("r043", "Ohio congressional districts map 2025", "ohio_congressional_map_2025"),
    ("r043", "Ohio congressional districts map 2024", "ohio_congressional_map_2025"),
    ("r044", "North Carolina congressional districts map 2025", "north_carolina_map_2025"),
    ("r044", "North Carolina congressional districts map 2024", "north_carolina_map_2025"),
    ("r045", "Florida congressional districts map 2026", "florida_congressional_map_2026"),
    ("r045", "Florida congressional districts map 2024", "florida_congressional_map_2026"),
    ("r046", "Missouri congressional districts map", "missouri_map_2022_vs_2025"),
    ("r047", "Virginia congressional districts map", "virginia_congressional_map_current"),
    ("r048", "Utah congressional districts map", "utah_court_map_2025"),
    ("r051", "2026 United States Senate elections map", "senate_2026_races_map"),
]

for rid, q, name in maps:
    print(f"\n--- {rid} {name}: '{q}' ---")
    try:
        res = search(q)
        for title, w, h, lic in res:
            print(f"  {title} ({w}x{h}) [{lic}]")
    except Exception as e:
        print("  Error:", e)
