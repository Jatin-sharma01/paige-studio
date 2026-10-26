import urllib.request
import urllib.parse
import json
from PIL import Image
import io
import sys

sys.stdout.reconfigure(encoding='utf-8')

test_files = [
    'Reynolds - Edmund Burke - National Galleries of Scotland.png',
    'Richard Sheridan.jpg',
    'Portrait of Asaf-ud-Daula (by Ozias Humphry).jpg',
    'Nawab Asaf-ud-Daula, 19th century CE, Awadh School of Art, State Museum, Lucknow.jpg'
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
            print(f"{p['title']} -> {ii['width']}x{ii['height']}")
            print(f"  url: {ii['url']}")
except Exception as e:
    print("ERROR:", e)

# Test Archive.org articlesofcharge00hast
for n in [5, 7, 9]:
    url = f"https://archive.org/download/articlesofcharge00hast/page/n{n}_w1600.jpg"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req) as resp:
            data = resp.read()
            img = Image.open(io.BytesIO(data))
            print(f"Archive.org articles of charge page n{n}: {img.width}x{img.height}")
    except Exception as e:
        print(f"Archive.org n{n}: {e}")
