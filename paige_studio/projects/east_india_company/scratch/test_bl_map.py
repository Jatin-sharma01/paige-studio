import urllib.request
import urllib.parse
import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    "Image taken from page 787 of 'Old and New London, etc' (11186376413).jpg",
    "India 1909 Imperial Gazetteer of India map.jpg",
    "Imperial Gazetteer of India map 1909.jpg",
    "The British Empire in 1886.jpg",
    "Map of British India 1893.jpg",
    "India 1893 Constable.jpg",
    "Constable's Hand Atlas of India 1893.djvu"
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
            print(f"FOUND: {p['title']} -> {ii['width']}x{ii['height']}")
            print(f"  url: {ii['url']}")
        else:
            print(f"NOT FOUND: {p['title']}")
except Exception as e:
    print("ERROR:", e)
