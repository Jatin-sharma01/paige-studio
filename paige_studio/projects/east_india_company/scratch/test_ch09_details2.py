import urllib.request
import urllib.parse
import json
import sys
sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'William Hodges - Storm on the Ganges, with Mrs. Hastings near the Col-gon Rocks - Google Art Project.jpg',
    'Man ploughing and gardener Wellcome L0042115.jpg',
    'Kwong Sang - Ganges in a storm.jpg',
    'West Bengal (Rural area) paddy field.jpg',
    'Paddy field in West Bengal.jpg',
    'Oriental Scenery Part 2 Fig 3.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = 'https://commons.wikimedia.org/w/api.php?action=query&titles=' + urllib.parse.quote(titles) + '&prop=imageinfo&iiprop=size|url|extmetadata&format=json'
req = urllib.request.Request(url, headers={'User-Agent': 'PaigeStudio/0.2'})
with urllib.request.urlopen(req) as resp:
    d = json.load(resp)
for p in d['query']['pages'].values():
    if 'imageinfo' in p:
        ii = p['imageinfo'][0]
        meta = ii.get('extmetadata', {})
        lic = meta.get('LicenseShortName', {}).get('value', 'Unknown')
        print(f"{p['title']} -> {ii['width']}x{ii['height']} ({lic})")
        print(f"       url: {ii['url']}")
    else:
        print(f"NOT FOUND: {p['title']}")
