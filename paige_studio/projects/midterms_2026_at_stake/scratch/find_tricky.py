import json
import urllib.request
import urllib.parse

UA = 'PaigeStudio/0.2 (faceless history channel research; https://github.com/tooboooring/ms-paint-video-workflow)'

def search_commons(q, limit=5):
    params = {
        'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': 6,
        'gsrlimit': limit, 'gsrsearch': q, 'prop': 'imageinfo',
        'iiprop': 'url|size|extmetadata',
    }
    url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    pages = d.get('query', {}).get('pages', {}).values()
    return [(p['title'], (p.get('imageinfo') or [{}])[0].get('width'), (p.get('imageinfo') or [{}])[0].get('height'), (p.get('imageinfo') or [{}])[0].get('extmetadata', {}).get('LicenseShortName', {}).get('value')) for p in pages]

def search_loc(q, limit=5):
    url = 'https://www.loc.gov/search/?' + urllib.parse.urlencode({'q': q, 'fo': 'json', 'c': limit, 'fa': 'online-format:image'})
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    return [(r.get('title'), r.get('id'), r.get('rights_advisory')) for r in d.get('results', [])]

print("=== Searching Commons for Pelosi gavel ===")
for q in ['Pelosi gavel January 2019', 'Nancy Pelosi Speaker gavel 2019', 'Pelosi gavel 2019']:
    print(f"Query: {q}")
    for res in search_commons(q, 3):
        print(" ", res)

print("\n=== Searching Commons for House Chamber in session ===")
for q in ['House of Representatives in session chamber', 'House chamber joint session wide', 'State of the Union House chamber wide']:
    print(f"Query: {q}")
    for res in search_commons(q, 3):
        print(" ", res)

print("\n=== Searching Commons for Senate Chamber ===")
for q in ['United States Senate chamber in session', 'US Senate chamber official']:
    print(f"Query: {q}")
    for res in search_commons(q, 3):
        print(" ", res)

print("\n=== Searching Commons for Ballot counting US ===")
for q in ['ballot counting 2020 election', 'election workers counting votes', 'counting ballots Wisconsin']:
    print(f"Query: {q}")
    for res in search_commons(q, 3):
        print(" ", res)

print("\n=== Searching Commons for Mail-in ballot envelope ===")
for q in ['mail-in ballot envelope', 'absentee ballot envelope', 'official ballot return envelope']:
    print(f"Query: {q}")
    for res in search_commons(q, 3):
        print(" ", res)
