import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'Thomas Daniell - Calcutta - B2000.6.50 - Yale Center for British Art.jpg',
    'Thomas Daniell - Calcutta - B2000.6.51 - Yale Center for British Art.jpg',
    'Thomas Daniell - Fort William, Calcutta - B2000.6.53 - Yale Center for British Art.jpg',
    'FraserCalcuttaGovernmentHouse.jpg',
    'Calcutta, Past and Present p200.png'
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
        desc = meta.get('ImageDescription', {}).get('value', '')[:120]
        print(f"{p['title']} -> {ii['width']}x{ii['height']}")
        print(f"  desc: {desc}")
        print(f"  url: {ii['url']}")
