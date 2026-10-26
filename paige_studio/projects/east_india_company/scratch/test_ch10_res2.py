import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'The Bostonians Paying the Excise-Man, or Tarring & Feathering MET DP827933.jpg',
    'Thomas Malton, the elder - Principal Front of the Bank of England - B1977.14.15245 - Yale Center for British Art.jpg',
    'William Marlow (1740-1813) - The Bank of England and the Royal Exchange, London, c.1790 - 0028 - Bank of England Museum.jpg',
    'Frederick North, 2nd Earl of Guilford by Nathaniel Dance, (later Sir Nathaniel Dance-Holland, Bt).jpg',
    'Microcosm of London Plate 045 - India House, the Sale Room.jpg',
    'The Battle of Pollilur - early 19th-century.jpg',
    'Tea Party mural decoration, State House, Boston, by Robert Reid, State House - DPLA - 81d5052475e195ac6be71c12c74c4f30.jpg',
    'Chest of Jared Joy, member of the original Boston tea party LCCN2016887608.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PaigeStudio/1.0'})
try:
    with urllib.request.urlopen(req) as resp:
        d = json.load(resp)
    for p in d['query']['pages'].values():
        if 'imageinfo' in p:
            ii = p['imageinfo'][0]
            meta = ii.get('extmetadata', {})
            lic = meta.get('LicenseShortName', {}).get('value', 'Unknown')
            print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']} ({lic})")
            print(f"       url: {ii['url']}")
        else:
            print(f"NOT FOUND: {p['title']}")
except Exception as e:
    print("ERROR:", e)
