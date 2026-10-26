import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'William Daniell - The European Factories, Canton - Google Art Project.jpg',
    'Whampoa by Youqua.jpg',
    'Whampoa Anchorage, by Youqua, c. 1850, oil on canvas - Peabody Essex Museum - DSC07368.jpg',
    'Destruction of opium in 1839.jpg',
    'Chuenpee battle 1839.jpg',
    'Volage & Hyacinth in Chuenpee.jpg',
    '1899 United States Government Commercial map of China, showing treaty ports, ports of foreign control, railways, telegraphs, waterways.jpg'
]

titles = '|'.join(['File:' + f for f in test_files])
url = f"https://commons.wikimedia.org/w/api.php?action=query&titles={urllib.parse.quote(titles)}&prop=imageinfo&iiprop=size|url|extmetadata&format=json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 PaigeStudio/1.0'})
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
